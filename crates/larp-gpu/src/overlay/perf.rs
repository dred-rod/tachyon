//! The performance panel, in a corner of the output: the title's frame rate and frame time over
//! the last second (with the rate frame generation presents at, while it runs, in brackets after
//! the title's) and a graph of the last frames' times, the same pair for the slowest hundredth and
//! thousandth of the last minute's frames and for its longest frame, how busy the card is and what
//! a frame copies, the process's and the card's memory (the card's as use / the limit of the kept
//! textures / budget), what of the card's memory each of the layer's pools holds
//! (`crate::hostmem`), and the host pipelines made and being made. F9 (`larp_hle`'s gameinput)
//! goes through its sizes: small (painted by [`super::painted`]), medium and full (styled Lumen
//! panels) and off. Shown from the start with `LARP_PERF_OVERLAY` (`mini`, or `1` or `medium`).
//! The settings menu, in the middle, shows beside it.
//!
//! Hidden, a present reads one atomic here. Shown, each of the title's frames at the host's
//! present notes its time ([`frame`]), and the panel is made anew from counts kept elsewhere:
//! atomics, the frame line's per-second figures ([`second`]) and the system's memory queries;
//! no lock of the submission path is taken.

use std::sync::atomic::{AtomicU32, AtomicU64, Ordering};

/// The panel's size: off, mini, medium or full.
#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub enum Size {
    Off = 0,
    Small = 1,
    Medium = 2,
    Full = 3,
}

impl Size {
    pub fn from_setting(value: &str) -> Self {
        match value.trim().to_ascii_lowercase().as_str() {
            "" | "0" | "off" => Self::Off,
            "mini" | "small" => Self::Small,
            "full" | "large" | "2" => Self::Full,
            _ => Self::Medium,
        }
    }

    pub fn of(n: u32) -> Size {
        match n % 4 {
            1 => Size::Small,
            2 => Size::Medium,
            3 => Size::Full,
            _ => Size::Off,
        }
    }
}

/// Presses of F9 so far (the size is this modulo 4, [`Size::of`]), with the environment's start
/// size; [`UNREAD`] until the environment was read.
static TOGGLES: AtomicU32 = AtomicU32::new(UNREAD);
const UNREAD: u32 = u32::MAX;

/// [`TOGGLES`], read from the environment the first time.
fn toggles() -> u32 {
    let t = TOGGLES.load(Ordering::Acquire);
    if t != UNREAD {
        return t;
    }
    let start = Size::from_setting(&std::env::var("LARP_PERF_OVERLAY").unwrap_or_default());
    let _ = TOGGLES.compare_exchange(UNREAD, start as u32, Ordering::AcqRel, Ordering::Acquire);
    TOGGLES.load(Ordering::Acquire)
}

/// The panel's size now.
pub fn size() -> Size {
    Size::of(toggles())
}

fn bench() -> bool {
    static BENCH: std::sync::OnceLock<bool> = std::sync::OnceLock::new();
    *BENCH.get_or_init(|| super::ingame::bench_mode(std::env::vars()))
}

/// Thread IDs and kernel + user times from a Windows x64 SystemProcessInformation snapshot.
#[cfg(any(test, all(windows, target_arch = "x86_64")))]
fn process_threads(mut buf: &[u8], me: u32) -> Vec<(u32, u64)> {
    const HEADER: usize = 0x100;
    const THREAD: usize = 0x50;
    while buf.len() >= HEADER {
        let next = u32::from_le_bytes(buf[..4].try_into().unwrap()) as usize;
        let end = if next == 0 { buf.len() } else { next };
        if !(HEADER..=buf.len()).contains(&end) {
            break;
        }
        let pid = u64::from_le_bytes(buf[0x50..0x58].try_into().unwrap());
        if pid == u64::from(me) {
            let count = u32::from_le_bytes(buf[4..8].try_into().unwrap()) as usize;
            let mut out = Vec::with_capacity(count.min((end - HEADER) / THREAD));
            for thread in buf[HEADER..end].chunks_exact(THREAD).take(count) {
                let tid = u64::from_le_bytes(thread[0x30..0x38].try_into().unwrap()) as u32;
                if tid != 0 {
                    let kernel = i64::from_le_bytes(thread[..8].try_into().unwrap()).max(0) as u64;
                    let user = i64::from_le_bytes(thread[8..16].try_into().unwrap()).max(0) as u64;
                    out.push((tid, kernel + user));
                }
            }
            return out;
        }
        buf = &buf[end..];
    }
    Vec::new()
}

type CpuPercentages = (f32, f32, Option<f32>);

