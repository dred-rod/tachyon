//! Late-latched camera reprojection on the host-paced swap chain.
pub(crate) mod field;
mod ngx;
mod pose;

use std::sync::{
    OnceLock,
    atomic::{AtomicU8, AtomicU32, AtomicU64, Ordering::Relaxed},
};
use windows::Win32::Graphics::{Direct3D12::*, Dxgi::Common::*};
use windows::core::s;

use crate::dlssfg::View;
use crate::host::{Host, transition};

pub(crate) use pose::{Motion, Stamp};

#[derive(Clone, Copy, Debug, PartialEq)]
enum Mode {
    Off,
    Native,
    Ngx,
}

fn parse_mode(value: Option<&str>, backend: Option<&str>) -> Mode {
    let value = value.map(|v| v.trim().to_ascii_lowercase());
    match value.as_deref() {
        Some("ngx") => Mode::Ngx,
        Some("1" | "on" | "true" | "native") => {
            if backend.is_some_and(|v| v.trim().eq_ignore_ascii_case("ngx")) {
                Mode::Ngx
            } else {
                Mode::Native
            }
        }
        _ => Mode::Off,
    }
}

fn mode() -> Mode {
    static MODE: OnceLock<Mode> = OnceLock::new();
    *MODE.get_or_init(|| {
        parse_mode(
            std::env::var("LARP_FRAME_WARP").ok().as_deref(),
            std::env::var("LARP_FRAME_WARP_BACKEND").ok().as_deref(),
        )
    })
}

static LIVE_ENABLED: AtomicU8 = AtomicU8::new(0);
static LIVE_WITH_FG: AtomicU8 = AtomicU8::new(0);
static LIVE_MAX_DEG_MILLI: AtomicU32 = AtomicU32::new(0);
static NEEDS_RESET: std::sync::atomic::AtomicBool = std::sync::atomic::AtomicBool::new(false);

/// Consumes a pending live-toggle reset request for `StreamlineWarp`.
pub(crate) fn take_reset() -> bool {
    NEEDS_RESET.swap(false, std::sync::atomic::Ordering::AcqRel)
}

/// Enabled once at startup or via `frame_warp` setting.
#[inline]
pub fn wanted() -> bool {
    match LIVE_ENABLED.load(Relaxed) {
        1 => false,
        2 => true,
        _ => mode() != Mode::Off,
    }
}

/// Live in-game toggle for Frame Warp (F10 menu). Defaults to `wanted()`.
#[inline]
pub fn enabled() -> bool {
    wanted()
}

pub fn set_enabled(on: bool) {
    LIVE_ENABLED.store(if on { 2 } else { 1 }, Relaxed);
    if std::env::var_os("LARP_FRAME_WARP_WITH_FG").is_none() {
        LIVE_WITH_FG.store(if on { 2 } else { 1 }, Relaxed);
    }
    NEEDS_RESET.store(true, std::sync::atomic::Ordering::Release);
    if !on {
        idle();
    }
}

/// Whether Analytic Frame Warp pairs with Streamline DLSS Frame Generation.
/// It turns on with Frame Warp by default; `LARP_FRAME_WARP_WITH_FG=0` is
/// the explicit environment opt-out.
pub fn with_fg() -> bool {
    match LIVE_WITH_FG.load(Relaxed) {
        1 => return false,
        2 => return true,
        _ => {}
    }
    static ON: OnceLock<bool> = OnceLock::new();
    *ON.get_or_init(|| {
        match std::env::var("LARP_FRAME_WARP_WITH_FG") {
            Ok(v) => !matches!(v.trim().to_ascii_lowercase().as_str(), "0" | "off" | "false" | "no"),
            Err(_) => true,
        }
    })
}

pub fn set_max_deg(deg: Option<f64>) {
    let milli = deg
        .filter(|v| (0.1..=10.0).contains(v))
        .map_or(0, |v| (v * 1000.0).round() as u32);
    LIVE_MAX_DEG_MILLI.store(milli, Relaxed);
}

pub fn menu_status() -> String {
    if !wanted() {
        return "off (enable LARP_FRAME_WARP=1 on startup)".to_owned();
    }
    if !enabled() {
        return "off".to_owned();
    }
    status().unwrap_or_else(|| "ready".to_owned())
}

pub(crate) fn ngx_dir() -> Option<std::path::PathBuf> {
    if mode() != Mode::Ngx {
        return None;
    }
    let path = std::env::current_exe().ok()?.parent()?.join("reflex2");
    path.join("nvngx_latewarp.dll").is_file().then_some(path)
}

#[derive(Clone, Copy, Default)]
pub struct MouseAnchor {
    pub time_us: u64,
    pub counts: [i32; 2],
    pub epoch: u64,
    pub gain: [f64; 2],
}

impl MouseAnchor {
    fn valid(self, now: u64) -> bool {
        self.time_us != 0 && now.saturating_sub(self.time_us) <= 180_000
    }
}

#[derive(Clone, Copy, Default)]
pub struct Input {
    pub time_us: u64,
    pub mouse_us: u64,
    pub mouse: [i32; 2],
    pub mouse_phase: [f64; 2],
    pub anchor: MouseAnchor,
    pub stick: [f64; 2],
    pub stick_age_us: u64,
    pub gameplay: bool,
    pub first_person: bool,
}

static SOURCE: OnceLock<fn() -> Input> = OnceLock::new();

pub fn set_input_source(source: fn() -> Input) {
    let _ = SOURCE.set(source);
}

pub(crate) fn sample() -> Option<Input> {
    if !wanted() {
        return None;
    }
    Some((SOURCE.get()?)())
}

fn max_degrees(first_person: bool) -> f64 {
    let live = LIVE_MAX_DEG_MILLI.load(Relaxed);
    if live != 0 {
        return f64::from(live) / 1000.0;
    }
    static LIMIT: OnceLock<Option<f64>> = OnceLock::new();
    LIMIT
        .get_or_init(|| {
            std::env::var("LARP_FRAME_WARP_MAX_DEG")
                .ok()
                .and_then(|v| v.parse::<f64>().ok())
                .filter(|f| (0.1..=10.0).contains(f))
        })
        .unwrap_or(if first_person { 3.0 } else { 2.0 })
}

static TELEMETRY: AtomicU64 = AtomicU64::new(0);
static LAST_REPORT_MS: AtomicU64 = AtomicU64::new(0);
static LAST_AGE_US: AtomicU64 = AtomicU64::new(0);
static PEAK_ANGLE_MDEG: AtomicU64 = AtomicU64::new(0);
static LOOK_LOCKED: std::sync::atomic::AtomicBool = std::sync::atomic::AtomicBool::new(false);
static MENU_LOCKED: std::sync::atomic::AtomicBool = std::sync::atomic::AtomicBool::new(false);
static VEHICLE: std::sync::atomic::AtomicBool = std::sync::atomic::AtomicBool::new(false);
static RESET_PENDING: std::sync::atomic::AtomicBool = std::sync::atomic::AtomicBool::new(false);

/// Suppress Frame Warp while camera look is locked (menus/cutscenes).
#[inline]
pub fn set_look_locked(locked: bool) {
    if LOOK_LOCKED.swap(locked, Relaxed) != locked {
        RESET_PENDING.store(true, Relaxed);
    }
}

