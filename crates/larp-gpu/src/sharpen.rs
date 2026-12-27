//! Sharpening of the upscaled picture, one strength for whichever upscaler
//! answers the title's (the layer's settings, [`ask`]): FSR sharpens with
//! its own RCAS, given the strength in its dispatch (`crate::fsr`); DLSS
//! and XeSS have no sharpening of their own, so a compute pass of ours runs
//! on their output using **AMD FidelityFX RCAS** (default, ported from VODKA
//! v0.7.7 with HDR-safe perceptual Reinhard tonemapping + anti-ringing +
//! single-pixel denoise), **AMD FidelityFX CAS** (`LARP_SHARPEN_MODE=cas`),
//! **NVIDIA NIS** (`LARP_SHARPEN_MODE=nis`), or a bounded **Luma** unsharp
//! mask (`LARP_SHARPEN_MODE=luma`, experimental, in-house).
//! With the title's own upscaler nothing is sharpened.

use std::ffi::c_void;
use std::sync::atomic::{AtomicBool, AtomicU32, AtomicU64, Ordering::Relaxed};
use std::sync::{Mutex, OnceLock};

use windows::Win32::Graphics::Direct3D12::*;
use windows::Win32::Graphics::Dxgi::Common::*;
use windows::core::Interface;

use crate::barriers::{ACCESS_COPY_DEST, ACCESS_COPY_SOURCE, LAYOUT_COMMON, LAYOUT_UNORDERED_ACCESS};
use crate::host::HostList;

/// Which sharpening filter runs on DLSS/XeSS output (`LARP_SHARPEN_MODE`).
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
#[repr(u32)]
pub enum Mode {
    /// AMD FidelityFX RCAS: analytical anti-ringing lobe bounds + single-pixel
    /// noise damping (best default for DLSS + ray tracing).
    Rcas = 0,
    /// AMD FidelityFX CAS: 3x3 contrast-adaptive micro-contrast sharpening.
    Cas = 1,
    /// NVIDIA Image Scaling, sharpening only.
    Nis = 2,
    /// Bounded Luma unsharp mask with soft-gradient (sky/cloud) damping.
    Luma = 3,
}

impl Mode {
    fn from_u32(v: u32) -> Self {
        match v {
            1 => Self::Cas,
            2 => Self::Nis,
            3 => Self::Luma,
            _ => Self::Rcas,
        }
    }

    fn label(self) -> &'static str {
        match self {
            Self::Rcas => "AMD RCAS",
            Self::Cas => "AMD CAS",
            Self::Nis => "NVIDIA NIS",
            Self::Luma => "Luma (bounded)",
        }
    }

    fn index(self, hdr: bool) -> usize {
        (self as usize) * 2 + usize::from(hdr)
    }
}

/// The strength asked for, 0 (off) to 1, as an `f32`'s bits.
static ASKED: AtomicU32 = AtomicU32::new(0);

/// Live sharpening filter (`0` = RCAS, `1` = CAS, `2` = NIS, `3` = Luma), initialized from `LARP_SHARPEN_MODE`
/// and live-updatable via F10 (`ask_mode`).
static MODE: AtomicU32 = AtomicU32::new(Mode::Rcas as u32);
static MODE_SET: AtomicBool = AtomicBool::new(false);

/// Asks for a strength, 0 (off) to 1; taken at the next dispatch.
pub fn ask(strength: f64) {
    let s = if strength.is_finite() { strength.clamp(0.0, 1.0) as f32 } else { 0.0 };
    ASKED.store(s.to_bits(), Relaxed);
}

/// The strength asked for, 0 (off) to 1.
pub fn strength() -> f32 {
    f32::from_bits(ASKED.load(Relaxed))
}

/// Selects the sharpening filter used on DLSS/XeSS output (`0` = RCAS, `1` = CAS, `2` = NIS, `3` = Luma).
pub fn ask_mode(mode: u32) {
    MODE.store(Mode::from_u32(mode) as u32, Relaxed);
    MODE_SET.store(true, Relaxed);
}

/// The currently selected sharpening filter.
pub fn mode() -> Mode {
    if !MODE_SET.load(Relaxed) {
        static ENV_MODE: OnceLock<Mode> = OnceLock::new();
        return *ENV_MODE.get_or_init(|| {
            let m = match std::env::var("LARP_SHARPEN_MODE")
                .unwrap_or_default()
                .trim()
                .to_ascii_lowercase()
                .as_str()
            {
                "cas" | "1" => Mode::Cas,
                "nis" | "2" => Mode::Nis,
                "luma" | "3" => Mode::Luma,
                _ => Mode::Rcas,
            };
            MODE.store(m as u32, Relaxed);
            m
        });
    }
    Mode::from_u32(MODE.load(Relaxed))
}

const GROUP_DIM: u32 = 8;

/// Views in our heap, used as a ring: a pass writes two (our texture's
/// shader view, the output's unordered access view), which last until its
/// list has run.
const VIEWS: u32 = 64;

/// The first subresource, as a barrier's range.
const FIRST: [u32; 6] = [0; 6];