/// CPU use over the last second or more: this process's and the whole PC's,
/// in percent of all logical processors, plus the busiest thread of this
/// process in percent of one processor.
fn cpu_percent() -> Option<CpuPercentages> {
    use std::sync::Mutex;
    use std::time::Instant;

    #[derive(Clone, Copy)]
    struct Reading {
        at: Instant,
        process: u64,
        idle: u64,
        total: u64,
    }
    static LAST: Mutex<(Option<Reading>, Option<CpuPercentages>, Vec<(u32, u64)>)> =
        Mutex::new((None, None, Vec::new()));

    #[cfg(all(windows, target_arch = "x86_64"))]
    fn threads() -> Vec<(u32, u64)> {
        use std::ffi::c_void;
        use windows_sys::Win32::System::Threading::GetCurrentProcessId;

        #[link(name = "ntdll", kind = "raw-dylib")]
        unsafe extern "system" {
            fn NtQuerySystemInformation(
                class: u32,
                info: *mut c_void,
                len: u32,
                ret_len: *mut u32,
            ) -> i32;
        }

        const SYSTEM_PROCESS_INFORMATION: u32 = 5;
        const STATUS_INFO_LENGTH_MISMATCH: i32 = -1073741820;
        static BUF: Mutex<Vec<u8>> = Mutex::new(Vec::new());
        let mut buf = BUF.lock().unwrap_or_else(std::sync::PoisonError::into_inner);
        if buf.len() < 256 * 1024 {
            buf.resize(256 * 1024, 0);
        }
        let mut ret_len = 0u32;
        for _ in 0..4 {
            // SAFETY: querying SystemProcessInformation into a reusable buffer.
            let st = unsafe {
                NtQuerySystemInformation(
                    SYSTEM_PROCESS_INFORMATION,
                    buf.as_mut_ptr().cast(),
                    buf.len() as u32,
                    &mut ret_len,
                )
            };
            if st >= 0 {
                // SAFETY: plain process ID query.
                let me = unsafe { GetCurrentProcessId() };
                return process_threads(&buf[..ret_len as usize], me);
            }
            if st == STATUS_INFO_LENGTH_MISMATCH {
                let next_len = (ret_len as usize).max(buf.len() * 2).min(32 * 1024 * 1024);
                buf.resize(next_len, 0);
            } else {
                break;
            }
        }
        Vec::new()
    }
    #[cfg(not(all(windows, target_arch = "x86_64")))]
    fn threads() -> Vec<(u32, u64)> {
        Vec::new()
    }

    #[cfg(windows)]
    fn read() -> Option<Reading> {
        use windows_sys::Win32::Foundation::FILETIME;
        use windows_sys::Win32::System::Threading::{GetCurrentProcess, GetProcessTimes, GetSystemTimes};
        let ticks = |f: FILETIME| (u64::from(f.dwHighDateTime) << 32) | u64::from(f.dwLowDateTime);
        let zero = FILETIME { dwLowDateTime: 0, dwHighDateTime: 0 };
        let (mut created, mut exited, mut kernel, mut user) = (zero, zero, zero, zero);
        let (mut idle, mut sys_kernel, mut sys_user) = (zero, zero, zero);
        // SAFETY: plain queries filling the FILETIMEs given.
        let ok = unsafe {
            GetProcessTimes(GetCurrentProcess(), &mut created, &mut exited, &mut kernel, &mut user) != 0
                && GetSystemTimes(&mut idle, &mut sys_kernel, &mut sys_user) != 0
        };
        ok.then(|| Reading {
            at: Instant::now(),
            process: ticks(kernel) + ticks(user),
            idle: ticks(idle),
            total: ticks(sys_kernel) + ticks(sys_user),
        })
    }
    #[cfg(not(windows))]
    fn read() -> Option<Reading> {
        None
    }

    let mut last = LAST.lock().unwrap_or_else(std::sync::PoisonError::into_inner);
    let now = read()?;
    match last.0 {
        Some(before) if now.at.duration_since(before.at).as_secs_f32() >= 1.0 => {
            let total = now.total.saturating_sub(before.total);
            let wall = now.at.duration_since(before.at).as_secs_f64() * 1e7;
            let threads = threads();
            if total > 0 {
                let busy = total.saturating_sub(now.idle.saturating_sub(before.idle));
                let process = now.process.saturating_sub(before.process);
                let pct = |part: u64| (part as f64 * 100.0 / total as f64).clamp(0.0, 100.0) as f32;
                let busiest = threads
                    .iter()
                    .filter_map(|&(id, t)| last.2.iter().find(|p| p.0 == id).map(|p| t.saturating_sub(p.1)))
                    .max();
                let one_core = busiest.map(|t| (t as f64 * 100.0 / wall).clamp(0.0, 100.0) as f32);
                last.1 = Some((pct(process), pct(busy), one_core));
            }
            last.0 = Some(now);
            last.2 = threads;
        }
        Some(_) => {}
        None => {
            last.0 = Some(now);
            last.2 = threads();
        }
    }
    last.1
}

#[cfg(test)]
#[test]
fn thread_sample_matches_the_process_id_and_stays_within_its_record() {
    let mut buf = [0u8; 0x350];
    buf[..4].copy_from_slice(&0x100u32.to_le_bytes());
    buf[0x68..0x70].copy_from_slice(&42u64.to_le_bytes());
    let process = &mut buf[0x100..];
    process[..4].copy_from_slice(&0x150u32.to_le_bytes());
    process[4..8].copy_from_slice(&2u32.to_le_bytes());
    process[0x50..0x58].copy_from_slice(&42u64.to_le_bytes());
    process[0x100..0x108].copy_from_slice(&7i64.to_le_bytes());
    process[0x108..0x110].copy_from_slice(&11i64.to_le_bytes());
    process[0x130..0x138].copy_from_slice(&17u64.to_le_bytes());
    process[0x180..0x188].copy_from_slice(&99u64.to_le_bytes());
    assert_eq!(process_threads(&buf, 42), [(17, 18)]);
    assert!(process_threads(&buf, 43).is_empty());
}

/// The next size: mini, medium, full, off, and mini again.
pub fn toggle() {
    toggles();
    // Under the sampler's lock, so that a panel being made as it is hidden
    // is not shown after.
    let _sampler = sampler::lock();
    let prev = TOGGLES.fetch_add(1, Ordering::AcqRel);
    let now = Size::of(prev.wrapping_add(1));
    tracing::info!(from = ?Size::of(prev), to = ?now, "perf overlay: F9 toggle");
    if now == Size::Off {
        super::hide_corner();
    }
    super::painted::sized(now);
}

/// Shows the panel at `size` from now on (the settings menu): as F9 would after enough presses.
pub fn set_size(size: Size) {
    if bench() {
        return;
    }
    let t = toggles();
    let _sampler = sampler::lock();
    let ahead = (size as u32 + 4 - t % 4) % 4;
    TOGGLES.store(t + ahead, Ordering::Release);
    if size == Size::Off {
        super::hide_corner();
    }
    super::painted::sized(size);
}

/// Sessions of the panel so far: one more each time it shows after being off, so that its history
/// starts anew then but not from size to size.
fn session(t: u32) -> u32 {
    // Each round of four presses is one session; the start size counts as the first round's.
    t / 4
}