/// Suppress Frame Warp while F10 settings menu or startup hold is active.
#[inline]
pub fn set_menu_locked(locked: bool) {
    if MENU_LOCKED.swap(locked, Relaxed) != locked {
        RESET_PENDING.store(true, Relaxed);
    }
}

/// Note vehicle state transitions so the predictor resets cleanly on enter/exit.
#[inline]
pub fn set_vehicle(on: bool) {
    if VEHICLE.swap(on, Relaxed) != on {
        RESET_PENDING.store(true, Relaxed);
    }
}

/// Reset Frame Warp predictor state after a missed/dropped present.
#[inline]
pub(crate) fn missed_present() {
    RESET_PENDING.store(true, Relaxed);
}

#[inline]
fn warp_suppressed() -> bool {
    LOOK_LOCKED.load(Relaxed) || MENU_LOCKED.load(Relaxed)
}

fn uptime_ms() -> u64 {
    static T0: OnceLock<std::time::Instant> = OnceLock::new();
    T0.get_or_init(std::time::Instant::now).elapsed().as_millis() as u64 + 1
}

pub(crate) fn idle() {
    TELEMETRY.store(0, Relaxed);
    LAST_REPORT_MS.store(0, Relaxed);
    PEAK_ANGLE_MDEG.store(0, Relaxed);
}

fn report(ngx: bool, prediction: &pose::Prediction) {
    let active = if !prediction.active {
        0
    } else if ngx {
        2
    } else {
        1
    };
    let age = prediction.aim_us.min(u64::from(u32::MAX));
    let angle = (prediction.degrees * 1_000.0).round() as u64;
    TELEMETRY.store((age << 32) | (angle << 2) | active, Relaxed);
    if prediction.active {
        LAST_REPORT_MS.store(uptime_ms(), Relaxed);
        if age > 0 {
            LAST_AGE_US.store(age, Relaxed);
        }
        if angle > 0 {
            PEAK_ANGLE_MDEG.fetch_max(angle, Relaxed);
        }
    }
    static TRACE: OnceLock<bool> = OnceLock::new();
    if *TRACE.get_or_init(|| std::env::var_os("LARP_FRAME_WARP_TRACE").is_some_and(|v| v == "1")) {
        tracing::debug!(
            active,
            source = if prediction.used_mouse { "mouse" } else { "stick" },
            valid_mouse = prediction.valid_mouse,
            mouse_age_us = prediction.mouse_age_us,
            age_us = age,
            yaw_deg = prediction.yaw_deg,
            pitch_deg = prediction.pitch_deg,
            degrees = prediction.degrees,
            "frame warp present"
        );
    }
}

pub(crate) fn status() -> Option<String> {
    if !wanted() {
        return None;
    }
    let packed = TELEMETRY.load(Relaxed);
    let mode = match packed & 3 {
        1 => "native",
        2 => "ngx",
        _ => "bypass",
    };
    Some(format!(
        "frame warp: {mode} | aim age {:.2} ms | {:.2} deg",
        (packed >> 32) as f64 / 1_000.0,
        ((packed as u32) >> 2) as f64 / 1_000.0
    ))
}

pub(crate) fn overlay_status() -> Option<larp_overlay::perf::FrameWarp> {
    if !enabled() {
        return None;
    }
    if crate::slfg::backend_streamline() && !with_fg() {
        return Some(larp_overlay::perf::FrameWarp::Note {
            text: "Restart to apply".into(),
            problem: false,
        });
    }
    let last_ms = LAST_REPORT_MS.load(Relaxed);
    let now_ms = uptime_ms();
    if last_ms != 0 && now_ms.saturating_sub(last_ms) <= 600 {
        let packed = TELEMETRY.load(Relaxed);
        let cur_age = (packed >> 32) as u64;
        let age_us = if cur_age > 0 { cur_age } else { LAST_AGE_US.load(Relaxed) };
        let peak_mdeg = PEAK_ANGLE_MDEG.swap(0, Relaxed);
        let cur_mdeg = u64::from((packed as u32) >> 2);
        let degrees = peak_mdeg.max(cur_mdeg) as f32 / 1_000.0;
        Some(larp_overlay::perf::FrameWarp::Active {
            input_age_ms: age_us as f32 / 1_000.0,
            gpu_ms: 0.30,
            degrees,
        })
    } else {
        Some(larp_overlay::perf::FrameWarp::Note {
            text: "Ready".into(),
            problem: false,
        })
    }
}

const HLSL: &str = include_str!("framewarp.hlsl");
const PASSES: [windows::core::PCSTR; 6] = [
    s!("CS_ExtractHudDelta"),
    s!("CS_WarpPureRotationAndComposite"),
    s!("CS_ClearAndUpdateReservoir"),
    s!("CS_ForwardSplat"),
    s!("CS_SelectSplatSource"),
    s!("CS_ResolveInpaintComposite"),
];

// One preparation plus up to six presents per title frame, with room
// for several title frames in flight on the graphics queue.
const SLOTS: usize = 32;
const SRVS: usize = 8;
const UAVS: usize = 5;
const TABLE: usize = SRVS + UAVS;
const READ: D3D12_RESOURCE_STATES = D3D12_RESOURCE_STATE_NON_PIXEL_SHADER_RESOURCE;
pub(crate) const OUTPUT_REST: D3D12_RESOURCE_STATES = D3D12_RESOURCE_STATES(
    D3D12_RESOURCE_STATE_COPY_SOURCE.0 | D3D12_RESOURCE_STATE_PIXEL_SHADER_RESOURCE.0 | READ.0,
);
const UAV: D3D12_RESOURCE_STATES = D3D12_RESOURCE_STATE_UNORDERED_ACCESS;
const COPY_DEST: D3D12_RESOURCE_STATES = D3D12_RESOURCE_STATE_COPY_DEST;
const COPY_SOURCE: D3D12_RESOURCE_STATES = D3D12_RESOURCE_STATE_COPY_SOURCE;

const INVERTED: u32 = 1;
const HISTORY: u32 = 2;
const ROTATE: u32 = 4;
const RESERVOIR: u32 = 8;
const SCRGB: u32 = 16;
const UPDATE_RESERVOIR: u32 = 32;
const COMPOSITE_ONLY: u32 = 64;
const CLEAR_SPLAT: u32 = 128;
const NO_HUD: u32 = 256;

type Resources<'a, const N: usize> = [Option<(&'a ID3D12Resource, DXGI_FORMAT)>; N];

struct Pipelines {
    root: ID3D12RootSignature,
    passes: Vec<ID3D12PipelineState>,
}

fn pipelines(device: &ID3D12Device) -> Result<&'static Pipelines, String> {
    static PIPELINES: OnceLock<Result<Pipelines, String>> = OnceLock::new();
    PIPELINES
        .get_or_init(|| Pipelines::new(device))
        .as_ref()
        .map_err(Clone::clone)
}