/// Why the pass was given up for the run.
static GIVEN_UP: [OnceLock<String>; 4] = [const { OnceLock::new() }; 4];
/// The frame of the last DLSS evaluation ([`record`]; 0: none yet) and
/// whether it was HDR.
static LAST_DLSS: AtomicU64 = AtomicU64::new(0);
static HDR: AtomicBool = AtomicBool::new(false);
/// Passes recorded since the last report; copies of the output made since
/// the start.
static PASSES: AtomicU64 = AtomicU64::new(0);
static MADE: AtomicU64 = AtomicU64::new(0);

fn give_up(mode: Mode, why: String) {
    if GIVEN_UP[mode as usize].set(why.clone()).is_ok() {
        tracing::warn!(filter = mode.label(), "sharpening: DLSS sharpening given up for the run; DLSS's picture is not sharpened: {why}");
    }
}

#[repr(C)]
#[derive(Clone, Copy)]
struct Params {
    width: u32,
    height: u32,
    strength: f32,
    _pad: u32,
}

const CONSTANTS: u32 = (size_of::<Params>() / 4) as u32;
const _: () = assert!(CONSTANTS == 4);

// NVIDIA Image Scaling SDK 1.0.3 (MIT, nis/LICENSE.txt), sharpen only.
// Each 32x32 tile is shared by four wave32 or two wave64 groups of lanes.
const NIS_BLOCK: u32 = 32;
const NIS_THREADS: u32 = 128;
const NIS_MAIN: &str = include_str!("nis/NIS_Main.hlsl");
const NIS_SCALER: &str = include_str!("nis/NIS_Scaler.h");

/// `NISConfig` (`NIS_Config.h`), the shader's constants in their order
/// (read by the shader alone, from the bytes).
#[repr(C)]
#[derive(Clone, Copy)]
#[allow(dead_code)]
struct NisConfig {
    detect_ratio: f32,
    detect_thres: f32,
    min_contrast_ratio: f32,
    ratio_norm: f32,
    contrast_boost: f32,
    eps: f32,
    sharp_start_y: f32,
    sharp_scale_y: f32,
    sharp_strength_min: f32,
    sharp_strength_scale: f32,
    sharp_limit_min: f32,
    sharp_limit_scale: f32,
    scale: [f32; 2],
    dst_norm: [f32; 2],
    src_norm: [f32; 2],
    input_viewport: [u32; 4],
    output_viewport: [u32; 4],
    reserved: [f32; 2],
}

/// The constants' 32-bit values.
const NIS_CONSTANTS: u32 = (size_of::<NisConfig>() / 4) as u32;
const _: () = assert!(NIS_CONSTANTS == 28);

/// `NVSharpenUpdateConfig` (`NIS_Config.h`) for the whole of a `width` x
/// `height` texture, sharpness `sharpness`, linear HDR (`hdr`) or SDR.
fn nis_config(sharpness: f32, width: u32, height: u32, hdr: bool) -> NisConfig {
    let slider = sharpness.clamp(0.0, 1.0) - 0.5;
    // Different scales below and above the middle: 0 sharpens nothing, 1
    // not too much.
    let (max_scale, min_scale, limit_scale) = if slider >= 0.0 { (1.25, 1.25, 1.25) } else { (1.75, 1.0, 1.0) };
    let (detect_thres, min_contrast, max_contrast, start_y, end_y) =
        if hdr { (32.0 / 1024.0, 1.5, 5.0, 0.3, 0.5) } else { (64.0 / 1024.0, 2.0, 10.0, 0.45, 0.9) };
    let (strength_min, strength_max, limit_min, limit_max) = if hdr {
        (
            (0.4 + slider * min_scale * 1.1f32).max(0.0),
            2.2 + slider * max_scale * 1.8,
            (0.10 + slider * limit_scale * 0.28f32).max(0.06),
            0.6 + slider * limit_scale * 0.6,
        )
    } else {
        (
            (0.4 + slider * min_scale * 1.2f32).max(0.0),
            1.6 + slider * max_scale * 1.8,
            (0.14 + slider * limit_scale * 0.32f32).max(0.1),
            0.5 + slider * limit_scale * 0.6,
        )
    };
    let norm = [1.0 / width as f32, 1.0 / height as f32];
    NisConfig {
        detect_ratio: 2.0 * 1127.0 / 1024.0,
        detect_thres,
        min_contrast_ratio: min_contrast,
        ratio_norm: 1.0 / (max_contrast - min_contrast),
        contrast_boost: 1.0,
        eps: 1.0 / 255.0,
        sharp_start_y: start_y,
        sharp_scale_y: 1.0 / (end_y - start_y),
        sharp_strength_min: strength_min,
        sharp_strength_scale: strength_max - strength_min,
        sharp_limit_min: limit_min,
        sharp_limit_scale: limit_max - limit_min,
        scale: [1.0, 1.0],
        dst_norm: norm,
        src_norm: norm,
        input_viewport: [0, 0, width, height],
        output_viewport: [0, 0, width, height],
        reserved: [0.0; 2],
    }
}