/// Frame generation now: frames shown for each of the title's (0: off), its name, whether it is
/// AMD's (one added to each), and whether Streamline presents the generated frames (our presents
/// then count only the title's).
pub(super) fn generation() -> (u32, &'static str, bool, bool) {
    if crate::xefg::presents() {
        let shown = crate::xefg::shown_each();
        return if shown > 1 { (shown, "XeSS", false, true) } else { (0, "", false, true) };
    }
    if crate::dlssfg::running() == Some(crate::dlssfg::Generator::Skodar) {
        let shown = crate::skodar::shown_each();
        return if shown > 1 { (shown, "Skodar", false, true) } else { (0, "", false, true) };
    }
    if crate::slfg::live() {
        let n = crate::slfg::shown_per_frame();
        return if n > 1 { (n, "DLSS", false, true) } else { (0, "", false, true) };
    }
    match crate::dlssfg::running() {
        Some(g) => (
            crate::dlssfg::generated_each() + 1,
            g.name(),
            matches!(g, crate::dlssfg::Generator::Fsr | crate::dlssfg::Generator::Ditto),
            false,
        ),
        None => (0, "", false, false),
    }
}

/// Frame generation as the panel sees it, estimated from present and title
/// frame counts (VODKA 0.9.2). This hides a frame-generation badge while the
/// generator is paused and shows the presented rate rather than the title's.
#[derive(Clone, Copy, Default)]
struct FrameGen {
    /// Extra generated frames per title frame (0: off).
    each: u32,
    /// Pictures shown per title frame by XeSS's proxy swap chain.
    xess: Option<u32>,
    running: Option<crate::dlssfg::Generator>,
}

impl FrameGen {
    fn now() -> Self {
        Self {
            each: crate::dlssfg::generated_each(),
            xess: crate::xefg::status().map(|(_, shown_each)| shown_each),
            running: crate::dlssfg::running(),
        }
    }

    fn on(self) -> bool {
        self.each > 0 || self.xess.is_some()
    }

    fn backend(self) -> &'static str {
        if self.xess.is_some() {
            "XeSS"
        } else {
            self.running.map_or("", crate::dlssfg::Generator::name)
        }
    }
}

/// DLSS-G can stand aside frame by frame while its count and generator stay
/// set. Real ratios are 2 or more; a window paused for part of the time still
/// shows its share.
const FG_PAUSED_BELOW: f64 = 1.1;

/// VODKA 0.9.2's displayed-versus-real rate estimate. `None` while frame
/// generation is paused, so the panel does not claim generated frames it is
/// not showing (nor a "real" figure beside the same number).
fn frame_generation(backend: &str, presented: f64, title: f64) -> Option<larp_overlay::perf::FrameGeneration> {
    if !(title.is_finite() && presented.is_finite() && title > 0.0 && presented > 0.0) {
        return None;
    }
    let ratio = presented / title;
    (ratio >= FG_PAUSED_BELOW).then(|| larp_overlay::perf::FrameGeneration {
        backend: backend.into(),
        ratio: ratio.min(9.9) as f32,
        fps: presented.min(9999.0) as f32,
    })
}

#[test]
fn frame_generation_hides_a_paused_generator_and_shows_the_presented_rate() {
    assert!(frame_generation("DLSS", 40.0, 40.0).is_none());
    let active = frame_generation("DLSS", 120.0, 40.0).expect("3x frame generation");
    assert_eq!(active.ratio, 3.0);
    assert_eq!(active.fps, 120.0);
    assert_eq!(active.backend, "DLSS");
}

/// Swap chain presents so far, on either path (the title's frames, and
/// frame generation's own with them).
static PRESENTS: AtomicU64 = AtomicU64::new(0);

/// A swap chain present was made.
pub(crate) fn presented() {
    PRESENTS.fetch_add(1, Ordering::Relaxed);
}

/// The frame line's figures of its last second, as f32 bits (NaN before
/// the first): the card's busy share in percent (NaN too while it is not
/// known), and the megabytes of title memory a frame copied.
static BUSY: AtomicU32 = AtomicU32::new(u32::MAX);
static COPIED: AtomicU32 = AtomicU32::new(u32::MAX);

/// The frame line's figures of the second just counted (`host`'s meter).
#[inline(never)]
pub(crate) fn second(busy_percent: Option<f64>, copied_mb: f64) {
    BUSY.store(
        (busy_percent.unwrap_or(f64::NAN) as f32).to_bits(),
        Ordering::Relaxed,
    );
    COPIED.store((copied_mb as f32).to_bits(), Ordering::Relaxed);
}

pub(crate) fn busy_share() -> Option<f32> {
    let percent = f32::from_bits(BUSY.load(Ordering::Relaxed));
    percent.is_finite().then(|| (percent / 100.0).clamp(0.0, 1.0))
}

/// Latest title FPS, as f32 bits (NaN until measured), for the F10 menu header.
static LAST_FPS: AtomicU32 = AtomicU32::new(u32::MAX);

pub fn current_fps() -> Option<f32> {
    let v = f32::from_bits(LAST_FPS.load(Ordering::Relaxed));
    (v.is_finite() && v > 0.0).then_some(v)
}

/// F10 samples the title's current rate on demand, even while F9 is off.
/// Count frame starts, not presents, so generated frames never inflate it
/// (VODKA 0.9.2's `settings_stats`).
pub fn settings_stats() -> (Option<f32>, Option<larp_overlay::Vram>) {
    use std::sync::Mutex;
    use std::time::Instant;

    static LAST: Mutex<Option<(Instant, u64)>> = Mutex::new(None);
    let fps = {
        let mut last = LAST.lock().unwrap_or_else(|e| e.into_inner());
        settings_fps(&mut last, Instant::now(), crate::frame::current())
    };
    (fps, current_vram())
}