impl Pipelines {
    fn new(device: &ID3D12Device) -> Result<Self, String> {
        let ranges = [
            D3D12_DESCRIPTOR_RANGE {
                RangeType: D3D12_DESCRIPTOR_RANGE_TYPE_SRV,
                NumDescriptors: SRVS as u32,
                ..Default::default()
            },
            D3D12_DESCRIPTOR_RANGE {
                RangeType: D3D12_DESCRIPTOR_RANGE_TYPE_UAV,
                NumDescriptors: UAVS as u32,
                OffsetInDescriptorsFromTableStart: SRVS as u32,
                ..Default::default()
            },
        ];
        let parameters = [
            D3D12_ROOT_PARAMETER {
                ParameterType: D3D12_ROOT_PARAMETER_TYPE_CBV,
                Anonymous: D3D12_ROOT_PARAMETER_0 {
                    Descriptor: D3D12_ROOT_DESCRIPTOR::default(),
                },
                ShaderVisibility: D3D12_SHADER_VISIBILITY_ALL,
            },
            crate::host::root_param_constants(1, 8),
            D3D12_ROOT_PARAMETER {
                ParameterType: D3D12_ROOT_PARAMETER_TYPE_DESCRIPTOR_TABLE,
                Anonymous: D3D12_ROOT_PARAMETER_0 {
                    DescriptorTable: D3D12_ROOT_DESCRIPTOR_TABLE {
                        NumDescriptorRanges: 2,
                        pDescriptorRanges: ranges.as_ptr(),
                    },
                },
                ShaderVisibility: D3D12_SHADER_VISIBILITY_ALL,
            },
        ];
        let sampler = D3D12_STATIC_SAMPLER_DESC {
            Filter: D3D12_FILTER_MIN_MAG_MIP_LINEAR,
            AddressU: D3D12_TEXTURE_ADDRESS_MODE_CLAMP,
            AddressV: D3D12_TEXTURE_ADDRESS_MODE_CLAMP,
            AddressW: D3D12_TEXTURE_ADDRESS_MODE_CLAMP,
            ComparisonFunc: D3D12_COMPARISON_FUNC_NEVER,
            MaxLOD: f32::MAX,
            ShaderVisibility: D3D12_SHADER_VISIBILITY_ALL,
            ..Default::default()
        };
        // SAFETY: these descriptions and compiled bytecode live through each call.
        unsafe {
            let desc = D3D12_ROOT_SIGNATURE_DESC {
                NumParameters: parameters.len() as u32,
                pParameters: parameters.as_ptr(),
                NumStaticSamplers: 1,
                pStaticSamplers: &sampler,
                ..Default::default()
            };
            let mut blob = None;
            D3D12SerializeRootSignature(&desc, D3D_ROOT_SIGNATURE_VERSION_1, &mut blob, None)
                .map_err(|e| e.to_string())?;
            let blob = blob.ok_or("missing frame warp root signature blob")?;
            let bytes = std::slice::from_raw_parts(
                blob.GetBufferPointer().cast::<u8>(),
                blob.GetBufferSize(),
            );
            let root: ID3D12RootSignature = device
                .CreateRootSignature(0, bytes)
                .map_err(|e| e.to_string())?;
            let mut passes = Vec::with_capacity(PASSES.len());
            for entry in PASSES {
                let code =
                    crate::host::compile(HLSL, entry, s!("cs_5_1")).map_err(|e| e.to_string())?;
                let pso = device
                    .CreateComputePipelineState(&D3D12_COMPUTE_PIPELINE_STATE_DESC {
                        pRootSignature: std::mem::transmute_copy(&root),
                        CS: D3D12_SHADER_BYTECODE {
                            pShaderBytecode: code.as_ptr().cast(),
                            BytecodeLength: code.len(),
                        },
                        ..Default::default()
                    })
                    .map_err(|e| e.to_string())?;
                passes.push(pso);
            }
            Ok(Self { root, passes })
        }
    }
}

fn texture(
    size: [u32; 2],
    format: DXGI_FORMAT,
    uav: bool,
    state: D3D12_RESOURCE_STATES,
) -> Option<ID3D12Resource> {
    crate::dlssfg::texture(
        &D3D12_RESOURCE_DESC {
            Dimension: D3D12_RESOURCE_DIMENSION_TEXTURE2D,
            Width: u64::from(size[0]),
            Height: size[1],
            DepthOrArraySize: 1,
            MipLevels: 1,
            Format: format,
            SampleDesc: DXGI_SAMPLE_DESC {
                Count: 1,
                Quality: 0,
            },
            Flags: if uav {
                D3D12_RESOURCE_FLAG_ALLOW_UNORDERED_ACCESS
            } else {
                D3D12_RESOURCE_FLAG_NONE
            },
            ..Default::default()
        },
        state,
    )
}

fn order_uavs(list: &ID3D12GraphicsCommandList) {
    // SAFETY: a global UAV barrier on the open list orders the splat targets.
    unsafe {
        list.ResourceBarrier(&[D3D12_RESOURCE_BARRIER {
            Type: D3D12_RESOURCE_BARRIER_TYPE_UAV,
            Flags: D3D12_RESOURCE_BARRIER_FLAG_NONE,
            Anonymous: D3D12_RESOURCE_BARRIER_0 {
                UAV: std::mem::ManuallyDrop::new(D3D12_RESOURCE_UAV_BARRIER {
                    pResource: std::mem::ManuallyDrop::new(None),
                }),
            },
        }]);
    };
}

pub(crate) fn typed_store(device: &ID3D12Device, format: DXGI_FORMAT) -> bool {
    let mut support = D3D12_FEATURE_DATA_FORMAT_SUPPORT {
        Format: format,
        ..Default::default()
    };
    // SAFETY: the feature query writes one properly sized support structure.
    unsafe {
        device
            .CheckFeatureSupport(
                D3D12_FEATURE_FORMAT_SUPPORT,
                std::ptr::from_mut(&mut support).cast(),
                size_of_val(&support) as u32,
            )
            .is_ok()
            && support
                .Support2
                .contains(D3D12_FORMAT_SUPPORT2_UAV_TYPED_STORE)
    }
}

/// Each slot owns a base-address upload buffer. NGX takes a resource pointer
/// with no offset, whereas the native shader reads the first three matrices as a CBV.
struct Slot {
    matrix: ID3D12Resource,
    mapped: usize,
    fence: u64,
}

impl Slot {
    fn new(host: &Host) -> Option<Self> {
        if let Some((matrix, ptr)) = host.card_mapped_buffer(crate::hostmem::Pool::FrameGen, 256) {
            return Some(Self {
                matrix,
                mapped: ptr as usize,
                fence: 0,
            });
        }
        let device = &host.device;
        let heap = D3D12_HEAP_PROPERTIES {
            Type: D3D12_HEAP_TYPE_UPLOAD,
            ..Default::default()
        };
        let desc = D3D12_RESOURCE_DESC {
            Dimension: D3D12_RESOURCE_DIMENSION_BUFFER,
            Width: 256,
            Height: 1,
            DepthOrArraySize: 1,
            MipLevels: 1,
            SampleDesc: DXGI_SAMPLE_DESC {
                Count: 1,
                Quality: 0,
            },
            Layout: D3D12_TEXTURE_LAYOUT_ROW_MAJOR,
            ..Default::default()
        };
        let mut matrix = None;
        // SAFETY: plain upload resource, persistently mapped with an empty CPU read range.
        unsafe {
            device
                .CreateCommittedResource(
                    &heap,
                    D3D12_HEAP_FLAG_NONE,
                    &desc,
                    D3D12_RESOURCE_STATE_GENERIC_READ,
                    None,
                    &mut matrix,
                )
                .ok()?;
            let matrix: ID3D12Resource = matrix?;
            let mut ptr = std::ptr::null_mut();
            matrix
                .Map(0, Some(&D3D12_RANGE { Begin: 0, End: 0 }), Some(&mut ptr))
                .ok()?;
            (!ptr.is_null()).then_some(Self {
                matrix,
                mapped: ptr as usize,
                fence: 0,
            })
        }
    }
}