/// The shader's source: NIS's options ahead of its main file, its header
/// in the place the main file includes it.
fn nis_source(hdr: bool) -> String {
    let options = format!(
        "#define NIS_SCALER 0\n#define NIS_VIEWPORT_SUPPORT 1\n#define NIS_HDR_MODE {}\n#define NIS_CLAMP_OUTPUT {}\n\
         #define NIS_BLOCK_WIDTH {NIS_BLOCK}\n#define NIS_BLOCK_HEIGHT {NIS_BLOCK}\n#define NIS_THREAD_GROUP_SIZE {NIS_THREADS}\n",
        u8::from(hdr),
        u8::from(!hdr)
    );
    options + &NIS_MAIN.replacen("#include \"NIS_Scaler.h\"", NIS_SCALER, 1)
}

const SHADER_BODY: &str = r#"
cbuffer Params : register(b0) {
    uint g_width;
    uint g_height;
    float g_strength;
    uint g_pad;
};

Texture2D<float4> g_src : register(t0);
RWTexture2D<float4> g_dst : register(u0);

float3 sanitize(float3 c) {
    return float3(
        (c.r > 0.0) ? min(c.r, 65000.0) : 0.0,
        (c.g > 0.0) ? min(c.g, 65000.0) : 0.0,
        (c.b > 0.0) ? min(c.b, 65000.0) : 0.0
    );
}

float max3(float3 v) {
    return max(v.r, max(v.g, v.b));
}

float4 load_clamped(int2 p) {
    int2 max_coord = max(int2((int)g_width - 1, (int)g_height - 1), int2(0, 0));
    int2 q = clamp(p, int2(0, 0), max_coord);
    return g_src.Load(int3(q, 0));
}

#if SHARPEN_HDR
// Hue-preserving perceptual Reinhard: maps linear [0, +inf) -> [0, 1)
// with ~gamma-2 perceptual spacing in shadows/midtones and smooth roll-off
// on bright specular highlights.
float4 to_work_hdr_and_max(float3 raw_rgb) {
    float3 c = sanitize(raw_rgb);
    float m = max3(c);
    float tm = sqrt(m / (1.0 + m));
    float3 w = (m > 1e-6) ? c * (tm / m) : float3(0.0, 0.0, 0.0);
    return float4(w, m);
}
#endif

float3 to_work(float3 c) {
#if SHARPEN_HDR
    return to_work_hdr_and_max(c).rgb;
#else
    return saturate(sanitize(c));
#endif
}

float3 from_work(float3 t, float max_linear) {
#if SHARPEN_HDR
    t = max(t, 0.0);
    float tm = max(t.r, max(t.g, t.b));
    if (tm <= 1e-6) {
        return float3(0.0, 0.0, 0.0);
    }
    float u = min(tm, 0.9999);
    float u2 = u * u;
    float m = u2 / max(1.0 - u2, 1e-4);
    // Bound linear peak relative to local neighborhood so highlights never
    // spike near the Reinhard asymptote into bloom blowups or fireflies.
    m = min(m, max_linear * 1.25 + 0.25);
    return t * (m / tm);
#else
    return saturate(t);
#endif
}

float fast_luma(float3 c) {
    return 0.25 * c.r + 0.5 * c.g + 0.25 * c.b;
}

#if !SHARPEN_CAS
float3 rcas_filter(float3 b, float3 d, float3 e, float3 f, float3 h, float s) {
    // AMD FidelityFX RCAS (Robust Contrast Adaptive Sharpening) with single-
    // pixel denoise damping and analytical anti-ringing lobe bounds.
    float bL = fast_luma(b);
    float dL = fast_luma(d);
    float eL = fast_luma(e);
    float fL = fast_luma(f);
    float hL = fast_luma(h);

    float nz = 0.25 * (bL + dL + fL + hL) - eL;
    float maxL = max(max(max(bL, dL), max(fL, hL)), eL);
    float minL = min(min(min(bL, dL), min(fL, hL)), eL);
    nz = saturate(abs(nz) * rcp(max(maxL - minL, 1e-5)));
    nz = -0.5 * nz + 1.0;

    float3 mn4 = min(min(b, d), min(f, h));
    float3 mx4 = max(max(b, d), max(f, h));

    float3 hitMin = min(mn4, e) * rcp(max(4.0 * mx4, 1e-5));
    float3 hitMax = (1.0 - max(mx4, e)) * rcp(min(4.0 * mn4 - 4.0, -1e-5));
    float3 lobeRGB = max(-hitMin, hitMax);

    // Damp sharpening on ultra-flat gradients (sky/cloud banding) while keeping
    // full s=1.0 crispness on real textures, edges, and fine geometry.
    float flat_damp = smoothstep(0.008, 0.045, maxL - minL);
    // RCAS limit: 0.25 - 1/16 = 0.1875.
    float lobe = max(-0.1875, min(max3(lobeRGB), 0.0)) * s * nz * flat_damp;
    return (lobe * (b + d + f + h) + e) * rcp(4.0 * lobe + 1.0);
}
#endif