fn settings_fps(last: &mut Option<(std::time::Instant, u64)>, now: std::time::Instant, frames: u64) -> Option<f32> {
    let (at, count) = last.replace((now, frames))?;
    let seconds = now.duration_since(at).as_secs_f32();
    // Discard a stale sample after the menu was closed.
    (seconds > 0.0 && seconds <= 2.0).then(|| frames.saturating_sub(count) as f32 / seconds)
}

#[test]
fn settings_samples_only_the_intervals_while_open() {
    let mut last = None;
    let start = std::time::Instant::now();
    let mut sample = |ms, count| settings_fps(&mut last, start + std::time::Duration::from_millis(ms), count);
    assert_eq!(sample(0, 200), None);
    assert_eq!(sample(500, 230), Some(60.0));
    assert_eq!(sample(8000, 560), None);
    assert_eq!(sample(8500, 580), Some(40.0));
}

/// Short English pool name for the 2-column VRAM legend (matches VODKA 0.8.1).
fn pool_short_name(pool: crate::hostmem::Pool) -> &'static str {
    use crate::hostmem::Pool;
    match pool {
        Pool::Streamed => "Streamed",
        Pool::Textures => "Textures",
        Pool::Copies => "Copies",
        Pool::FedHeap => "Gfx heap",
        Pool::Geometry => "Geometry",
        Pool::RayTracing => "Ray tracing",
        Pool::Bind => "Bind",
        Pool::FrameGen => "Frame gen",
        Pool::Sharpen => "Sharpen",
        Pool::Upload => "Upload",
        Pool::ReadBack => "Readback",
        Pool::Diagnostics => "Diagnostics",
        Pool::AliasPool => "Alias",
    }
}

/// Total physical RAM in bytes (for the RAM meter bar).
fn total_physical_ram() -> u64 {
    static TOTAL: std::sync::OnceLock<u64> = std::sync::OnceLock::new();
    *TOTAL.get_or_init(|| {
        #[cfg(windows)]
        unsafe {
            use windows_sys::Win32::System::SystemInformation::{GlobalMemoryStatusEx, MEMORYSTATUSEX};
            let mut st: MEMORYSTATUSEX = std::mem::zeroed();
            st.dwLength = std::mem::size_of::<MEMORYSTATUSEX>() as u32;
            if GlobalMemoryStatusEx(&mut st) != 0 {
                return st.ullTotalPhys;
            }
        }
        0
    })
}

/// Current VRAM snapshot (used, target, budget, top pools) for F9 and F10.
pub fn current_vram() -> Option<larp_overlay::Vram> {
    let g = crate::host::host().and_then(|h| h.video_memory_groups())?;
    let target = crate::cardmem::figures().map(|f| f.target());
    let a = crate::hostmem::now();
    let mut pools = Vec::new();
    let mut other: u64 = a.free[crate::hostmem::Place::Card as usize];
    for (p, bytes) in a.largest(crate::hostmem::Place::Card) {
        if bytes >= (256 << 20) && pools.len() < 5 {
            pools.push(larp_overlay::Pool {
                name: pool_short_name(p).to_owned(),
                bytes,
            });
        } else {
            other = other.saturating_add(bytes);
        }
    }
    pools.sort_by_key(|p| std::cmp::Reverse(p.bytes));
    let named = a.total(crate::hostmem::Place::Card);
    other = other.saturating_add(g[0][1].saturating_sub(named));
    if other >= (64 << 20) {
        pools.push(larp_overlay::Pool {
            name: "Other".to_owned(),
            bytes: other,
        });
    }
    Some(larp_overlay::Vram {
        used: g[0][1],
        target,
        budget: g[0][0],
        pools,
    })
}

#[inline(never)]
pub(crate) fn frame() {
    // F9 is handled by gameinput's perf_key() on the poll thread; polling here
    // too would double-toggle on a single press.
    {
        use std::sync::Mutex;
        use std::time::Instant;
        static RATE: Mutex<(Option<Instant>, u32)> = Mutex::new((None, 0));
        if let Ok(mut r) = RATE.try_lock() {
            let now = Instant::now();
            r.1 += 1;
            match r.0 {
                Some(t0) => {
                    let secs = now.duration_since(t0).as_secs_f32();
                    if secs >= 0.5 {
                        let fps = r.1 as f32 / secs;
                        LAST_FPS.store(fps.to_bits(), Ordering::Relaxed);
                        *r = (Some(now), 0);
                    }
                }
                None => *r = (Some(now), 0),
            }
        }
    }
    sampler::frame();
}

/// Frame times (ms) for the 1% low, 0.1% low, and longest frame. Both F9
/// panels use the mean duration of the slowest fraction of title frames.
pub(super) fn frame_lows(times: impl ExactSizeIterator<Item = f32>) -> Option<[f32; 3]> {
    let count = times.len();
    if count < 100 {
        return None;
    }
    let mut samples: Vec<_> = times.collect();
    let one = count.div_ceil(100);
    let tenth = count.div_ceil(1000);
    let descending = |a: &f32, b: &f32| b.total_cmp(a);
    samples.select_nth_unstable_by(one - 1, descending);
    let tail = &mut samples[..one];
    tail.sort_unstable_by(descending);
    Some([tail.iter().sum::<f32>() / one as f32, tail[..tenth].iter().sum::<f32>() / tenth as f32, tail[0]])
}

#[cfg(test)]
#[test]
fn frame_lows_match_the_sorted_tail_across_cutoffs_and_ties() {
    for n in [0usize, 99, 100, 101, 200, 999, 1000, 1001, 3600] {
        let mut times: Vec<_> = (0..n).map(|i| (i * 37 % 53 + 5) as f32).collect();
        let got = frame_lows(times.iter().copied());
        if n < 100 {
            assert_eq!(got, None);
            continue;
        }
        times.sort_by(|a, b| b.total_cmp(a));
        let mean = |k: usize| times[..k].iter().sum::<f32>() / k as f32;
        assert_eq!(got, Some([mean(n.div_ceil(100)), mean(n.div_ceil(1000)), times[0]]));
    }
}