impl Drop for Slot {
    fn drop(&mut self) {
        // SAFETY: the owning presenter waits for the last use before dropping the context.
        unsafe {
            self.matrix
                .Unmap(0, Some(&D3D12_RANGE { Begin: 0, End: 192 }))
        }
    }
}

struct Parallax {
    keys: ID3D12Resource,
    scatter: ID3D12Resource,
    background: [ID3D12Resource; 2],
}

pub(crate) enum Output<'a> {
    Back,
    Texture(&'a ID3D12Resource, DXGI_FORMAT),
}

pub(crate) struct Context {
    pub size: [u32; 2],
    format: DXGI_FORMAT,
    render: [u32; 2],
    depth_format: DXGI_FORMAT,
    pipelines: &'static Pipelines,
    heap: ID3D12DescriptorHeap,
    step: usize,
    slots: Vec<Slot>,
    next: usize,
    bare: [ID3D12Resource; 2],
    alpha: ID3D12Resource,
    output: ID3D12Resource,
    output_format: DXGI_FORMAT,
    frame: Option<usize>,
    previous: bool,
    parallax: Option<Parallax>,
    reservoir_ready: bool,
    ngx: Option<ngx::NgxLatewarpBackend>,
}

impl Context {
    #[inline(never)]
    pub fn new(
        host: &Host,
        size: [u32; 2],
        format: DXGI_FORMAT,
        render: [u32; 2],
        depth_format: DXGI_FORMAT,
    ) -> Option<Self> {
        let format = crate::host::swap_format(format)?;
        let pipelines = match pipelines(&host.device) {
            Ok(p) => p,
            Err(error) => {
                static ONCE: std::sync::Once = std::sync::Once::new();
                ONCE.call_once(|| tracing::warn!(%error, "frame warp shaders unavailable"));
                return None;
            }
        };
        let output_format = if typed_store(&host.device, format) {
            format
        } else {
            DXGI_FORMAT_R16G16B16A16_FLOAT
        };
        let kind = D3D12_DESCRIPTOR_HEAP_TYPE_CBV_SRV_UAV;
        // SAFETY: plain heap creation and a query on the same device.
        let (heap, step) = unsafe {
            let heap = host
                .device
                .CreateDescriptorHeap(&D3D12_DESCRIPTOR_HEAP_DESC {
                    Type: kind,
                    NumDescriptors: (TABLE * SLOTS) as u32,
                    Flags: D3D12_DESCRIPTOR_HEAP_FLAG_SHADER_VISIBLE,
                    NodeMask: 0,
                })
                .ok()?;
            (
                heap,
                host.device.GetDescriptorHandleIncrementSize(kind) as usize,
            )
        };
        let slots = (0..SLOTS)
            .map(|_| Slot::new(host))
            .collect::<Option<Vec<_>>>()?;
        Some(Self {
            size,
            format,
            render,
            depth_format,
            pipelines,
            heap,
            step,
            slots,
            next: 0,
            bare: [
                texture(size, format, false, READ)?,
                texture(size, format, false, READ)?,
            ],
            alpha: texture(size, DXGI_FORMAT_R32_FLOAT, true, READ)?,
            output: texture(size, output_format, true, OUTPUT_REST)?,
            output_format,
            frame: None,
            previous: false,
            parallax: None,
            reservoir_ready: false,
            ngx: ngx_dir().and_then(|_| ngx::NgxLatewarpBackend::new(size, output_format)),
        })
    }

    pub fn matches(
        &self,
        size: [u32; 2],
        format: DXGI_FORMAT,
        render: [u32; 2],
        depth: DXGI_FORMAT,
    ) -> bool {
        self.size == size
            && Some(self.format) == crate::host::swap_format(format)
            && self.render == render
            && self.depth_format == depth
    }

    pub fn invalidate(&mut self) {
        self.frame = None;
        self.previous = false;
        self.reservoir_ready = false;
    }

    fn reserve(&mut self, completed: u64, fence: u64, matrices: &pose::Matrices) -> Option<usize> {
        let index = (0..SLOTS)
            .map(|i| (self.next + i) % SLOTS)
            .find(|&i| self.slots[i].fence <= completed)?;
        self.next = (index + 1) % SLOTS;
        let slot = &mut self.slots[index];
        // SAFETY: this mapped slot's previous submission has completed.
        unsafe { (slot.mapped as *mut pose::Matrices).write(*matrices) };
        slot.fence = fence;
        Some(index)
    }

    fn constants(&self, flags: u32, view: View) -> [u32; 8] {
        [
            self.size[0],
            self.size[1],
            self.render[0],
            self.render[1],
            flags
                | if self.format == DXGI_FORMAT_R16G16B16A16_FLOAT {
                    SCRGB
                } else {
                    0
                },
            (view.to_clip[2][2] as f32).to_bits(),
            (view.to_clip[3][2] as f32).to_bits(),
            0,
        ]
    }

    fn bind(
        &self,
        host: &Host,
        list: &ID3D12GraphicsCommandList,
        slot: usize,
        srvs: Resources<'_, SRVS>,
        uavs: Resources<'_, UAVS>,
    ) {
        // SAFETY: descriptors occupy only this fence-protected table. Descriptions
        // for absent bindings create typed null descriptors.
        unsafe {
            let start = slot * self.step * TABLE;
            let base = self.heap.GetCPUDescriptorHandleForHeapStart().ptr + start;
            for (i, binding) in srvs.into_iter().enumerate() {
                let null_format = if i == 4 || i == 5 {
                    DXGI_FORMAT_R32_FLOAT
                } else {
                    DXGI_FORMAT_R16G16B16A16_FLOAT
                };
                let (resource, format) = binding.map_or((None, null_format), |(r, f)| (Some(r), f));
                let desc = D3D12_SHADER_RESOURCE_VIEW_DESC {
                    Format: format,
                    ViewDimension: D3D12_SRV_DIMENSION_TEXTURE2D,
                    Shader4ComponentMapping: D3D12_DEFAULT_SHADER_4_COMPONENT_MAPPING,
                    Anonymous: D3D12_SHADER_RESOURCE_VIEW_DESC_0 {
                        Texture2D: D3D12_TEX2D_SRV {
                            MipLevels: 1,
                            ..Default::default()
                        },
                    },
                };
                host.device.CreateShaderResourceView(
                    resource,
                    Some(&desc),
                    D3D12_CPU_DESCRIPTOR_HANDLE {
                        ptr: base + i * self.step,
                    },
                );
            }
            for (i, binding) in uavs.into_iter().enumerate() {
                let null_format = match i {
                    1 => DXGI_FORMAT_R32_FLOAT,
                    2 | 3 => DXGI_FORMAT_R32_UINT,
                    _ => DXGI_FORMAT_R16G16B16A16_FLOAT,
                };
                let (resource, format) = binding.map_or((None, null_format), |(r, f)| (Some(r), f));
                let desc = D3D12_UNORDERED_ACCESS_VIEW_DESC {
                    Format: format,
                    ViewDimension: D3D12_UAV_DIMENSION_TEXTURE2D,
                    ..Default::default()
                };
                host.device.CreateUnorderedAccessView(
                    resource,
                    None,
                    Some(&desc),
                    D3D12_CPU_DESCRIPTOR_HANDLE {
                        ptr: base + (SRVS + i) * self.step,
                    },
                );
            }
            list.SetDescriptorHeaps(&[Some(self.heap.clone())]);
            list.SetComputeRootSignature(&self.pipelines.root);
            list.SetComputeRootConstantBufferView(
                0,
                self.slots[slot].matrix.GetGPUVirtualAddress(),
            );
            let gpu = self.heap.GetGPUDescriptorHandleForHeapStart().ptr + start as u64;
            list.SetComputeRootDescriptorTable(2, D3D12_GPU_DESCRIPTOR_HANDLE { ptr: gpu });
        }
    }

