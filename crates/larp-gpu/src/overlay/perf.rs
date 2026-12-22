//! The performance panel, in a corner of the output: the title's frame rate and frame time over
//! the last second (with the rate frame generation presents at, while it runs, in brackets after
//! the title's) and a graph of the last frames' times, the same pair for the slowest hundredth and
//! thousandth of the last minute's frames and for its longest frame, how busy the card is and what
//! a frame copies, the process's and the card's memory (the card's as use / the limit of the kept
//! textures / budget), what of the card's memory each of the layer's pools holds
//! (`crate::hostmem`), and the host pipelines made and being made. F9 (`larp_hle`'s gameinput)
//! goes through its sizes: small (one line painted by [`super::painted`]: the rate, the frame time
//! and the 1 % low), medium (this panel, as text) and off. Shown from the start with
//! `LARP_PERF_OVERLAY` (`mini`, or `1` or `medium`). The settings menu, in the middle, shows
//! beside it.
//!
//! Hidden, a present reads one atomic here (and, at most every 50 ms, F9: [`poll_key`]). Shown, each of the title's frames at the host's present
//! notes its time ([`frame`]), and four times a second the panel is made anew from counts kept
//! elsewhere: atomics, the frame line's per-second figures ([`second`]) and the system's memory
//! queries; no lock of the submission path is taken.

use std::sync::atomic::{AtomicBool, AtomicU32, AtomicU64, Ordering};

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

/// Whether F9 is held, as last seen.
static HELD: AtomicBool = AtomicBool::new(false);
static CLASSIC_PINNED: AtomicBool = AtomicBool::new(false);

#[inline(never)]
pub fn toggle_classic_pinned() {
    if bench() || super::ingame::bench() {
        return;
    }
    let pinned = !CLASSIC_PINNED.fetch_xor(true, Ordering::AcqRel);
    super::ingame::hide_hud(pinned);
    set_size(if pinned { Size::Medium } else { Size::Off });
}

/// F9 seen held or not (by the title's input or by [`poll_key`]): a press shows the next size.
#[inline(never)]
pub fn key(held: bool, shift: bool) {
    if HELD.swap(held, Ordering::AcqRel) == held || !held || bench() || super::ingame::bench() {
        return;
    }
    if shift {
        toggle_classic_pinned();
        return;
    }
    if classic_pinned() {
        toggle_classic_pinned();
    }
    if !super::ingame::cycle_hud() {
        toggle();
    }
}

fn bench() -> bool {
    static BENCH: std::sync::OnceLock<bool> = std::sync::OnceLock::new();
    *BENCH.get_or_init(|| super::ingame::bench_mode(std::env::vars()))
}

/// F9 read while the game's window has the focus, at most every [`POLL_EVERY_MS`]: the title does not
/// poll its input at every moment (at the start, while it loads), and a press then was lost. (A
/// press is held for longer than that, and the queries are system calls: not made at each present.)
fn poll_key() {
    static START: std::sync::OnceLock<std::time::Instant> = std::sync::OnceLock::new();
    static LAST: AtomicU64 = AtomicU64::new(0);
    let now = START.get_or_init(std::time::Instant::now).elapsed().as_millis() as u64 + 1;
    let last = LAST.load(Ordering::Relaxed);
    if last != 0 && now - last < POLL_EVERY_MS {
        return;
    }
    LAST.store(now, Ordering::Relaxed);
    use windows::Win32::UI::Input::KeyboardAndMouse::GetAsyncKeyState;
    use windows::Win32::UI::WindowsAndMessaging::GetWindowThreadProcessId;
    let mut pid = 0u32;
    // SAFETY: plain queries of the foreground window and the key's state.
    let ours = unsafe {
        let window = foreground_for_legacy_poll();
        !window.is_invalid() && GetWindowThreadProcessId(window, Some(&mut pid)) != 0 && pid == std::process::id()
    };
    if ours {
        // SAFETY: as above.
        let down = |vk| unsafe { GetAsyncKeyState(vk) < 0 };
        let held = down(0x78);
        key(held, held && [0x10, 0xA0, 0xA1].into_iter().any(down));
    }
}