[numthreads(8, 8, 1)]
void main(uint3 tid : SV_DispatchThreadID) {
    if (tid.x >= g_width || tid.y >= g_height) {
        return;
    }
    int2 pos = int2(tid.xy);
    float4 center = load_clamped(pos);
    float3 b_lin = sanitize(load_clamped(pos + int2( 0, -1)).rgb);
    float3 d_lin = sanitize(load_clamped(pos + int2(-1,  0)).rgb);
    float3 e_lin = sanitize(center.rgb);
    float3 f_lin = sanitize(load_clamped(pos + int2( 1,  0)).rgb);
    float3 h_lin = sanitize(load_clamped(pos + int2( 0,  1)).rgb);

    float3 b = to_work(b_lin);
    float3 d = to_work(d_lin);
    float3 e = to_work(e_lin);
    float3 f = to_work(f_lin);
    float3 h = to_work(h_lin);

    float max_lin = max(max(max(max3(b_lin), max3(d_lin)), max(max3(f_lin), max3(h_lin))), max3(e_lin));
    float s = saturate(g_strength);

#if SHARPEN_CAS || SHARPEN_LUMA
    float3 a_lin = sanitize(load_clamped(pos + int2(-1, -1)).rgb);
    float3 c_lin = sanitize(load_clamped(pos + int2( 1, -1)).rgb);
    float3 g_lin = sanitize(load_clamped(pos + int2(-1,  1)).rgb);
    float3 i_lin = sanitize(load_clamped(pos + int2( 1,  1)).rgb);
    float3 a = to_work(a_lin);
    float3 c = to_work(c_lin);
    float3 g = to_work(g_lin);
    float3 i = to_work(i_lin);
    max_lin = max(max_lin, max(max(max3(a_lin), max3(c_lin)), max(max3(g_lin), max3(i_lin))));
#endif

#if SHARPEN_CAS
    // AMD FidelityFX CAS (Contrast Adaptive Sharpening) with 3x3 soft min/max.
    float3 mnRGB = min(min(min(d, e), min(f, b)), h);
    float3 mnRGB2 = min(mnRGB, min(min(a, c), min(g, i)));
    mnRGB += mnRGB2;

    float3 mxRGB = max(max(max(d, e), max(f, b)), h);
    float3 mxRGB2 = max(mxRGB, max(max(a, c), max(g, i)));
    mxRGB += mxRGB2;

    float3 rcpMRGB = rcp(max(mxRGB, 1e-5));
    float3 ampRGB = sqrt(saturate(min(mnRGB, 2.0 - mxRGB) * rcpMRGB));

    float3 wRGB = ampRGB * (-0.2 * s);
    float3 rcpWeightRGB = rcp(1.0 + 4.0 * wRGB);
    float3 outRGB = (b * wRGB + d * wRGB + f * wRGB + h * wRGB + e) * rcpWeightRGB;
#elif SHARPEN_LUMA
    // Bounded unsharp mask in luma (LumaSharpen-style). It clamps the
    // correction itself to a small halo budget instead of clamping the
    // result to the current 3x3 min/max: the latter cancels the entire
    // correction at local extrema, i.e. on thin lines and clean step edges.
    float aL = fast_luma(a);
    float bL = fast_luma(b);
    float cL = fast_luma(c);
    float dL = fast_luma(d);
    float eL = fast_luma(e);
    float fL = fast_luma(f);
    float gL = fast_luma(g);
    float hL = fast_luma(h);
    float iL = fast_luma(i);

    float blurL = (aL + cL + gL + iL + 2.0 * (bL + dL + fL + hL) + 4.0 * eL) * (1.0 / 16.0);
    float mnL = min(min(min(aL, cL), min(gL, iL)), min(min(min(bL, dL), min(fL, hL)), eL));
    float mxL = max(max(max(aL, cL), max(gL, iL)), max(max(max(bL, dL), max(fL, hL)), eL));

    // Keep soft-gradient damping so flat noise/sky stays clean, but bound
    // the high-pass correction (not the final pixel). The budget is relative
    // to the centre's perceptual luminance: in the HDR work space a fixed
    // delta is much larger in linear light at highlights and near blacks,
    // which blew up bright haze/light-shaft tiles (fixed-0.08 first try).
    // 7 % of the centre at strength 1 is comparable to LumaSharpen's default
    // clamp in SDR, while scaling down naturally in dark haze and highlights.
    float detail = smoothstep(0.015, 0.08, mxL - mnL);
    // Guard positive overshoot against the Reinhard asymptote near 1.0 in HDR
    // work space so bright road markings/highlights never blow out or oversaturate.
    float headroom = saturate(1.0 - max3(e));
    float pos_lim = 0.055 * s * eL * lerp(0.15, 1.0, headroom);
    float neg_lim = -0.055 * s * eL;
    float delta = clamp((eL - blurL) * (2.2 * s * detail), neg_lim, pos_lim);
    float newL = max(eL + delta, 0.0);
    float3 outRGB = (eL > 1e-5) ? e * (newL / eL) : e;
#else
    float3 outRGB = rcas_filter(b, d, e, f, h, s);
#endif

    g_dst[pos] = float4(from_work(outRGB, max_lin), center.a);
}
"#;