    fn dispatch(
        &self,
        list: &ID3D12GraphicsCommandList,
        pass: usize,
        constants: [u32; 8],
        size: [u32; 2],
    ) {
        // SAFETY: this list is open, and bind installed this pipeline's root and descriptors.
        unsafe {
            list.SetPipelineState(&self.pipelines.passes[pass]);
            list.SetComputeRoot32BitConstants(
                1,
                constants.len() as u32,
                constants.as_ptr().cast(),
                0,
            );
            list.Dispatch(size[0].div_ceil(16), size[1].div_ceil(16), 1);
        }
    }

    #[inline(never)]
    pub fn prepare(
        &mut self,
        host: &Host,
        list: &ID3D12GraphicsCommandList,
        fence: [u64; 2],
        captured: &ID3D12Resource,
        shown: &ID3D12Resource,
        depth: &ID3D12Resource,
        motion: &Motion,
        inverted: bool,
    ) -> bool {
        let mut matrices = [pose::IDENTITY; 3];
        matrices[2] =
            crate::dlssfg::single(&motion.current.view.clip_to_clip_of(&motion.earlier.view));
        let Some(slot) = self.reserve(fence[0], fence[1], &matrices) else {
            return false;
        };
        let current = self.frame.map_or(0, |index| 1 - index);
        self.previous = self.frame.is_some() && !motion.cut;
        self.frame = Some(current);
        let bare = &self.bare[current];
        let one = motion.current.input.first_person;
        if one && self.parallax.is_none() {
            self.parallax = (|| {
                let half = self.render.map(|n| n.div_ceil(2));
                let bg = || texture(half, DXGI_FORMAT_R16G16B16A16_FLOAT, true, READ);
                Some(Parallax {
                    keys: texture(self.render, DXGI_FORMAT_R32_UINT, true, UAV)?,
                    scatter: texture(self.render, DXGI_FORMAT_R32_UINT, true, UAV)?,
                    background: [bg()?, bg()?],
                })
            })();
        }
        let reservoir = self.parallax.as_ref().filter(|_| one);
        let bg_fmt = DXGI_FORMAT_R16G16B16A16_FLOAT;
        let depth_fmt = crate::mvfg::read_format(self.depth_format);
        // SAFETY: captured is a copy destination at rest, shown and depth are shader-readable.
        unsafe {
            list.ResourceBarrier(&[
                transition(captured, COPY_DEST, COPY_SOURCE),
                transition(bare, READ, COPY_DEST),
            ]);
            list.CopyResource(bare, captured);
            list.ResourceBarrier(&[
                transition(captured, COPY_SOURCE, COPY_DEST),
                transition(bare, COPY_DEST, READ),
                transition(&self.alpha, READ, UAV),
            ]);
            if let Some(p) = reservoir {
                list.ResourceBarrier(&[transition(&p.background[current], READ, UAV)]);
            }
        }
        self.bind(
            host,
            list,
            slot,
            [
                None,
                Some((bare, self.format)),
                Some((shown, self.format)),
                None,
                Some((depth, depth_fmt)),
                None,
                reservoir.map(|p| (&p.background[1 - current], bg_fmt)),
                None,
            ],
            [
                None,
                Some((&self.alpha, DXGI_FORMAT_R32_FLOAT)),
                None,
                None,
                reservoir.map(|p| (&p.background[current], bg_fmt)),
            ],
        );
        let flags = u32::from(inverted) * INVERTED;
        self.dispatch(
            list,
            0,
            self.constants(flags, motion.current.view),
            self.size,
        );
        if let Some(p) = reservoir {
            let history = if self.previous && self.reservoir_ready {
                HISTORY
            } else {
                0
            };
            self.dispatch(
                list,
                2,
                self.constants(flags | UPDATE_RESERVOIR | history, motion.current.view),
                self.render.map(|n| n.div_ceil(2)),
            );
            // SAFETY: restores the write target for subsequent presents.
            unsafe { list.ResourceBarrier(&[transition(&p.background[current], UAV, READ)]) };
        }
        self.reservoir_ready = reservoir.is_some();
        // SAFETY: subsequent presents read the coverage texture.
        unsafe { list.ResourceBarrier(&[transition(&self.alpha, UAV, READ)]) };
        true
    }