#[inline(never)]
fn foreground_for_legacy_poll() -> windows::Win32::Foundation::HWND {
    if bench() {
        windows::Win32::Foundation::HWND::default()
    } else {
        unsafe { windows::Win32::UI::WindowsAndMessaging::GetForegroundWindow() }
    }
}

static YIELDED: std::sync::atomic::AtomicBool = std::sync::atomic::AtomicBool::new(false);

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

pub(super) fn classic_pinned() -> bool {
    CLASSIC_PINNED.load(Ordering::Acquire)
}

pub(super) fn ingame_owns_corner() -> bool {
    super::ingame::usable() && !classic_pinned()
}

fn yields_to_ingame() -> bool {
    let ingame_usable = ingame_owns_corner();
    if YIELDED.swap(ingame_usable, Ordering::AcqRel) != ingame_usable && ingame_usable {
        let _sampler = sampler::lock();
        super::painted::sized(Size::Off);
        super::hide_corner();
    }
    ingame_usable
}

/// The time between two readings of F9 by [`poll_key`].
const POLL_EVERY_MS: u64 = 50;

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
    if bench() || !yields_to_ingame() {
        sampler::frame();
    }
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

    use super::super::{Band, Panel, Row, Span, Tone};
    use crate::hostmem::{Place, Pool};
    use super::{BUSY, COPIED, Ordering, PRESENTS, Size, TOGGLES, session, toggles};

    /// The panel's width in characters with English labels: its values are
    /// laid against it, and [`Panel::fit`] widens the panel when a
    /// translated label needs more. The graph has a bar for each three
    /// pixels of the width before scaling ([`graph`] frames).
    const COLUMNS: u16 = 30;
    /// The frames the graph has bars for at a panel `columns` wide.
    fn graph(columns: u16) -> usize {
        usize::from(columns) * 4
    }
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
        /// The widest the panel was made while it shows: it does not
        /// narrow again as a row comes and goes or a figure loses a digit,
        /// which would move every value at the refresh.
        columns: u16,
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

    /// Pool raw frame times into `buckets` bars using VODKA v0.8.0's mean-pooling
    /// rule: steady buckets average smoothly while any bucket containing a spike
    /// above `max(30.0, 1.5 * raw_median)` preserves its peak and highlights it.
    fn pool_graph(times: &VecDeque<f32>, buckets: usize) -> (Vec<f32>, f32) {
        let mut samples: Vec<f32> = times.iter().copied().collect();
        let n = samples.len();
        if n == 0 {
            return (Vec::new(), 30.0);
        }
        let mut sorted = samples.clone();
        sorted.sort_by(f32::total_cmp);
        let median = sorted[n / 2] * 0.5 + sorted[(n - 1) / 2] * 0.5;
        let threshold = 30.0_f32.max(1.5 * median);
        let buckets = buckets.max(2);
        if n > buckets {
            for i in 0..buckets {
                let bucket = &samples[i * n / buckets..(i + 1) * n / buckets];
                let max = bucket.iter().copied().fold(0.0f32, f32::max);
                samples[i] = if max > threshold {
                    max
                } else {
                    (bucket.iter().map(|&v| f64::from(v)).sum::<f64>() / bucket.len() as f64) as f32
                };
            }
            samples.truncate(buckets);
        }
        (samples, threshold)
    }

    static SAMPLER: Mutex<Option<Sampler>> = Mutex::new(None);

    pub(super) fn lock() -> MutexGuard<'static, Option<Sampler>> {
        SAMPLER.lock().unwrap_or_else(|e| e.into_inner())
    }

    /// One of the title's frames reached the host's present (on either
    /// path).
    #[inline(never)]
    pub(crate) fn frame() {
        let size = Size::of(toggles());
        if size == Size::Off {
            return;
        }
        if size == Size::Small {
            // (The small panel is painted: its record is `painted`'s.)
            super::super::painted::frame(PRESENTS.load(Ordering::Relaxed));
            return;
        }
        let mut held = lock();
        let t = TOGGLES.load(Ordering::Acquire);
        if matches!(Size::of(t), Size::Small | Size::Off) {
            return;
        }
        let now = Instant::now();
        if held.as_ref().is_none_or(|s| s.session != session(t)) {
            *held = Some(Sampler {
                session: session(t),
                last: now,
                times: VecDeque::with_capacity(GRAPH_MAX + 1),
                times_ms: 0.0,
                minute: VecDeque::new(),
                minute_ms: 0.0,
                refreshed: None,
                presents: VecDeque::with_capacity(PRESENT_SAMPLES + 1),
                columns: COLUMNS,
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

    fn span(column: u16, text: impl Into<String>, tone: Tone) -> Span {
        Span {
            column,
            text: text.into(),
            tone,
        }
    }

    /// A span that ends at the panel's right edge.
    fn right(text: impl Into<String>, tone: Tone) -> Span {
        let text = text.into();
        span(COLUMNS.saturating_sub(larp_core::i18n::display_width(&text) as u16), text, tone)
    }

    /// A row of a label at the left and its value at the right.
    fn line(label: &str, value: impl Into<String>, tone: Tone) -> Row {
        Row {
            band: Band::Plain,
            spans: vec![span(0, label, Tone::Dim), right(value, tone)],
        }
    }

    /// A frame time as the rate it makes and itself, in the columns every
    /// such row shares: "<rate> fps  <time> ms", the time with a decimal
    /// under 100 ms.
    fn rate_and_time(ms: f32) -> String {
        let time = if ms < 99.95 { format!("{ms:.1}") } else { format!("{ms:.0}") };
        format!("{:>3.0} fps {time:>6} ms", 1000.0 / ms.max(0.001))
    }

    fn gb(bytes: u64) -> f64 {
        bytes as f64 / f64::from(1u32 << 30)
    }

    /// A size as the pools' rows give it: GB with a decimal from 1 GB on,
    /// else MB.
    fn size(bytes: u64) -> String {
        if bytes >= 1 << 30 { format!("{:.1} GB", gb(bytes)) } else { format!("{} MB", bytes >> 20) }
    }

    /// A pool's colour, distinct from the others' on the panel's dark
    /// ground.
    fn colour(pool: Pool) -> [u8; 3] {
        match pool {
            Pool::Streamed => [86, 156, 255],
            Pool::Textures => [255, 146, 72],
            Pool::Copies => [96, 206, 124],
            Pool::FedHeap => [236, 206, 76],
            Pool::Geometry => [184, 124, 255],
            Pool::RayTracing => [255, 98, 124],
            Pool::Bind => [80, 214, 214],
            Pool::FrameGen => [244, 124, 206],
            Pool::Sharpen => [140, 232, 176],
            Pool::Upload => [168, 196, 92],
            Pool::ReadBack => [204, 164, 126],
            Pool::Diagnostics => [164, 164, 196],
            Pool::AliasPool => [226, 232, 120],
        }
    }

    /// The rate frame generation presents at, in the head.
    const GENERATED: [u8; 3] = [132, 204, 148];

    /// The free space of the layer's heaps, what is under [`ROW_LEAST`]
    /// together, and the card's memory no pool names.
    const FREE: [u8; 3] = [112, 132, 162];
    const OTHER: [u8; 3] = [136, 140, 150];
    const UNNAMED: [u8; 3] = [84, 92, 110];

    /// A pool with less than this on the card has no row of its own.
    const ROW_LEAST: u64 = 64 << 20;

    /// The card's memory by the layer's pools, under the `VRAM` row: a bar
    /// of the pools and the free space of the layer's heaps stacked,
    /// largest first, and the memory no pool names after them, on a scale
    /// whose whole width is the larger of `budget` and `used` (or of what
    /// the pools hold), with a mark at the budget; then, largest first, a
    /// row for each of these of [`ROW_LEAST`] or more, its name in its
    /// colour and its size, with a bar of its share of the same scale
    /// under it; the smaller ones, whatever they are, in one row.
    #[inline(never)]
    fn memory(rows: &mut Vec<Row>, budget: u64, used: u64) {
        let a = crate::hostmem::now();
        let mut parts: Vec<(&str, u64, [u8; 3])> =
            a.largest(Place::Card).into_iter().map(|(p, bytes)| (p.name(), bytes, colour(p))).collect();
        if a.free[Place::Card as usize] > 0 {
            parts.push((larp_core::i18n::text("perf.heaps_free"), a.free[Place::Card as usize], FREE));
        }
        parts.sort_by_key(|&(_, bytes, _)| std::cmp::Reverse(bytes));
        let named = a.total(Place::Card);
        let unnamed = used.saturating_sub(named);
        let scale = budget.max(used).max(named).max(1);
        let share = |bytes: u64| (u128::from(bytes) * u128::from(u16::MAX) / u128::from(scale)) as u16;
        let meter = |parts: Vec<(u16, [u8; 3])>, mark: Option<u16>, thick: u8| Row {
            band: Band::Meter { parts, mark, thick },
            spans: Vec::new(),
        };
        let stacked = parts.iter().map(|&(_, bytes, c)| (share(bytes), c)).chain([(share(unnamed), UNNAMED)]).collect();
        rows.push(meter(stacked, Some(share(budget)), 4));
        if unnamed > 0 {
            let at = parts.iter().position(|p| p.1 < unnamed).unwrap_or(parts.len());
            parts.insert(at, (larp_core::i18n::text("perf.unnamed_vram"), unnamed, UNNAMED));
        }
        let small: u64 = parts.iter().filter(|p| p.1 < ROW_LEAST).map(|p| p.1).sum();
        parts.retain(|p| p.1 >= ROW_LEAST);
        if small > 0 {
            parts.push((larp_core::i18n::text("perf.smaller_pools"), small, OTHER));
        }
        for (name, bytes, c) in parts {
            // The remainder's name in the panel's dim tone: its colour is
            // dimmer, as its bar's place is.
            let tone = if c == UNNAMED { Tone::Dim } else { Tone::Rgb(c) };
            let spans = vec![span(0, name, tone), right(size(bytes), Tone::Text)];
            rows.push(Row { band: Band::Plain, spans });
            rows.push(meter(vec![(share(bytes), c)], None, 2));
        }
    }

    impl Sampler {
        #[inline(never)]
        fn perf_view(&self) -> larp_overlay::PerfView {
            use larp_overlay::perf::{Cpu, FrameGeneration, FrameWarp, Full, Lows, Pipelines};
            let (mut n, mut sum) = (0u32, 0.0f32);
            for &ms in self.minute.iter().rev() {
                if sum >= RATE_OVER_MS {
                    break;
                }
                (n, sum) = (n + 1, sum + ms);
            }
            let fps = (n > 0 && sum > 0.0).then(|| n as f32 * 1000.0 / sum);
            let frame_ms = (n > 0).then(|| sum / n as f32);
            let (each, backend, _, streamline) = super::generation();
            let shown = if streamline {
                (each > 1)
                    .then_some(fps.map(|r| r * each as f32))
                    .flatten()
            } else {
                match (self.presents.front(), self.presents.back()) {
                    (Some(&(t0, c0)), Some(&(t1, c1))) if each > 0 && t1 > t0 => {
                        Some(((c1 - c0) as f64 / t1.duration_since(t0).as_secs_f64()) as f32)
                    }
                    _ => None,
                }
            };
            let frame_generation = shown.and_then(|shown_fps| {
                (each > 1).then(|| FrameGeneration {
                    backend: backend.to_owned(),
                    ratio: each as f32,
                    fps: shown_fps,
                })
            });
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
                version: String::new(),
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

        #[allow(dead_code)]
        #[inline(never)]
        fn panel(&self) -> Panel {
            // The headline's one-second rate is independent of the 12s graph window.
            let (mut n, mut sum) = (0u32, 0.0f32);
            for &ms in self.minute.iter().rev() {
                if sum >= RATE_OVER_MS {
                    break;
                }
                (n, sum) = (n + 1, sum + ms);
            }
            let (each, _, _, streamline) = super::generation();
            let shown = if streamline {
                // (Streamline presents the generated frames itself: the title's rate times them.)
                (each > 1 && n > 0).then(|| f64::from(n) * 1000.0 / f64::from(sum) * f64::from(each))
            } else {
                match (self.presents.front(), self.presents.back()) {
                    (Some(&(t0, c0)), Some(&(t1, c1))) if each > 0 && t1 > t0 => {
                        Some((c1 - c0) as f64 / t1.duration_since(t0).as_secs_f64())
                    }
                    _ => None,
                }
            };
            let mut head = Vec::new();
            if n > 0 {
                let real_rate = n as f32 * 1000.0 / sum;
                if let Some(shown) = shown {
                    // VODKA v0.8.0 Layout A: hero displayed (FG) FPS, real FPS alongside.
                    let hero = format!("{shown:.0}");
                    let mut after = hero.chars().count() as u16 * 2 + 1;
                    head.push(span(0, hero, Tone::Heading));
                    let real = format!("({real_rate:.0} real)");
                    let width = real.chars().count() as u16;
                    head.push(span(after, real, Tone::Rgb(GENERATED)));
                    after += width + 1;
                    head.push(span(after, "fps", Tone::Dim));
                } else {
                    let rate = format!("{real_rate:.0}");
                    let after = rate.chars().count() as u16 * 2 + 1;
                    head.push(span(0, rate, Tone::Heading));
                    head.push(span(after, "fps", Tone::Dim));
                }
                head.push(right(format!("{:.1} ms", sum / n as f32), Tone::Value));
            } else {
                head.push(span(0, "-", Tone::Dim));
                head.push(span(3, "fps", Tone::Dim));
            }
            let mut rows = vec![Row { band: Band::Head, spans: head }];
            if let Some(status) = crate::framewarp::status() {
                rows.push(Row { band: Band::Plain, spans: vec![span(0, status, Tone::Value)] });
            }
            // 12-second smoothed frame-time graph (VODKA v0.8.0): mean-pooled buckets
            // keep steady gameplay flat while spikes above max(30 ms, 1.5 * median)
            // preserve their peak and are highlighted.
            let (pooled, threshold) = pool_graph(&self.times, graph(self.columns));
            let longest = pooled.iter().copied().fold(0.0f32, f32::max);
            let top = longest.max(1000.0 / 30.0);
            let bars = pooled
                .iter()
                .map(|&ms| {
                    let tone = if ms > threshold { Tone::Fixed } else { Tone::Value };
                    ((ms / top * 255.0).clamp(0.0, 255.0) as u8, tone)
                })
                .collect();
            rows.push(Row {
                band: Band::Bars(bars),
                spans: Vec::new(),
            });
            // The last minute's frames: the slowest hundredth and the
            // slowest thousandth of them, each as the mean of those
            // frames' times (at least one frame), and the longest.
            if let Some([one, tenth, longest]) = super::frame_lows(self.minute.iter().copied()) {
                rows.push(line(larp_core::i18n::text("perf.1pct_low"), rate_and_time(one), Tone::Value));
                rows.push(line(larp_core::i18n::text("perf.01pct_low"), rate_and_time(tenth), Tone::Value));
                rows.push(line(larp_core::i18n::text("perf.longest"), rate_and_time(longest), Tone::Dim));
            } else {
                for key in ["perf.1pct_low", "perf.01pct_low", "perf.longest"] {
                    rows.push(line(larp_core::i18n::text(key), "-", Tone::Dim));
                }
            }
            // The card's last second, from the frame line.
            let [busy, copied] =
                [&BUSY, &COPIED].map(|v| f32::from_bits(v.load(Ordering::Relaxed)));
            if !copied.is_nan() {
                let busy = if busy.is_nan() {
                    "-".to_owned()
                } else {
                    format!("{busy:.0}%")
                };
                rows.push(line(
                    "GPU",
                    format!("{busy}  {copied:.0} MB/frame"),
                    Tone::Value,
                ));
            }
            if let Some((own, pc, busiest)) = super::cpu_percent() {
                let tone = if pc >= 90.0 { Tone::Fixed } else { Tone::Value };
                rows.push(line("CPU", format!("{own:.0}%  PC {pc:.0}%"), tone));
                if let Some(busiest) = busiest {
                    let tone = if busiest >= 90.0 { Tone::Fixed } else { Tone::Value };
                    rows.push(line("busiest thread", format!("{busiest:.0}%"), tone));
                } else {
                    rows.push(line("busiest thread", "-", Tone::Dim));
                }
            }
            // Memory: the process's committed private memory, labelled
            // Commit, not RAM: it counts pages committed whether in the PC's
            // physical memory or not, so it reads above the resident figure
            // (`crate::host::private_bytes`: one counter, no walk of the
            // working set on the present thread); the card's own memory in
            // use, the target the layer aims to stay under
            // (`crate::cardmem`) and the budget, then that memory by the
            // layer's pools ([`memory`]); and the PC's memory shared with
            // the card once it is used.
            rows.push(line("Commit", format!("{:.1} GB", gb(crate::host::private_bytes())), Tone::Value));
            if let Some(g) = crate::host::host().and_then(|h| h.video_memory_groups()) {
                let over = |group: [u64; 4]| if group[1] > group[0] { Tone::Fixed } else { Tone::Value };
                let target = crate::cardmem::figures().map_or(g[0][0], |f| f.target());
                rows.push(line("VRAM", format!("{:.1} / {:.1} / {:.1} GB", gb(g[0][1]), gb(target), gb(g[0][0])), over(g[0])));
                memory(&mut rows, g[0][0], g[0][1]);
                if g[1][1] >= 1 << 29 {
                    rows.push(line(
                        larp_core::i18n::text("perf.shared"),
                        format!("{:.1} / {:.1} GB", gb(g[1][1]), gb(g[1][0])),
                        over(g[1]),
                    ));
                }
            }
            // Host pipelines made and loaded so far; and, while any is being
            // made, those being made now and those queued behind them (the
            // queue's count holds both).
            let [made, loaded, making, waiting] = crate::pipeline::host_counts();
            rows.push(line(larp_core::i18n::text("perf.pipelines"), format!("{}", made + loaded), Tone::Value));
            if waiting > 0 {
                let queued = waiting.saturating_sub(making);
                rows.push(line(
                    larp_core::i18n::text("perf.compiling"),
                    larp_core::i18n::format("perf.compiling_detail", &[&making, &queued]),
                    Tone::Fixed,
                ));
            }
            Panel { columns: COLUMNS, rows }
        }
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn twelve_second_mean_pooling_smooths_jitter_and_keeps_spikes() {
            let mut frames = VecDeque::new();
            for i in 0..960 {
                frames.push_back(if i % 4 == 0 { 24.0 } else { 8.0 });
            }
            frames[0] = 41.7;
            frames[302] = 35.0;
            frames[959] = 37.0;
            let (pooled, threshold) = pool_graph(&frames, 60);
            assert_eq!(pooled.len(), 60);
            assert_eq!(threshold, 30.0);
            assert_eq!(pooled[0], 41.7);
            assert_eq!(pooled[59], 37.0);
            assert!(pooled.contains(&35.0));
            assert!((pooled[5] - 12.0).abs() < 1.5, "got {}", pooled[5]);
        }
    }
}