fn source(mode: Mode, hdr: bool) -> String {
    if mode == Mode::Nis {
        return nis_source(hdr);
    }
    format!(
        "#define SHARPEN_HDR {}\n#define SHARPEN_CAS {}\n#define SHARPEN_LUMA {}\n{SHADER_BODY}",
        u8::from(hdr),
        u8::from(mode == Mode::Cas),
        u8::from(mode == Mode::Luma),
    )
}

/// What the pass records with: the heap of its views, the root signature,
/// pipelines for `(RCAS|CAS|NIS) x (SDR|HDR)`, and our scratch texture.
struct Pass {
    views: ID3D12DescriptorHeap,
    cpu: usize,
    gpu: u64,
    step: u32,
    next: AtomicU32,
    root: ID3D12RootSignature,
    nis_root: OnceLock<windows::core::Result<ID3D12RootSignature>>,
    pipelines: [OnceLock<Option<ID3D12PipelineState>>; 8],
    copy: Mutex<Option<ID3D12Resource>>,
}

// SAFETY: D3D12 objects are free-threaded.
unsafe impl Send for Pass {}
// SAFETY: as above.
unsafe impl Sync for Pass {}

fn pass(device: &ID3D12Device) -> Option<&'static Pass> {
    static PASS: OnceLock<Option<Pass>> = OnceLock::new();
    PASS.get_or_init(|| {
        Pass::new(device)
            .map_err(|e| {
                for mode in [Mode::Rcas, Mode::Cas, Mode::Nis, Mode::Luma] {
                    give_up(mode, format!("its heap or root signature ({e})"));
                }
            })
            .ok()
    })
    .as_ref()
}

impl Pass {
    fn signature(nis: bool) -> windows::core::Result<Vec<u8>> {
        let range = |kind, at| D3D12_DESCRIPTOR_RANGE {
            RangeType: kind,
            NumDescriptors: 1,
            BaseShaderRegister: 0,
            RegisterSpace: 0,
            OffsetInDescriptorsFromTableStart: at,
        };
        // t0, then u0.
        let ranges = [range(D3D12_DESCRIPTOR_RANGE_TYPE_SRV, 0), range(D3D12_DESCRIPTOR_RANGE_TYPE_UAV, 1)];
        let params = [
            crate::host::root_param_constants(0, if nis { NIS_CONSTANTS } else { CONSTANTS }),
            D3D12_ROOT_PARAMETER {
                ParameterType: D3D12_ROOT_PARAMETER_TYPE_DESCRIPTOR_TABLE,
                Anonymous: D3D12_ROOT_PARAMETER_0 {
                    DescriptorTable: D3D12_ROOT_DESCRIPTOR_TABLE {
                        NumDescriptorRanges: ranges.len() as u32,
                        pDescriptorRanges: ranges.as_ptr(),
                    },
                },
                ShaderVisibility: D3D12_SHADER_VISIBILITY_ALL,
            },
        ];
        // s0: NIS's `samplerLinearClamp`.
        let sampler = D3D12_STATIC_SAMPLER_DESC {
            Filter: D3D12_FILTER_MIN_MAG_MIP_LINEAR,
            AddressU: D3D12_TEXTURE_ADDRESS_MODE_CLAMP,
            AddressV: D3D12_TEXTURE_ADDRESS_MODE_CLAMP,
            AddressW: D3D12_TEXTURE_ADDRESS_MODE_CLAMP,
            ComparisonFunc: D3D12_COMPARISON_FUNC_NEVER,
            MaxLOD: f32::MAX,
            ShaderRegister: 0,
            RegisterSpace: 0,
            ShaderVisibility: D3D12_SHADER_VISIBILITY_ALL,
            ..Default::default()
        };
        let desc = D3D12_ROOT_SIGNATURE_DESC {
            NumParameters: params.len() as u32,
            pParameters: params.as_ptr(),
            NumStaticSamplers: u32::from(nis),
            pStaticSamplers: if nis { &sampler } else { std::ptr::null() },
            Flags: D3D12_ROOT_SIGNATURE_FLAG_NONE,
        };
        // SAFETY: the description points at the live parameters and ranges;
        // sampler and blob remain alive until their bytes are copied.
        unsafe {
            let mut blob: Option<windows::Win32::Graphics::Direct3D::ID3DBlob> = None;
            D3D12SerializeRootSignature(&desc, D3D_ROOT_SIGNATURE_VERSION_1, &mut blob, None)?;
            let blob = blob.ok_or_else(windows::core::Error::empty)?;
            let bytes = std::slice::from_raw_parts(blob.GetBufferPointer().cast::<u8>(), blob.GetBufferSize());
            Ok(bytes.to_vec())
        }
    }