    #[allow(clippy::too_many_arguments)]
    pub fn record(
        &mut self,
        host: &Host,
        list: &ID3D12GraphicsCommandList,
        fence: [u64; 2],
        shown: &ID3D12Resource,
        generated: Option<&ID3D12Resource>,
        depth: &ID3D12Resource,
        motion: &Motion,
        fraction: f64,
        inverted: bool,
        back: Option<&ID3D12Resource>,
    ) -> Option<Output<'_>> {
        let current = self.frame?;
        let prediction = sample().map_or_else(pose::Prediction::default, |now| {
            motion.predict(now, fraction, inverted, self.size)
        });
        if !prediction.active && generated.is_none() {
            static LAST_DIAG: std::sync::Mutex<Option<std::time::Instant>> = std::sync::Mutex::new(None);
            if let Ok(mut last) = LAST_DIAG.try_lock()
                && last.is_none_or(|t| t.elapsed() >= std::time::Duration::from_secs(3))
            {
                *last = Some(std::time::Instant::now());
                let now_sample = sample();
                tracing::info!(
                    cut = motion.cut,
                    gameplay_b = motion.current.input.gameplay,
                    gameplay_now = now_sample.is_some_and(|n| n.gameplay),
                    valid_mouse = prediction.valid_mouse,
                    used_mouse = prediction.used_mouse,
                    deg = prediction.degrees,
                    elapsed_ms = now_sample.map_or(-1.0, |n| n.time_us.saturating_sub(motion.current.input.time_us) as f64 / 1000.0),
                    anchor_age_ms = now_sample.map_or(-1.0, |n| n.time_us.saturating_sub(n.anchor.time_us) as f64 / 1000.0),
                    "framewarp diag (record inactive)"
                );
            }
            report(false, &prediction);
            return None;
        }
        let slot = self.reserve(fence[0], fence[1], &prediction.matrices)?;
        let bare = &self.bare[current];
        let source = generated.unwrap_or(bare);
        let mut flags = u32::from(inverted) * INVERTED;
        if prediction.active {
            flags |= ROTATE;
        }
        if self.previous {
            flags |= HISTORY;
        }
        let depth_fmt = crate::mvfg::read_format(self.depth_format);
        let parallax = self.parallax.as_ref().filter(|_| prediction.parallax);
        // SAFETY: the presenter supplies the live, full-size current back buffer in PRESENT.
        let direct = back.filter(|back| unsafe {
            let desc = back.GetDesc();
            desc.Format == self.output_format
                && desc
                    .Flags
                    .contains(D3D12_RESOURCE_FLAG_ALLOW_UNORDERED_ACCESS)
        });
        let output = direct.unwrap_or(&self.output);
        let output_rest = if direct.is_some() {
            D3D12_RESOURCE_STATE_PRESENT
        } else {
            OUTPUT_REST
        };
        if self.previous && self.reservoir_ready && parallax.is_some() {
            flags |= RESERVOIR;
        }
        // SAFETY: the paced list is ordered after prepare and previous presents on the queue.
        unsafe {
            if generated.is_some() {
                list.ResourceBarrier(&[transition(source, crate::dlssfg::PICTURE_REST, READ)]);
            }
            list.ResourceBarrier(&[
                transition(shown, crate::dlssfg::PICTURE_REST, READ),
                transition(output, output_rest, UAV),
            ]);
        }
        let used_ngx = prediction.active
            && !prediction.parallax
            && self.ngx.as_mut().is_some_and(|ngx| {
                ngx.evaluate(
                    list,
                    source,
                    depth,
                    &self.slots[slot].matrix,
                    self.render,
                    inverted,
                )
            });
        if used_ngx {
            flags |= COMPOSITE_ONLY;
        }
        let ngx_color = self
            .ngx
            .as_ref()
            .filter(|_| used_ngx)
            .map(|ngx| (ngx.output(), self.output_format));
        // Binding our table here also restores the heaps changed by NGX.
        self.bind(
            host,
            list,
            slot,
            [
                Some((source, self.format)),
                Some((bare, self.format)),
                Some((shown, self.format)),
                Some((&self.bare[1 - current], self.format)),
                Some((depth, depth_fmt)),
                Some((&self.alpha, DXGI_FORMAT_R32_FLOAT)),
                parallax.map(|p| (&p.background[1 - current], DXGI_FORMAT_R16G16B16A16_FLOAT)),
                ngx_color,
            ],
            [
                Some((output, self.output_format)),
                None,
                parallax.map(|p| (&p.keys, DXGI_FORMAT_R32_UINT)),
                parallax.map(|p| (&p.scatter, DXGI_FORMAT_R32_UINT)),
                None,
            ],
        );
        if parallax.is_some() {
            order_uavs(list);
            self.dispatch(
                list,
                2,
                self.constants(flags | CLEAR_SPLAT, motion.current.view),
                self.render,
            );
            for pass in [3, 4, 5] {
                order_uavs(list);
                self.dispatch(
                    list,
                    pass,
                    self.constants(flags, motion.current.view),
                    if pass == 5 { self.size } else { self.render },
                );
            }
        } else {
            self.dispatch(
                list,
                1,
                self.constants(flags, motion.current.view),
                self.size,
            );
        }
        // SAFETY: restore the inputs and output for the caller's copy or draw.
        unsafe {
            list.ResourceBarrier(&[
                transition(shown, READ, crate::dlssfg::PICTURE_REST),
                transition(output, UAV, output_rest),
            ]);
            if generated.is_some() {
                list.ResourceBarrier(&[transition(source, READ, crate::dlssfg::PICTURE_REST)]);
            }
            if let Some(ngx) = self.ngx.as_ref().filter(|_| used_ngx) {
                list.ResourceBarrier(&[transition(ngx.output(), READ, UAV)]);
            }
        }
        report(used_ngx, &prediction);
        Some(if direct.is_some() {
            Output::Back
        } else {
            Output::Texture(&self.output, self.output_format)
        })
    }
}

/// Output of one Streamline-paired Analytic Frame Warp pass.
pub(crate) struct StreamlineWarpOutput {
    pub(crate) warped_hudless: Option<(ID3D12Resource, u32)>,
    pub(crate) field: Option<(ID3D12Resource, [u32; 2])>,
}

/// Per-presenter state for Analytic Frame Warp paired with Streamline DLSS-G.
#[derive(Default)]
pub(crate) struct StreamlineWarp {
    ctx: Option<Context>,
    field: Option<field::Field>,
    hudless_out: Option<(ID3D12Resource, [u32; 2], DXGI_FORMAT)>,
    earlier: Option<Stamp>,
    omega: [f64; 2],
    smooth_angles: [f64; 2],
    last_sample_us: u64,
    pending_slots: [Option<usize>; 2],
    warped_once: bool,
}

// SAFETY: `StreamlineWarp` is only accessed while holding `slfg::STATE`'s mutex on the present path,
// and its mapped upload slots are synchronized by the graphics queue fence.
unsafe impl Send for StreamlineWarp {}

impl StreamlineWarp {
    pub(crate) fn reset(&mut self) {
        self.earlier = None;
        self.omega = [0.0; 2];
        self.smooth_angles = [0.0; 2];
        self.last_sample_us = 0;
        self.pending_slots = [None, None];
        if let Some(ctx) = self.ctx.as_mut() {
            ctx.invalidate();
        }
    }

    /// Stamps the real graphics fence returned by `execute_present_list` onto
    /// the mapped constant slots reserved during the preceding `record()` call.
    pub(crate) fn commit_fence(&mut self, fence: u64) {
        let slots = std::mem::take(&mut self.pending_slots);
        if let Some(ctx) = self.ctx.as_mut() {
            for slot in slots.into_iter().flatten() {
                ctx.slots[slot].fence = fence;
            }
        }
    }