/// Reads the NVIDIA GPU temperature in °C via `nvml.dll` (zero-dependency dynamic load).
/// Cached in a `OnceLock` and polled only when the full F9 overlay refreshes (250 ms).
#[cfg(windows)]
pub(crate) fn nvml_gpu_temp_c() -> Option<u32> {
    use std::ffi::c_void;
    use std::sync::OnceLock;

    struct Nvml {
        device: *mut c_void,
        get_temp: unsafe extern "system" fn(*mut c_void, u32, *mut u32) -> i32,
    }
    // SAFETY: NVML device handle and function pointer are process-global and thread-safe.
    unsafe impl Send for Nvml {}
    unsafe impl Sync for Nvml {}

    unsafe extern "system" {
        fn LoadLibraryA(name: *const u8) -> *mut c_void;
        fn GetProcAddress(module: *mut c_void, name: *const u8) -> *mut c_void;
    }

    static NVML: OnceLock<Option<Nvml>> = OnceLock::new();
    let nvml = NVML.get_or_init(|| unsafe {
        let lib = LoadLibraryA(c"nvml.dll".as_ptr().cast());
        if lib.is_null() {
            return None;
        }
        let init_ptr = GetProcAddress(lib, c"nvmlInit_v2".as_ptr().cast());
        let handle_ptr = GetProcAddress(lib, c"nvmlDeviceGetHandleByIndex_v2".as_ptr().cast());
        let temp_ptr = GetProcAddress(lib, c"nvmlDeviceGetTemperature".as_ptr().cast());
        if init_ptr.is_null() || handle_ptr.is_null() || temp_ptr.is_null() {
            return None;
        }
        let init: unsafe extern "system" fn() -> i32 = std::mem::transmute(init_ptr);
        if init() != 0 {
            return None;
        }
        let get_handle: unsafe extern "system" fn(u32, *mut *mut c_void) -> i32 =
            std::mem::transmute(handle_ptr);
        let mut device: *mut c_void = std::ptr::null_mut();
        if get_handle(0, &mut device) != 0 || device.is_null() {
            return None;
        }
        let get_temp: unsafe extern "system" fn(*mut c_void, u32, *mut u32) -> i32 =
            std::mem::transmute(temp_ptr);
        Some(Nvml { device, get_temp })
    });

    let nvml = nvml.as_ref()?;
    let mut temp = 0u32;
    // NVML_TEMPERATURE_GPU = 0
    if unsafe { (nvml.get_temp)(nvml.device, 0, &mut temp) } == 0 && temp > 0 && temp < 150 {
        Some(temp)
    } else {
        None
    }
}

#[cfg(not(windows))]
pub(crate) fn nvml_gpu_temp_c() -> Option<u32> {
    None
}