    fn new(device: &ID3D12Device) -> windows::core::Result<Pass> {
        let kind = D3D12_DESCRIPTOR_HEAP_TYPE_CBV_SRV_UAV;
        let bytes = Self::signature(false)?;
        // SAFETY: serialized signature bytes are live; plain heap creation.
        unsafe {
            let root: ID3D12RootSignature = device.CreateRootSignature(0, &bytes)?;
            let views: ID3D12DescriptorHeap = device.CreateDescriptorHeap(&D3D12_DESCRIPTOR_HEAP_DESC {
                Type: kind,
                NumDescriptors: VIEWS,
                Flags: D3D12_DESCRIPTOR_HEAP_FLAG_SHADER_VISIBLE,
                NodeMask: 0,
            })?;
            Ok(Pass {
                cpu: views.GetCPUDescriptorHandleForHeapStart().ptr,
                gpu: views.GetGPUDescriptorHandleForHeapStart().ptr,
                step: device.GetDescriptorHandleIncrementSize(kind),
                views,
                next: AtomicU32::new(0),
                root,
                nis_root: OnceLock::new(),
                pipelines: [const { OnceLock::new() }; 8],
                copy: Mutex::new(None),
            })
        }
    }

    fn pipeline(&self, device: &ID3D12Device, mode: Mode, hdr: bool) -> Option<&ID3D12PipelineState> {
        self.pipelines[mode.index(hdr)]
            .get_or_init(|| {
                let made = self.make(device, mode, hdr);
                made.map_err(|e| give_up(mode, format!("its pipeline, {} HDR {hdr} ({e})", mode.label()))).ok()
            })
            .as_ref()
    }

    fn make(&self, device: &ID3D12Device, mode: Mode, hdr: bool) -> windows::core::Result<ID3D12PipelineState> {
        use windows::core::s;
        let code = crate::host::compile(&source(mode, hdr), s!("main"), s!("cs_5_1"))?;
        let root = if mode == Mode::Nis {
            self.nis_root
                .get_or_init(|| {
                    let bytes = Self::signature(true)?;
                    // SAFETY: the serialized NIS signature is live through creation.
                    unsafe { device.CreateRootSignature(0, &bytes) }
                })
                .as_ref()
                .map_err(Clone::clone)?
        } else {
            &self.root
        };
        // SAFETY: the description points at the live code and root signature.
        unsafe {
            device.CreateComputePipelineState(&D3D12_COMPUTE_PIPELINE_STATE_DESC {
                pRootSignature: std::mem::transmute_copy(root),
                CS: D3D12_SHADER_BYTECODE { pShaderBytecode: code.as_ptr().cast(), BytecodeLength: code.len() },
                ..Default::default()
            })
        }
    }

    /// Our texture for an output of `desc`: the one there is if it has the
    /// output's size and format, else a new one in the common layout.
    fn copy(&self, device: &ID3D12Device, desc: &D3D12_RESOURCE_DESC, mode: Mode, hdr: bool) -> Option<ID3D12Resource> {
        let mut copy = self.copy.lock().unwrap_or_else(|e| e.into_inner());
        if let Some(c) = copy.as_ref() {
            // SAFETY: a live resource.
            let d = unsafe { c.GetDesc() };
            if (d.Width, d.Height, d.Format) == (desc.Width, desc.Height, desc.Format) {
                return Some(c.clone());
            }
        }
        if desc.Dimension != D3D12_RESOURCE_DIMENSION_TEXTURE2D || desc.DepthOrArraySize != 1 || desc.SampleDesc.Count != 1 {
            give_up(mode, format!("the output is no plain 2D texture ({desc:?})"));
            return None;
        }
        if !usable(device, desc.Format) {
            give_up(mode, format!("the output's format {} cannot be sampled and stored by shaders on this host", desc.Format.0));
            return None;
        }
        let made_desc = D3D12_RESOURCE_DESC {
            MipLevels: 1,
            Alignment: 0,
            Layout: D3D12_TEXTURE_LAYOUT_UNKNOWN,
            Flags: D3D12_RESOURCE_FLAG_NONE,
            ..*desc
        };
        let heap = D3D12_HEAP_PROPERTIES { Type: D3D12_HEAP_TYPE_DEFAULT, ..Default::default() };
        let mut made: Option<ID3D12Resource> = None;
        // SAFETY: plain creation of a texture; the common state is the common layout.
        let result = unsafe {
            device.CreateCommittedResource(
                &heap,
                D3D12_HEAP_FLAG_NONE,
                &made_desc,
                D3D12_RESOURCE_STATE_COMMON,
                None,
                &mut made,
            )
        };
        let made = match (result, made) {
            (Ok(()), Some(t)) => t,
            (result, _) => {
                give_up(mode, format!("a copy of the output ({}x{}, format {}: {result:?})", desc.Width, desc.Height, desc.Format.0));
                return None;
            }
        };
        crate::hostmem::committed(crate::hostmem::Pool::Sharpen, &heap, &made);
        crate::residency::set_resource(device, &made, crate::residency::Priority::Critical);
        MADE.fetch_add(1, Relaxed);
        tracing::info!(
            filter = mode.label(),
            size = format_args!("{}x{}", desc.Width, desc.Height),
            format = desc.Format.0,
            mode = if hdr { "linear HDR (Reinhard)" } else { "SDR" },
            strength = strength(),
            "sharpening: HDR-safe FidelityFX RCAS/CAS on DLSS's picture"
        );
        *copy = Some(made.clone());
        Some(made)
    }
}