    #[allow(clippy::too_many_arguments)]
    pub(crate) fn record(
        &mut self,
        host: &Host,
        list: &ID3D12GraphicsCommandList,
        fence: [u64; 2],
        size: [u32; 2],
        format: DXGI_FORMAT,
        back: &ID3D12Resource,
        hudless: &ID3D12Resource,
        depth: &ID3D12Resource,
        render: [u32; 2],
        depth_format: DXGI_FORMAT,
        depth_inverted: bool,
        view: View,
        input: Input,
        reset: bool,
    ) -> Option<StreamlineWarpOutput> {
        let Some(swap_fmt) = crate::host::swap_format(format) else { return None };
        if !typed_store(&host.device, swap_fmt) {
            return None;
        }
        if warp_suppressed() {
            self.reset();
            return None;
        }
        let reset = reset || RESET_PENDING.swap(false, Relaxed);
        if reset {
            self.reset();
        }
        let ctx_ok = self
            .ctx
            .as_ref()
            .is_some_and(|c| c.matches(size, format, render, depth_format));
        if !ctx_ok {
            self.ctx = Context::new(host, size, format, render, depth_format);
            self.hudless_out = None;
        }
        let ctx = self.ctx.as_mut()?;
        if ctx.output_format != swap_fmt {
            return None;
        }
        if self
            .hudless_out
            .as_ref()
            .is_none_or(|(_, s, f)| *s != size || *f != swap_fmt)
        {
            self.hudless_out = texture(size, swap_fmt, true, READ).map(|t| (t, size, swap_fmt));
        }
        let hudless_out = &self.hudless_out.as_ref()?.0;
        if let Err(error) = field::Field::ensure(&mut self.field, &host.device, size) {
            static ONCE: std::sync::Once = std::sync::Once::new();
            ONCE.call_once(|| tracing::warn!(%error, "frame warp: distortion field unavailable"));
            return None;
        }
        let field = self.field.as_ref()?;

        let current = Stamp { view, input };
        let prior = self.earlier.replace(current);
        let motion = Motion::new(
            prior.unwrap_or(current),
            current,
            &mut self.omega,
            reset || prior.is_none(),
        );

        // SAFETY: `back` arrives in PRESENT and is transitioned to READ for HUD delta extraction.
        unsafe {
            list.ResourceBarrier(&[transition(back, D3D12_RESOURCE_STATE_PRESENT, READ)]);
        }
        if !ctx.prepare(host, list, fence, hudless, back, depth, &motion, depth_inverted) {
            unsafe {
                list.ResourceBarrier(&[transition(back, READ, D3D12_RESOURCE_STATE_PRESENT)]);
            }
            return None;
        }
        let current_idx = match ctx.frame {
            Some(i) => i,
            None => {
                unsafe {
                    list.ResourceBarrier(&[transition(back, READ, D3D12_RESOURCE_STATE_PRESENT)]);
                }
                return None;
            }
        };
        let prediction = sample().map_or_else(pose::Prediction::default, |now| {
            motion.predict_rotation_smoothed(
                now,
                1.0,
                depth_inverted,
                size,
                &mut self.smooth_angles,
                &mut self.last_sample_us,
            )
        });
        if !prediction.active {
            // SAFETY: restore `back` to PRESENT when camera is stationary.
            unsafe {
                list.ResourceBarrier(&[transition(back, READ, D3D12_RESOURCE_STATE_PRESENT)]);
            }
            report(false, &prediction);
            if self.warped_once {
                let zero_ok = field.record_matrices(list, pose::IDENTITY, pose::IDENTITY, true);
                return zero_ok.then(|| StreamlineWarpOutput {
                    warped_hudless: None,
                    field: Some((field.texture.clone(), field.size)),
                });
            }
            return None;
        }

        let Some(slot_back) = ctx.reserve(fence[0], u64::MAX, &prediction.matrices) else {
            unsafe {
                list.ResourceBarrier(&[transition(back, READ, D3D12_RESOURCE_STATE_PRESENT)]);
            }
            return None;
        };
        let Some(slot_hud) = ctx.reserve(fence[0], u64::MAX, &prediction.matrices) else {
            ctx.slots[slot_back].fence = 0;
            unsafe {
                list.ResourceBarrier(&[transition(back, READ, D3D12_RESOURCE_STATE_PRESENT)]);
            }
            return None;
        };
        self.pending_slots = [Some(slot_back), Some(slot_hud)];
        let bare = &ctx.bare[current_idx];
        let prev_bare = &ctx.bare[1 - current_idx];
        let depth_fmt = crate::mvfg::read_format(ctx.depth_format);
        let mut flags = u32::from(depth_inverted) * INVERTED | ROTATE;
        if ctx.previous {
            flags |= HISTORY;
        }

        // Write bidirectional distortion field first so we bail cleanly if matrix is unsafe.
        if !field.record_matrices(list, prediction.matrices[0], prediction.matrices[1], false) {
            ctx.slots[slot_back].fence = 0;
            ctx.slots[slot_hud].fence = 0;
            self.pending_slots = [None, None];
            unsafe {
                list.ResourceBarrier(&[transition(back, READ, D3D12_RESOURCE_STATE_PRESENT)]);
            }
            report(false, &pose::Prediction::default());
            return None;
        }

        // SAFETY: `ctx.output` and `hudless_out` are our private UAV textures; `back` is in READ.
        unsafe {
            list.ResourceBarrier(&[
                transition(&ctx.output, OUTPUT_REST, UAV),
                transition(hudless_out, READ, UAV),
            ]);
        }
        // Pass 1A: warped backbuffer with crisp unwarped HUD composited on top.
        ctx.bind(
            host,
            list,
            slot_back,
            [
                Some((bare, ctx.format)),
                Some((bare, ctx.format)),
                Some((back, ctx.format)),
                Some((prev_bare, ctx.format)),
                Some((depth, depth_fmt)),
                Some((&ctx.alpha, DXGI_FORMAT_R32_FLOAT)),
                None,
                None,
            ],
            [Some((&ctx.output, ctx.output_format)), None, None, None, None],
        );
        ctx.dispatch(list, 1, ctx.constants(flags, motion.current.view), ctx.size);

        // Pass 1B: pure warped HUD-less frame for Streamline DLSS-G.
        ctx.bind(
            host,
            list,
            slot_hud,
            [
                Some((bare, ctx.format)),
                Some((bare, ctx.format)),
                Some((bare, ctx.format)),
                Some((prev_bare, ctx.format)),
                Some((depth, depth_fmt)),
                Some((&ctx.alpha, DXGI_FORMAT_R32_FLOAT)),
                None,
                None,
            ],
            [Some((hudless_out, swap_fmt)), None, None, None, None],
        );
        ctx.dispatch(list, 1, ctx.constants(flags | NO_HUD, motion.current.view), ctx.size);

        // SAFETY: copy warped composited image into `back`, restore all states cleanly.
        unsafe {
            list.ResourceBarrier(&[
                transition(&ctx.output, UAV, COPY_SOURCE),
                transition(back, READ, COPY_DEST),
                transition(hudless_out, UAV, READ),
            ]);
            list.CopyResource(back, &ctx.output);
            list.ResourceBarrier(&[
                transition(&ctx.output, COPY_SOURCE, OUTPUT_REST),
                transition(back, COPY_DEST, D3D12_RESOURCE_STATE_PRESENT),
            ]);
        }
        self.warped_once = true;
        report(false, &prediction);
        Some(StreamlineWarpOutput {
            warped_hudless: Some((hudless_out.clone(), READ.0 as u32)),
            field: Some((field.texture.clone(), field.size)),
        })
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn disabled_mode_is_opt_in_even_if_an_ngx_backend_is_installed() {
        assert_eq!(parse_mode(None, Some("ngx")), Mode::Off);
        assert_eq!(parse_mode(Some("off"), Some("ngx")), Mode::Off);
        assert_eq!(parse_mode(Some("on"), None), Mode::Native);
        assert_eq!(parse_mode(Some("native"), Some("ngx")), Mode::Ngx);
    }

    #[test]
    fn mode_aliases_match_case_insensitively() {
        for value in ["On", "TRUE", " Native "] {
            assert_eq!(parse_mode(Some(value), None), Mode::Native);
            assert_eq!(parse_mode(Some(value), Some(" NGX ")), Mode::Ngx);
        }
        assert_eq!(parse_mode(Some("NGX"), None), Mode::Ngx);
        for value in ["Off", "0"] {
            assert_eq!(parse_mode(Some(value), Some("NGX")), Mode::Off);
        }
    }

    #[test]
    fn hud_delta_preserves_identity_and_premultiplication() {
        let composite = |b, h, w, a| b + (1.0_f32 - a) * (w - h);
        let h = 0.25;
        let w = 0.75;
        let color = 0.5;
        for alpha in [0.0, 0.25, 0.5, 1.0] {
            let b = color * alpha + h * (1.0 - alpha);
            assert_eq!(composite(b, h, h, alpha).to_bits(), b.to_bits());
            assert_eq!(composite(b, h, w, alpha), color * alpha + w * (1.0 - alpha));
        }
    }

    #[test]
    #[ignore = "requires a D3D12 device and the SDK shader compiler"]
    fn d3d12_accepts_all_frame_warp_pipelines() {
        use windows::Win32::Graphics::Direct3D::D3D_FEATURE_LEVEL_11_0;
        let mut device: Option<ID3D12Device> = None;
        // SAFETY: default adapter and a live, typed device out-parameter.
        unsafe { D3D12CreateDevice(None, D3D_FEATURE_LEVEL_11_0, &mut device) }.unwrap();
        let pipelines = Pipelines::new(&device.unwrap()).unwrap();
        assert_eq!(pipelines.passes.len(), PASSES.len());
    }

    #[test]
    #[ignore = "requires a D3D12 device and the SDK shader compiler"]
    fn d3d12_splat_preserves_rounded_sky_depth_and_subpixel_motion() {
        use windows::Win32::Graphics::Direct3D::D3D_FEATURE_LEVEL_11_0;
        use windows::core::Interface;

        let shader = format!(
            r#"{HLSL}
RWByteAddressBuffer Results : register(u0, space1);
[numthreads(1, 1, 1)]
void TestSplat() {{
    uint offset = (Flags & INVERTED) != 0 ? 16 : 0;
    Results.Store4(offset, uint4(SplatKey(-1e-6), SplatKey(0), SplatKey(1.000001),
        uint(SubpixelSplat(float2(0.49, 0))) + 2 * uint(SubpixelSplat(float2(0.5, 0)))));
}}
"#
        );
        let code = crate::host::compile(&shader, s!("TestSplat"), s!("cs_5_1")).unwrap();
        // SAFETY: a private D3D12 device and queue with a bounded fence wait before readback.
        unsafe {
            let mut device: Option<ID3D12Device> = None;
            D3D12CreateDevice(None, D3D_FEATURE_LEVEL_11_0, &mut device).unwrap();
            let device = device.unwrap();
            let mut uav = crate::host::root_param_descriptor(D3D12_ROOT_PARAMETER_TYPE_UAV, 0);
            uav.Anonymous.Descriptor.RegisterSpace = 1;
            let parameters = [crate::host::root_param_constants(1, 8), uav];
            let desc = D3D12_ROOT_SIGNATURE_DESC {
                NumParameters: parameters.len() as u32,
                pParameters: parameters.as_ptr(),
                ..Default::default()
            };
            let mut blob = None;
            D3D12SerializeRootSignature(&desc, D3D_ROOT_SIGNATURE_VERSION_1, &mut blob, None)
                .unwrap();
            let blob = blob.unwrap();
            let bytes = std::slice::from_raw_parts(
                blob.GetBufferPointer().cast::<u8>(),
                blob.GetBufferSize(),
            );
            let root: ID3D12RootSignature = device.CreateRootSignature(0, bytes).unwrap();
            let pipeline: ID3D12PipelineState = device
                .CreateComputePipelineState(&D3D12_COMPUTE_PIPELINE_STATE_DESC {
                    pRootSignature: std::mem::transmute_copy(&root),
                    CS: D3D12_SHADER_BYTECODE {
                        pShaderBytecode: code.as_ptr().cast(),
                        BytecodeLength: code.len(),
                    },
                    ..Default::default()
                })
                .unwrap();
            let buffer = |heap, flags, state| {
                let heap = D3D12_HEAP_PROPERTIES {
                    Type: heap,
                    ..Default::default()
                };
                let desc = D3D12_RESOURCE_DESC {
                    Dimension: D3D12_RESOURCE_DIMENSION_BUFFER,
                    Width: 32,
                    Height: 1,
                    DepthOrArraySize: 1,
                    MipLevels: 1,
                    SampleDesc: DXGI_SAMPLE_DESC {
                        Count: 1,
                        Quality: 0,
                    },
                    Layout: D3D12_TEXTURE_LAYOUT_ROW_MAJOR,
                    Flags: flags,
                    ..Default::default()
                };
                let mut out: Option<ID3D12Resource> = None;
                device
                    .CreateCommittedResource(
                        &heap,
                        D3D12_HEAP_FLAG_NONE,
                        &desc,
                        state,
                        None,
                        &mut out,
                    )
                    .unwrap();
                out.unwrap()
            };
            let gpu = buffer(
                D3D12_HEAP_TYPE_DEFAULT,
                D3D12_RESOURCE_FLAG_ALLOW_UNORDERED_ACCESS,
                UAV,
            );
            let cpu = buffer(
                D3D12_HEAP_TYPE_READBACK,
                D3D12_RESOURCE_FLAG_NONE,
                COPY_DEST,
            );
            let queue: ID3D12CommandQueue = device
                .CreateCommandQueue(&D3D12_COMMAND_QUEUE_DESC::default())
                .unwrap();
            let allocator: ID3D12CommandAllocator = device
                .CreateCommandAllocator(D3D12_COMMAND_LIST_TYPE_DIRECT)
                .unwrap();
            let list: ID3D12GraphicsCommandList = device
                .CreateCommandList(0, D3D12_COMMAND_LIST_TYPE_DIRECT, &allocator, &pipeline)
                .unwrap();
            list.SetComputeRootSignature(&root);
            list.SetComputeRootUnorderedAccessView(1, gpu.GetGPUVirtualAddress());
            for flags in [0, INVERTED] {
                let constants = [0, 0, 0, 0, flags, 0, 0, 0];
                list.SetComputeRoot32BitConstants(0, 8, constants.as_ptr().cast(), 0);
                list.Dispatch(1, 1, 1);
            }
            list.ResourceBarrier(&[transition(&gpu, UAV, COPY_SOURCE)]);
            list.CopyBufferRegion(&cpu, 0, &gpu, 0, 32);
            list.Close().unwrap();
            queue.ExecuteCommandLists(&[Some(list.cast::<ID3D12CommandList>().unwrap())]);
            let fence: ID3D12Fence = device.CreateFence(0, D3D12_FENCE_FLAG_NONE).unwrap();
            queue.Signal(&fence, 1).unwrap();
            let start = std::time::Instant::now();
            while fence.GetCompletedValue() < 1 {
                assert!(
                    start.elapsed() < std::time::Duration::from_secs(5),
                    "splat shader did not finish"
                );
                std::thread::yield_now();
            }
            let mut mapped = std::ptr::null_mut();
            cpu.Map(
                0,
                Some(&D3D12_RANGE { Begin: 0, End: 32 }),
                Some(&mut mapped),
            )
            .unwrap();
            let result = mapped.cast::<[u32; 8]>().read();
            cpu.Unmap(0, Some(&D3D12_RANGE { Begin: 0, End: 0 }));
            let near = 1.0_f32.to_bits() + 1;
            assert_eq!(result, [near, near, 1, 1, 1, 1, near, 1]);
        }
    }

    #[test]
    #[cfg(windows)]
    fn d3dcompile_accepts_every_frame_warp_entry_point() {
        for entry in PASSES {
            assert!(
                crate::host::compile(HLSL, entry, s!("cs_5_1")).is_ok(),
                "{entry:?}"
            );
        }
    }
}