#[cfg(windows)]
pub(crate) fn cpu_temp_c() -> Option<u32> {
    use core::ffi::c_void;

    const FILE_MAP_READ: u32 = 0x0004;
    #[link(name = "kernel32")]
    unsafe extern "system" {
        fn OpenFileMappingA(desired_access: u32, inherit_handle: i32, name: *const u8) -> *mut c_void;
        fn MapViewOfFile(mapping: *mut c_void, desired_access: u32, off_hi: u32, off_lo: u32, bytes: usize) -> *const c_void;
        fn UnmapViewOfFile(addr: *const c_void) -> i32;
        fn CloseHandle(handle: *mut c_void) -> i32;
    }

    // 1. Try CoreTemp shared memory (`CoreTempMappingObject`) if CoreTemp is running.
    unsafe {
        let h = OpenFileMappingA(FILE_MAP_READ, 0, c"CoreTempMappingObject".as_ptr().cast());
        if !h.is_null() {
            let view = MapViewOfFile(h, FILE_MAP_READ, 0, 0, 0);
            if !view.is_null() {
                let base = view as *const u8;
                let core_cnt = (*(base.add(1536) as *const u32)).min(64) as usize;
                let temps = base.add(1544) as *const f32;
                let mut max_t = 0.0f32;
                for i in 0..core_cnt {
                    let t = *temps.add(i);
                    if t.is_finite() && t > max_t && t < 130.0 {
                        max_t = t;
                    }
                }
                UnmapViewOfFile(view);
                CloseHandle(h);
                if max_t > 10.0 {
                    return Some(max_t.round() as u32);
                }
            } else {
                CloseHandle(h);
            }
        }
    }

    // 2. Try HWiNFO shared memory (`Global\HWiNFO_SENS_SM2` / `Local\HWiNFO_SENS_SM2`) if running.
    unsafe {
        for name in [c"Global\\HWiNFO_SENS_SM2", c"Local\\HWiNFO_SENS_SM2"] {
            let h = OpenFileMappingA(FILE_MAP_READ, 0, name.as_ptr().cast());
            if !h.is_null() {
                let view = MapViewOfFile(h, FILE_MAP_READ, 0, 0, 0);
                if !view.is_null() {
                    let base = view as *const u8;
                    let sig = *(base as *const u32);
                    if sig == 0x5369_5748 || sig == 0x4857_6953 {
                        let reading_off = *(base.add(24) as *const u32) as usize;
                        let reading_sz = *(base.add(28) as *const u32) as usize;
                        let reading_cnt = (*(base.add(32) as *const u32)).min(2048) as usize;
                        if reading_sz >= 280 && reading_off >= 40 {
                            let mut best: Option<f64> = None;
                            for i in 0..reading_cnt {
                                let ptr = base.add(reading_off + i * reading_sz);
                                let rtype = *(ptr as *const u32);
                                if rtype != 1 {
                                    continue; // 1 = SENSOR_TYPE_TEMP
                                }
                                let lbl_bytes = std::slice::from_raw_parts(ptr.add(12), 128);
                                let len = lbl_bytes.iter().position(|&b| b == 0).unwrap_or(128);
                                let lbl = String::from_utf8_lossy(&lbl_bytes[..len]).to_ascii_lowercase();
                                if lbl.contains("tctl") || lbl.contains("cpu package") || lbl.contains("tdie") || lbl.contains("cpu (") || lbl == "cpu" {
                                    let val = std::ptr::read_unaligned(ptr.add(284) as *const f64);
                                    if val.is_finite() && val > 10.0 && val < 130.0 {
                                        best = Some(val);
                                        break;
                                    }
                                }
                            }
                            UnmapViewOfFile(view);
                            CloseHandle(h);
                            if let Some(v) = best {
                                return Some(v.round() as u32);
                            }
                            return None;
                        }
                    }
                    UnmapViewOfFile(view);
                }
                CloseHandle(h);
            }
        }
    }

    // 3. Try GPU-Z shared memory (`GPUZShMem`) if GPU-Z is running.
    unsafe {
        let h = OpenFileMappingA(FILE_MAP_READ, 0, c"GPUZShMem".as_ptr().cast());
        if !h.is_null() {
            let view = MapViewOfFile(h, FILE_MAP_READ, 0, 0, 0);
            if !view.is_null() {
                // GPUZ_SH_MEM (packed): 12 bytes header + 128 * 1024 bytes data + 128 * 540 bytes sensors
                // Each GPUZ_SENSOR_RECORD: name[256] (512 bytes), unit[8] (16 bytes), digits (4 bytes), value (8 bytes) = 540 bytes
                const SENSORS_OFF: usize = 12 + 128 * 1024;
                const REC_SZ: usize = 540;
                let base = view as *const u8;
                let mut best: Option<f64> = None;
                for i in 0..128usize {
                    let rec = base.add(SENSORS_OFF + i * REC_SZ);
                    let first = std::ptr::read_unaligned(rec as *const u16);
                    if first == 0 {
                        break;
                    }
                    let mut wname = [0u16; 256];
                    std::ptr::copy_nonoverlapping(rec as *const u16, wname.as_mut_ptr(), 256);
                    let nlen = wname.iter().position(|&c| c == 0).unwrap_or(256);
                    let name = String::from_utf16_lossy(&wname[..nlen]).to_ascii_lowercase();
                    if name.contains("cpu") && name.contains("temp") {
                        let val = std::ptr::read_unaligned(rec.add(532) as *const f64);
                        if val.is_finite() && val > 10.0 && val < 130.0 {
                            best = Some(val);
                            break;
                        }
                    }
                }
                UnmapViewOfFile(view);
                CloseHandle(h);
                if let Some(v) = best {
                    return Some(v.round() as u32);
                }
            } else {
                CloseHandle(h);
            }
        }
    }

    // 3. Fallback: Windows PDH ACPI Thermal Zone (works on laptops/boards that expose it).
    #[repr(C)]
    #[derive(Default)]
    struct PdhFmtCounterValue {
        c_status: u32,
        double_value: f64,
    }
    #[link(name = "pdh")]
    unsafe extern "system" {
        fn PdhOpenQueryW(data_source: *const u16, user_data: usize, query: *mut *mut c_void) -> i32;
        fn PdhAddEnglishCounterW(query: *mut c_void, path: *const u16, user_data: usize, counter: *mut *mut c_void) -> i32;
        fn PdhCollectQueryData(query: *mut c_void) -> i32;
        fn PdhGetFormattedCounterValue(counter: *mut c_void, format: u32, ctype: *mut u32, value: *mut PdhFmtCounterValue) -> i32;
        fn PdhCloseQuery(query: *mut c_void) -> i32;
    }
    const PDH_FMT_DOUBLE: u32 = 0x0000_0200;
    static PDH_UNAVAILABLE: std::sync::atomic::AtomicBool = std::sync::atomic::AtomicBool::new(false);
    if !PDH_UNAVAILABLE.load(std::sync::atomic::Ordering::Relaxed) {
        unsafe {
            let mut query: *mut c_void = std::ptr::null_mut();
            if PdhOpenQueryW(std::ptr::null(), 0, &mut query) == 0 && !query.is_null() {
                let path: Vec<u16> = "\\Thermal Zone Information(*)\\Temperature\0".encode_utf16().collect();
                let mut counter: *mut c_void = std::ptr::null_mut();
                if PdhAddEnglishCounterW(query, path.as_ptr(), 0, &mut counter) == 0
                    && PdhCollectQueryData(query) == 0
                {
                    let mut val = PdhFmtCounterValue::default();
                    if PdhGetFormattedCounterValue(counter, PDH_FMT_DOUBLE, std::ptr::null_mut(), &mut val) == 0
                        && val.c_status == 0
                        && val.double_value.is_finite()
                    {
                        let celsius = if val.double_value > 200.0 {
                            val.double_value - 273.15
                        } else {
                            val.double_value
                        };
                        let _ = PdhCloseQuery(query);
                        if celsius > 10.0 && celsius < 130.0 {
                            return Some(celsius.round() as u32);
                        }
                        return None;
                    }
                }
                let _ = PdhCloseQuery(query);
            }
            PDH_UNAVAILABLE.store(true, std::sync::atomic::Ordering::Relaxed);
        }
    }
    None
}

#[cfg(not(windows))]
pub(crate) fn cpu_temp_c() -> Option<u32> {
    None
}

mod sampler {
    use std::collections::VecDeque;
    use std::sync::{Mutex, MutexGuard};
    use std::time::{Duration, Instant};

    use super::{BUSY, COPIED, Ordering, PRESENTS, Size, TOGGLES, session, toggles};

    /// How many frame times the graph retains (12 s, capped for uncapped menus).
    const GRAPH_OVER_MS: f64 = 12_000.0;
    const GRAPH_MAX: usize = 3072;
    /// How often the panel is made anew.
    const REFRESH: Duration = Duration::from_millis(30);
    /// The frames the rate and the time are of: the last second's.
    const RATE_OVER_MS: f32 = 1000.0;
    /// The frames the lows and the longest frame are of: the last minute's.
    const LOWS_OVER_MS: f64 = 60_000.0;
    /// The samples of the presents' count the presented rate is over (the
    /// last second's, at [`REFRESH`]).
    const PRESENT_SAMPLES: usize = 5;