/// Whether shaders on the host can sample `format` and store to it through
/// a typed unordered access view.
fn usable(device: &ID3D12Device, format: DXGI_FORMAT) -> bool {
    let mut support = D3D12_FEATURE_DATA_FORMAT_SUPPORT { Format: format, ..Default::default() };
    // SAFETY: a plain query into a struct of its size.
    let asked = unsafe {
        device.CheckFeatureSupport(D3D12_FEATURE_FORMAT_SUPPORT, (&raw mut support).cast(), size_of_val(&support) as u32)
    };
    asked.is_ok()
        && support.Support1.0 & D3D12_FORMAT_SUPPORT1_SHADER_SAMPLE.0 != 0
        && support.Support1.0 & D3D12_FORMAT_SUPPORT1_TYPED_UNORDERED_ACCESS_VIEW.0 != 0
        && support.Support2.0 & D3D12_FORMAT_SUPPORT2_UAV_TYPED_STORE.0 != 0
}

/// A DLSS/XeSS evaluation was recorded into `list`, writing `output` in linear HDR
/// (`hdr`, the context's FFX_HDR) or not: where a strength is asked, runs our
/// HDR-safe FidelityFX RCAS (or CAS) compute pass on `output`.
pub(crate) fn record(list: &HostList, state: &mut crate::draw::State, output: *mut c_void, hdr: bool) {
    LAST_DLSS.store(crate::frame::current().max(1), Relaxed);
    HDR.store(hdr, Relaxed);
    let strength = strength();
    let mode = mode();
    if strength <= 0.0 || GIVEN_UP[mode as usize].get().is_some() {
        return;
    }
    // SAFETY: the host texture of the title's output, alive while the
    // title's resource is, through this call.
    let Some(output) = (unsafe { ID3D12Resource::from_raw_borrowed(&output) }) else { return };
    let Some(host) = crate::host::host() else { return };
    let Some(pass) = pass(&host.device) else { return };
    let Some(pipeline) = pass.pipeline(&host.device, mode, hdr) else { return };
    // SAFETY: a live resource.
    let desc = unsafe { output.GetDesc() };
    let Some(copy) = pass.copy(&host.device, &desc, mode, hdr) else { return };
    let (width, height) = (desc.Width as u32, desc.Height);
    let params = Params { width, height, strength, _pad: 0 };
    let config;
    let nis = if mode == Mode::Nis {
        let Some(Ok(root)) = pass.nis_root.get() else {
            give_up(mode, "NIS root signature unavailable at dispatch".to_owned());
            return;
        };
        config = nis_config(strength, width, height, hdr);
        Some((root, &config))
    } else {
        None
    };
    let slot = pass.next.fetch_add(1, Relaxed) % (VIEWS / 2) * 2;
    let cpu = |at: u32| D3D12_CPU_DESCRIPTOR_HANDLE { ptr: pass.cpu + ((slot + at) * pass.step) as usize };
    let read = D3D12_SHADER_RESOURCE_VIEW_DESC {
        Format: desc.Format,
        ViewDimension: D3D12_SRV_DIMENSION_TEXTURE2D,
        Shader4ComponentMapping: D3D12_DEFAULT_SHADER_4_COMPONENT_MAPPING,
        Anonymous: D3D12_SHADER_RESOURCE_VIEW_DESC_0 {
            Texture2D: D3D12_TEX2D_SRV { MostDetailedMip: 0, MipLevels: 1, ..Default::default() },
        },
    };
    let write = D3D12_UNORDERED_ACCESS_VIEW_DESC {
        Format: desc.Format,
        ViewDimension: D3D12_UAV_DIMENSION_TEXTURE2D,
        Anonymous: D3D12_UNORDERED_ACCESS_VIEW_DESC_0 { Texture2D: D3D12_TEX2D_UAV { MipSlice: 0, PlaneSlice: 0 } },
    };
    let location = |texture: &ID3D12Resource| D3D12_TEXTURE_COPY_LOCATION {
        // SAFETY: a borrowed pointer the location never releases.
        pResource: unsafe { std::mem::transmute_copy(texture) },
        Type: D3D12_TEXTURE_COPY_TYPE_SUBRESOURCE_INDEX,
        Anonymous: D3D12_TEXTURE_COPY_LOCATION_0 { SubresourceIndex: 0 },
    };
    let [output_there, output_back] = crate::barriers::around(output, FIRST, LAYOUT_UNORDERED_ACCESS, ACCESS_COPY_SOURCE);
    let [copy_there, copy_back] = crate::barriers::around(&copy, FIRST, LAYOUT_COMMON, ACCESS_COPY_DEST);
    let zone_name = match mode {
        Mode::Rcas => "layer: AMD RCAS sharpening of DLSS's picture",
        Mode::Cas => "layer: AMD CAS sharpening of DLSS's picture",
        Mode::Nis => "layer: NVIDIA NIS sharpening of DLSS's picture",
        Mode::Luma => "layer: Luma bounded sharpening of DLSS's picture",
    };
    crate::cardzones::own(list, zone_name);
    #[cfg(feature = "diagnostics")]
    list.note_op(|| format!("{} sharpening (ours): DLSS's output sharpened", mode.label()));
    let l = &list.list;
    // SAFETY: an open list; slots of our heap; the output, live, and our
    // texture, which the list keeps; our heap, root signature and pipeline,
    // live as long as the process; constants of the root signature's count.
    list.foreign(|| unsafe {
        host.device.CreateShaderResourceView(&copy, Some(&read), cpu(0));
        crate::shows::wrote(cpu(0), Some(&copy), "as sharpener's view of the upscaled picture");
        host.device.CreateUnorderedAccessView(output, None::<&ID3D12Resource>, Some(&write), cpu(1));
        crate::shows::wrote(cpu(1), Some(output), "as sharpener's output view");
        crate::barriers::record_textures(l, &[output_there, copy_there]);
        l.CopyTextureRegion(&location(&copy), 0, 0, 0, &location(output), None);
        crate::barriers::record_textures(l, &[output_back, copy_back]);
        l.SetDescriptorHeaps(&[Some(pass.views.clone())]);
        let (root, constants, data, block) = if let Some((root, config)) = nis {
            (root, NIS_CONSTANTS, std::ptr::from_ref(config).cast(), NIS_BLOCK)
        } else {
            (&pass.root, CONSTANTS, (&raw const params).cast(), GROUP_DIM)
        };
        l.SetComputeRootSignature(root);
        l.SetPipelineState(pipeline);
        l.SetComputeRoot32BitConstants(0, constants, data, 0);
        l.SetComputeRootDescriptorTable(1, D3D12_GPU_DESCRIPTOR_HANDLE { ptr: pass.gpu + u64::from(slot * pass.step) });
        l.Dispatch(width.div_ceil(block), height.div_ceil(block), 1);
    });
    list.keep(&copy);
    state.after_foreign(list);
    PASSES.fetch_add(1, Relaxed);
}