    /// What the panel is made from, kept while it shows.
    pub(super) struct Sampler {
        /// The [`session`] it was started in: shown again, it starts anew.
        session: u32,
        last: Instant,
        /// The last twelve seconds of frame times, milliseconds, oldest first.
        times: VecDeque<f32>,
        times_ms: f64,
        /// The times of the last [`LOWS_OVER_MS`] of frames, oldest first,
        /// and their sum.
        minute: VecDeque<f32>,
        minute_ms: f64,
        refreshed: Option<Instant>,
        /// The presents' count at the last refreshes, oldest first.
        presents: VecDeque<(Instant, u64)>,
    }

    impl Sampler {
        fn record(&mut self, ms: f32) {
            self.times.push_back(ms);
            self.times_ms += f64::from(ms);
            while self.times.len() > GRAPH_MAX
                || (self.times.len() > 1 && self.times_ms - f64::from(self.times[0]) >= GRAPH_OVER_MS)
            {
                self.times_ms -= f64::from(self.times.pop_front().unwrap_or(0.0));
            }
            self.minute.push_back(ms);
            self.minute_ms += f64::from(ms);
            while self.minute.len() > 1 && self.minute_ms - f64::from(self.minute[0]) >= LOWS_OVER_MS {
                self.minute_ms -= f64::from(self.minute.pop_front().unwrap_or(0.0));
            }
        }
    }

    static SAMPLER: Mutex<Option<Sampler>> = Mutex::new(None);

    pub(super) fn lock() -> MutexGuard<'static, Option<Sampler>> {
        SAMPLER.lock().unwrap_or_else(|e| e.into_inner())
    }

    static WAS_FULL: std::sync::atomic::AtomicBool = std::sync::atomic::AtomicBool::new(false);

    /// One of the title's frames reached the host's present (on either
    /// path).
    #[inline(never)]
    pub(crate) fn frame() {
        let size = Size::of(toggles());
        if size == Size::Off {
            WAS_FULL.store(false, Ordering::Relaxed);
            return;
        }
        if size == Size::Small {
            WAS_FULL.store(false, Ordering::Relaxed);
            // (The small panel is painted: its record is `painted`'s.)
            super::super::painted::frame(PRESENTS.load(Ordering::Relaxed));
            return;
        }
        let mut held = lock();
        let t = TOGGLES.load(Ordering::Acquire);
        if matches!(Size::of(t), Size::Small | Size::Off) {
            WAS_FULL.store(false, Ordering::Relaxed);
            return;
        }
        let reopened_full = Size::of(t) == Size::Full && !WAS_FULL.swap(true, Ordering::Relaxed);
        if Size::of(t) != Size::Full {
            WAS_FULL.store(false, Ordering::Relaxed);
        }
        let now = Instant::now();
        if reopened_full || held.as_ref().is_none_or(|s| s.session != session(t)) {
            *held = Some(Sampler {
                session: session(t),
                last: now,
                times: VecDeque::with_capacity(GRAPH_MAX + 1),
                times_ms: 0.0,
                minute: VecDeque::new(),
                minute_ms: 0.0,
                refreshed: None,
                presents: VecDeque::with_capacity(PRESENT_SAMPLES + 1),
            });
        }
        let s = held.as_mut().expect("made above");
        if s.refreshed.is_some() {
            let ms = now.duration_since(s.last).as_secs_f32() * 1000.0;
            s.record(ms);
        }
        s.last = now;
        if s.refreshed.is_some_and(|at| now.duration_since(at) < REFRESH) {
            return;
        }
        s.refreshed = Some(now);
        s.presents.push_back((now, PRESENTS.load(Ordering::Relaxed)));
        if s.presents.len() > PRESENT_SAMPLES {
            s.presents.pop_front();
        }
        let view = s.perf_view();
        let painted_for = super::super::painted::output();
        let style = if Size::of(t) == Size::Full {
            larp_overlay::perf::PerfStyle::LumenFull
        } else {
            larp_overlay::perf::PerfStyle::Lumen
        };
        let opacity = super::super::painted::card_opacity();
        let pic = view.draw_styled(
            style,
            &larp_overlay::Theme::LUMEN.for_opacity(opacity),
            super::super::painted::card_scale(painted_for.1),
            100,
        );
        super::super::painted::show_picture(pic, painted_for);
    }

    impl Sampler {
        #[inline(never)]
        fn perf_view(&self) -> larp_overlay::PerfView {
            use larp_overlay::perf::{Cpu, FrameGeneration, Full, Lows, Pipelines};
            let (mut n, mut sum) = (0u32, 0.0f32);
            for &ms in self.minute.iter().rev() {
                if sum >= RATE_OVER_MS {
                    break;
                }
                (n, sum) = (n + 1, sum + ms);
            }
            let fps = (n > 0 && sum > 0.0).then(|| n as f32 * 1000.0 / sum);
            let frame_ms = (n > 0).then(|| sum / n as f32);
            let frame_generation = if crate::slfg::live()
                || crate::dlssfg::running() == Some(crate::dlssfg::Generator::Skodar)
            {
                // Streamline and Skodar report how many pictures they show
                // for each title frame directly; their presents are not the
                // measure. (XeSS and the native generators go through the
                // present/title ratio below, as in VODKA 0.9.2.)
                let (each, backend, _, _) = super::generation();
                if each > 1 {
                    fps.map(|title| FrameGeneration {
                        backend: backend.to_owned(),
                        ratio: each as f32,
                        fps: title * each as f32,
                    })
                } else {
                    None
                }
            } else {
                let fg = super::FrameGen::now();
                let presented = match (self.presents.front(), self.presents.back()) {
                    (Some(&(t0, c0)), Some(&(t1, c1))) if t1 > t0 => {
                        Some((c1 - c0) as f64 / t1.duration_since(t0).as_secs_f64())
                    }
                    _ => None,
                };
                match (fg.on(), fps, presented) {
                    (true, Some(title), Some(presented)) => {
                        // XeSS's proxy presents once per title frame and says
                        // how many pictures it shows for it.
                        let presented = presented * f64::from(fg.xess.unwrap_or(1));
                        super::frame_generation(fg.backend(), presented, f64::from(title))
                    }
                    _ => None,
                }
            };
            let lows = super::frame_lows(self.minute.iter().copied()).map(|[one, tenth, longest]| {
                Lows {
                    one_percent_ms: one,
                    tenth_percent_ms: tenth,
                    longest_ms: longest,
                }
            });
            let [busy, copied] =
                [&BUSY, &COPIED].map(|v| f32::from_bits(v.load(Ordering::Relaxed)));
            let gpu_percent = busy.is_finite().then_some(busy);
            let copied_mb = copied.is_finite().then_some(copied);
            let cpu = super::cpu_percent().map(|(own, pc, busiest_thread)| Cpu {
                own,
                pc,
                busiest_thread,
            });
            let vram = super::current_vram();
            let shared = crate::host::host()
                .and_then(|h| h.video_memory_groups())
                .and_then(|g| (g[1][1] > 0).then_some((g[1][1], g[1][0])));
            let frame_warp = crate::framewarp::overlay_status();
            let [made, loaded, making, waiting] = crate::pipeline::host_counts();
            let pipelines = Pipelines {
                ready: (made + loaded) as u64,
                making: making as u64,
                queued: waiting.saturating_sub(making) as u64,
            };
            let (ow, oh) = super::super::painted::output();
            let (rw, rh) = crate::dlss::render_size(ow as i32, oh as i32);
            let render = if rw > 0 && rh > 0 {
                Some(([rw as u32, rh as u32], [ow, oh]))
            } else if ow > 0 && oh > 0 {
                Some(([ow, oh], [ow, oh]))
            } else {
                None
            };
            let pending_pipes = pipelines.making + pipelines.queued;
            let vram_pct = vram.as_ref().and_then(|v| {
                (v.budget > 0).then(|| v.used as f32 / v.budget as f32)
            });
            let shared_pct = shared.and_then(|(used, budget)| {
                (budget > 0).then(|| used as f32 / budget as f32)
            });
            let cap_fps = {
                let iv = crate::frame::paced_interval();
                if iv.is_zero() {
                    None
                } else {
                    let c = (1.0 / iv.as_secs_f64()).round() as u32;
                    (c > 0 && c <= 1000).then_some(c)
                }
            };
            let impaired = match (cap_fps, fps) {
                (Some(cap), Some(f)) => f < cap as f32 * 0.90,
                (None, Some(f)) => f < 45.0,
                _ => false,
            };
            let limiter = if vram_pct.is_some_and(|p| p >= 0.95) {
                let v = vram.as_ref().expect("checked");
                Some(larp_overlay::Limiter {
                    headline: "VRAM".to_owned(),
                    figure: Some(format!("{:.1}/{:.1} GB", v.used as f32 / 1073741824.0, v.budget as f32 / 1073741824.0)),
                    tip: None,
                    urgent: true,
                })
            } else if shared_pct.is_some_and(|p| p >= 0.90) {
                let (used, budget) = shared.expect("checked");
                Some(larp_overlay::Limiter {
                    headline: "Shared VRAM".to_owned(),
                    figure: Some(format!("{:.1}/{:.1} GB", used as f32 / 1073741824.0, budget as f32 / 1073741824.0)),
                    tip: None,
                    urgent: true,
                })
            } else if pending_pipes >= 10 || (pending_pipes >= 4 && impaired) {
                Some(larp_overlay::Limiter {
                    headline: "Shaders".to_owned(),
                    figure: Some(format!("{pending_pipes}")),
                    tip: None,
                    urgent: true,
                })
            } else if let (Some(cap), Some(f)) = (cap_fps, fps)
                && f >= cap as f32 * 0.95
            {
                Some(larp_overlay::Limiter {
                    headline: "FPS cap".to_owned(),
                    figure: Some(format!("{cap} FPS")),
                    tip: None,
                    urgent: false,
                })
            } else if gpu_percent.is_some_and(|g| g >= 85.0) {
                Some(larp_overlay::Limiter {
                    headline: "GPU-limited".to_owned(),
                    figure: gpu_percent.map(|g| format!("{g:.0}%")),
                    tip: None,
                    urgent: false,
                })
            } else if cpu.as_ref().and_then(|c| c.busiest_thread).is_some_and(|t| t >= 85.0) {
                let t = cpu.as_ref().and_then(|c| c.busiest_thread).unwrap_or(0.0);
                Some(larp_overlay::Limiter {
                    headline: "CPU thread".to_owned(),
                    figure: Some(format!("{t:.0}%")),
                    tip: None,
                    urgent: false,
                })
            } else if gpu_percent.is_some() {
                Some(larp_overlay::Limiter {
                    headline: "CPU-limited".to_owned(),
                    figure: cpu.as_ref().map(|c| format!("{:.0}%", c.own)),
                    tip: None,
                    urgent: false,
                })
            } else {
                None
            };
            larp_overlay::PerfView {
                version: format!("v{}", env!("CARGO_PKG_VERSION")),
                fps,
                frame_ms,
                frames_ms: self.times.iter().copied().collect(),
                frame_generation,
                render,
                lows,
                limiter,
                full: Some(Box::new(Full {
                    gpu_percent,
                    gpu_temp_c: super::nvml_gpu_temp_c(),
                    copied_mb,
                    cpu,
                    cpu_temp_c: super::cpu_temp_c(),
                    ram: crate::host::private_bytes(),
                    ram_total: super::total_physical_ram(),
                    vram,
                    shared,
                    frame_warp,
                    pipelines,
                })),
            }
        }

    }

}