/// For the settings menu: which sharpener runs, or why none.
pub fn status() -> String {
    if strength() <= 0.0 {
        return larp_core::i18n::text("status.sharpen_off").to_owned();
    }
    if let Some(why) = GIVEN_UP[mode() as usize].get() {
        return larp_core::i18n::format("status.sharpen_nis_failed", &[why]);
    }
    match crate::dlss::upscaler() {
        crate::dlss::DLSS if LAST_DLSS.load(Relaxed) != 0 => {
            let range = if HDR.load(Relaxed) { "linear HDR" } else { "SDR" };
            format!("{} ({range})", mode().label())
        }
        crate::dlss::DLSS => mode().label().to_owned(),
        crate::dlss::FSR => larp_core::i18n::text("status.sharpen_fsr").to_owned(),
        _ => larp_core::i18n::text("status.sharpen_title_unsupported").to_owned(),
    }
}

/// The report's line (diagnostics builds), once DLSS has evaluated.
#[cfg(feature = "diagnostics")]
pub(crate) fn report(frames: f64) {
    if LAST_DLSS.load(Relaxed) == 0 {
        return;
    }
    tracing::debug!(
        "  sharpening ({} on DLSS's picture) per frame: {:.2} passes; strength {:.2}; since the start {} copies of the \
         output made{}",
        mode().label(),
        PASSES.swap(0, Relaxed) as f64 / frames,
        strength(),
        MADE.load(Relaxed),
        GIVEN_UP[mode() as usize].get().map_or(String::new(), |why| format!("; given up: {why}")),
    );
}

#[cfg(test)]
mod tests {
    use windows::core::s;

    use super::{Mode, source};

    #[test]
    fn rcas_cas_and_nis_variants_compile_in_sdr_and_linear_hdr_modes() {
        for (name, mode, hdr) in [
            ("RCAS SDR", Mode::Rcas, false),
            ("RCAS linear HDR", Mode::Rcas, true),
            ("CAS SDR", Mode::Cas, false),
            ("CAS linear HDR", Mode::Cas, true),
            ("NIS SDR", Mode::Nis, false),
            ("NIS linear HDR", Mode::Nis, true),
            ("Luma SDR", Mode::Luma, false),
            ("Luma linear HDR", Mode::Luma, true),
        ] {
            let src = source(mode, hdr);
            let bytecode = crate::host::compile(&src, s!("main"), s!("cs_5_1"))
                .unwrap_or_else(|e| panic!("{name} failed to compile: {e}"));
            assert!(!bytecode.is_empty(), "{name} produced empty DXBC");
        }
    }

    #[test]
    fn luma_bounds_its_correction_instead_of_clamping_peaks_away() {
        let src = source(Mode::Luma, false);
        assert!(src.contains("float pos_lim = 0.055 * s * eL * lerp(0.15, 1.0, headroom);"));
        assert!(src.contains("float neg_lim = -0.055 * s * eL;"));
        assert!(src.contains("clamp((eL - blurL) * (2.2 * s * detail), neg_lim, pos_lim)"));
        assert!(!src.contains("clamp(eL + (eL - blurL)"), "the old 3x3 clamp zeroed every local extremum");
    }
}
