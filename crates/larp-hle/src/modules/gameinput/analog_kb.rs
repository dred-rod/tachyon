//! Native Hall-Effect magnetic keyboard analog driving for MCHOSE Ace 68 GT
//! (`VID 0x3837 / PID 0x3007`, M HUB `MI_01` 65-byte HID interface).
//!
//! Reads real-time millimeter travel (`0xA0` HID reports, `depth / max`) on a
//! dedicated background thread and exposes lock-free `(gas, brake, steer)` axes
//! strictly while in the driver's seat of a vehicle (`mouse.rs`). On foot,
//! `WASD` remain 100% normal digital keys.
//!
//! Environment variables:
//! - `LARP_ANALOG_KB=0|off`: disable analog keyboard reader (default: on).
//! - `LARP_ANALOG_STEER=0|off`: keep digital A/D steering while keeping analog W/S gas/brake.
//! - `LARP_ANALOG_DEADZONE=<0.0..0.3>`: travel deadzone (default: `0.03`).

use std::sync::OnceLock;
use std::sync::atomic::{AtomicBool, AtomicU32, Ordering};

/// USB HID Usage IDs (Keyboard/Keypad page 0x07).
const HID_A: u8 = 0x04;
const HID_D: u8 = 0x07;
const HID_S: u8 = 0x16;
const HID_W: u8 = 0x1A;

/// MCHOSE Ace 68 GT (`VID 3837 / PID 3007`).
const MCHOSE_VID: u16 = 0x3837;
const MCHOSE_ACE68GT_PID: u16 = 0x3007;

static STARTED: AtomicBool = AtomicBool::new(false);
static SAW_SIGNAL: AtomicBool = AtomicBool::new(false);
static VAL_W: AtomicU32 = AtomicU32::new(0);
static VAL_S: AtomicU32 = AtomicU32::new(0);
static VAL_A: AtomicU32 = AtomicU32::new(0);
static VAL_D: AtomicU32 = AtomicU32::new(0);
static LIVE_ENABLED: AtomicBool = AtomicBool::new(true);
static LIVE_STEER: AtomicBool = AtomicBool::new(true);
static DEADZONE: AtomicU32 = AtomicU32::new(0);
static SATURATION: AtomicU32 = AtomicU32::new(0);
static GAS_CURVE: AtomicU32 = AtomicU32::new(0);
static BRAKE_CURVE: AtomicU32 = AtomicU32::new(0);
static STEER_CURVE: AtomicU32 = AtomicU32::new(0);
static INIT: OnceLock<()> = OnceLock::new();

fn off_env(var: &str) -> bool {
    std::env::var(var).is_ok_and(|v| matches!(v.trim().to_ascii_lowercase().as_str(), "0" | "off" | "false" | "no"))
}

fn init_defaults() {
    INIT.get_or_init(|| {
        LIVE_ENABLED.store(!off_env("LARP_ANALOG_KB"), Ordering::Relaxed);
        LIVE_STEER.store(!off_env("LARP_ANALOG_STEER"), Ordering::Relaxed);
        DEADZONE.store(env_f32("LARP_ANALOG_DEADZONE", 0.04, 0.0, 0.3).to_bits(), Ordering::Relaxed);
        SATURATION.store(env_f32("LARP_ANALOG_SATURATION", 0.94, 0.5, 1.0).to_bits(), Ordering::Relaxed);
        GAS_CURVE.store(env_f32("LARP_ANALOG_GAS_CURVE", 1.65, 0.5, 4.0).to_bits(), Ordering::Relaxed);
        BRAKE_CURVE.store(env_f32("LARP_ANALOG_BRAKE_CURVE", 1.50, 0.5, 4.0).to_bits(), Ordering::Relaxed);
        STEER_CURVE.store(env_f32("LARP_ANALOG_STEER_CURVE", 1.80, 0.5, 4.0).to_bits(), Ordering::Relaxed);
    });
}

pub(crate) fn enabled() -> bool {
    init_defaults();
    LIVE_ENABLED.load(Ordering::Relaxed)
}

pub(crate) fn steer_enabled() -> bool {
    init_defaults();
    LIVE_STEER.load(Ordering::Relaxed)
}

fn env_f32(var: &str, default: f32, min: f32, max: f32) -> f32 {
    std::env::var(var)
        .ok()
        .and_then(|v| v.trim().parse::<f32>().ok())
        .filter(|v| v.is_finite())
        .map(|v| v.clamp(min, max))
        .unwrap_or(default)
}

pub(crate) fn deadzone() -> f32 {
    init_defaults();
    f32::from_bits(DEADZONE.load(Ordering::Relaxed))
}

fn saturation() -> f32 {
    init_defaults();
    f32::from_bits(SATURATION.load(Ordering::Relaxed))
}

pub(crate) fn gas_curve() -> f32 {
    init_defaults();
    f32::from_bits(GAS_CURVE.load(Ordering::Relaxed))
}

pub(crate) fn brake_curve() -> f32 {
    init_defaults();
    f32::from_bits(BRAKE_CURVE.load(Ordering::Relaxed))
}

pub(crate) fn steer_curve() -> f32 {
    init_defaults();
    f32::from_bits(STEER_CURVE.load(Ordering::Relaxed))
}

pub(crate) fn set_enabled(on: bool) {
    init_defaults();
    LIVE_ENABLED.store(on, Ordering::Relaxed);
}

pub(crate) fn set_steer_enabled(on: bool) {
    init_defaults();
    LIVE_STEER.store(on, Ordering::Relaxed);
}

pub(crate) fn set_deadzone(v: f32) {
    init_defaults();
    DEADZONE.store(v.clamp(0.0, 0.3).to_bits(), Ordering::Relaxed);
}

pub(crate) fn set_gas_curve(v: f32) {
    init_defaults();
    GAS_CURVE.store(v.clamp(0.5, 4.0).to_bits(), Ordering::Relaxed);
}

pub(crate) fn set_brake_curve(v: f32) {
    init_defaults();
    BRAKE_CURVE.store(v.clamp(0.5, 4.0).to_bits(), Ordering::Relaxed);
}

pub(crate) fn set_steer_curve(v: f32) {
    init_defaults();
    STEER_CURVE.store(v.clamp(0.5, 4.0).to_bits(), Ordering::Relaxed);
}

fn shape_curved(raw: f32, dz: f32, sat: f32, exp: f32) -> f32 {
    if !raw.is_finite() || raw <= dz {
        return 0.0;
    }
    let span = (sat - dz).max(0.05);
    let norm = ((raw - dz) / span).clamp(0.0, 1.0);
    if (exp - 1.0).abs() < 1e-3 {
        norm
    } else {
        norm.powf(exp)
    }
}

#[inline]
fn mhub_checksum(p: &[u8; 64]) -> u8 {
    let len = p[4] as usize;
    if len > 56 {
        return 0;
    }
    let mut sum: u32 = p[4] as u32;
    for &b in &p[5..8 + len] {
        sum = sum.wrapping_add(b as u32);
    }
    sum as u8
}

#[inline]
fn build_read_req(op: u8, offset: u8, size: u8) -> [u8; 65] {
    let mut p = [0u8; 64];
    p[0] = 0x55;
    p[1] = op;
    p[4] = size;
    p[5] = offset;
    p[3] = mhub_checksum(&p);
    let mut out = [0u8; 65];
    out[1..65].copy_from_slice(&p);
    out
}

#[inline]
fn build_flag_write(profile: usize, prev: u8) -> [u8; 65] {
    let mut p = [0u8; 64];
    p[0] = 0x55;
    p[1] = 6; // WriteSettingsOp
    p[4] = 1;
    p[5] = (profile * 64 + 7) as u8;
    p[8] = prev | 8; // enable A0 travel streaming bit
    p[3] = mhub_checksum(&p);
    let mut out = [0u8; 65];
    out[1..65].copy_from_slice(&p);
    out
}

/// Decodes a 64-byte MCHOSE M HUB `0xA0` travel report into `(hid_usage, ratio)`.
#[inline]
fn decode_a0(p: &[u8; 64]) -> Option<(u8, f32)> {
    if p[0] != 0xA0 || p[1] != 0x10 || p[2] != 0 {
        return None;
    }
    let hid = p[3];
    if !(4..=0x73).contains(&hid) {
        return None;
    }
    let depth = u16::from_be_bytes([p[6], p[7]]);
    let maximum = u16::from_be_bytes([p[14], p[15]]);
    if !(200..=600).contains(&maximum) || depth > maximum {
        return None;
    }
    Some((hid, (depth as f32 / maximum as f32).clamp(0.0, 1.0)))
}

#[inline]
fn store_key(hid: u8, ratio: f32) {
    let bits = ratio.to_bits();
    match hid {
        HID_W => VAL_W.store(bits, Ordering::Relaxed),
        HID_S => VAL_S.store(bits, Ordering::Relaxed),
        HID_A => VAL_A.store(bits, Ordering::Relaxed),
        HID_D => VAL_D.store(bits, Ordering::Relaxed),
        _ => {}
    }
}

#[cfg(windows)]
fn open_mchose_hid() -> Option<windows_sys::Win32::Foundation::HANDLE> {
    use windows_sys::Win32::Devices::DeviceAndDriverInstallation::{
        DIGCF_DEVICEINTERFACE, DIGCF_PRESENT, SP_DEVICE_INTERFACE_DATA,
        SP_DEVICE_INTERFACE_DETAIL_DATA_W, SetupDiDestroyDeviceInfoList,
        SetupDiEnumDeviceInterfaces, SetupDiGetClassDevsW, SetupDiGetDeviceInterfaceDetailW,
    };
    use windows_sys::Win32::Devices::HumanInterfaceDevice::{
        HIDD_ATTRIBUTES, HIDP_CAPS, HidD_FreePreparsedData, HidD_GetAttributes, HidD_GetHidGuid,
        HidD_GetPreparsedData, HidP_GetCaps,
    };
    use windows_sys::Win32::Foundation::{
        CloseHandle, GENERIC_READ, GENERIC_WRITE, INVALID_HANDLE_VALUE,
    };
    use windows_sys::Win32::Storage::FileSystem::{
        CreateFileW, FILE_SHARE_READ, FILE_SHARE_WRITE, OPEN_EXISTING,
    };

    unsafe {
        let mut guid = std::mem::zeroed();
        HidD_GetHidGuid(&mut guid);
        let set = SetupDiGetClassDevsW(
            &guid,
            std::ptr::null(),
            std::ptr::null_mut(),
            DIGCF_PRESENT | DIGCF_DEVICEINTERFACE,
        );
        if set == -1 {
            return None;
        }
        let mut found = None;
        let mut index = 0u32;
        loop {
            let mut iface: SP_DEVICE_INTERFACE_DATA = std::mem::zeroed();
            iface.cbSize = size_of::<SP_DEVICE_INTERFACE_DATA>() as u32;
            if SetupDiEnumDeviceInterfaces(set, std::ptr::null(), &guid, index, &mut iface) == 0 {
                break;
            }
            index += 1;
            let mut req_len = 0u32;
            SetupDiGetDeviceInterfaceDetailW(
                set,
                &iface,
                std::ptr::null_mut(),
                0,
                &mut req_len,
                std::ptr::null_mut(),
            );
            if req_len < size_of::<SP_DEVICE_INTERFACE_DETAIL_DATA_W>() as u32 {
                continue;
            }
            let mut buf = vec![0u8; req_len as usize];
            let detail = buf.as_mut_ptr().cast::<SP_DEVICE_INTERFACE_DETAIL_DATA_W>();
            (*detail).cbSize = size_of::<SP_DEVICE_INTERFACE_DETAIL_DATA_W>() as u32;
            if SetupDiGetDeviceInterfaceDetailW(
                set,
                &iface,
                detail,
                req_len,
                std::ptr::null_mut(),
                std::ptr::null_mut(),
            ) == 0
            {
                continue;
            }
            let path_ptr = std::ptr::addr_of!((*detail).DevicePath).cast::<u16>();
            let handle = CreateFileW(
                path_ptr,
                GENERIC_READ | GENERIC_WRITE,
                FILE_SHARE_READ | FILE_SHARE_WRITE,
                std::ptr::null(),
                OPEN_EXISTING,
                0,
                std::ptr::null_mut(),
            );
            if handle == INVALID_HANDLE_VALUE {
                continue;
            }
            let mut attrs: HIDD_ATTRIBUTES = std::mem::zeroed();
            attrs.Size = size_of::<HIDD_ATTRIBUTES>() as u32;
            let mut ok = false;
            if HidD_GetAttributes(handle, &mut attrs)
                && attrs.VendorID == MCHOSE_VID
                && attrs.ProductID == MCHOSE_ACE68GT_PID
            {
                let mut preparsed = 0isize;
                if HidD_GetPreparsedData(handle, &mut preparsed) {
                    let mut caps: HIDP_CAPS = std::mem::zeroed();
                    if HidP_GetCaps(preparsed, &mut caps) >= 0
                        && caps.UsagePage == 1
                        && caps.Usage == 0
                        && caps.InputReportByteLength == 65
                        && caps.OutputReportByteLength == 65
                    {
                        ok = true;
                    }
                    HidD_FreePreparsedData(preparsed);
                }
            }
            if ok {
                found = Some(handle);
                break;
            }
            CloseHandle(handle);
        }
        SetupDiDestroyDeviceInfoList(set);
        found
    }
}

#[cfg(windows)]
fn exchange_reply(
    handle: windows_sys::Win32::Foundation::HANDLE,
    req: &[u8; 65],
    expected_op: u8,
) -> Option<[u8; 64]> {
    use windows_sys::Win32::Storage::FileSystem::{ReadFile, WriteFile};
    let mut written = 0u32;
    unsafe {
        if WriteFile(handle, req.as_ptr(), 65, &mut written, std::ptr::null_mut()) == 0 || written != 65 {
            return None;
        }
        for _ in 0..32 {
            let mut buf = [0u8; 65];
            let mut read = 0u32;
            if ReadFile(handle, buf.as_mut_ptr(), 65, &mut read, std::ptr::null_mut()) == 0 || read < 65 {
                return None;
            }
            let mut p = [0u8; 64];
            p.copy_from_slice(&buf[1..65]);
            if p[0] == 0xA0 {
                if let Some((hid, ratio)) = decode_a0(&p) {
                    store_key(hid, ratio);
                    SAW_SIGNAL.store(true, Ordering::Release);
                }
                continue;
            }
            if p[0] == 0xAA && p[1] == expected_op && p[2] == 0 && p[3] == mhub_checksum(&p) {
                return Some(p);
            }
        }
    }
    None
}

#[cfg(windows)]
fn enable_a0_streaming(handle: windows_sys::Win32::Foundation::HANDLE) {
    // 1. Read 8-byte profile base (op=4, offset=0, size=8).
    let Some(base_rep) = exchange_reply(handle, &build_read_req(4, 0, 8), 4) else {
        return;
    };
    let base = &base_rep[8..16];
    if base[6] != 0xAA || base[7] != 0xBB {
        return;
    }
    let current = if base[0] <= 3 { base[0] as usize } else { 0 };
    let selected = base[2 + current];
    let profile = if selected <= 3 { selected as usize } else { 0 };

    // 2. Read 256-byte settings area (op=5, 5 chunks of up to 56 bytes).
    let mut settings = [0u8; 256];
    let mut off = 0usize;
    while off < 256 {
        let chunk = (256 - off).min(56);
        let Some(rep) = exchange_reply(handle, &build_read_req(5, off as u8, chunk as u8), 5) else {
            return;
        };
        settings[off..off + chunk].copy_from_slice(&rep[8..8 + chunk]);
        off += chunk;
    }
    if settings[profile * 64 + 2] != 0xAA || settings[profile * 64 + 3] != 0xBB {
        return;
    }
    let flag_off = profile * 64 + 7;
    if (settings[flag_off] & 8) != 0 {
        tracing::info!(profile, "analog_kb: MCHOSE ace68gt A0 travel streaming already enabled");
        return;
    }
    // Never write if the firmware's factory reboot bit is armed.
    if (settings[0] & 1) != 0 {
        tracing::warn!("analog_kb: MCHOSE ace68gt reboot bit armed, skipping flag write");
        return;
    }
    let req = build_flag_write(profile, settings[flag_off]);
    let _ = exchange_reply(handle, &req, 6);
    tracing::info!(profile, "analog_kb: enabled MCHOSE ace68gt A0 travel streaming");
}

#[cfg(windows)]
fn worker_loop() {
    use windows_sys::Win32::Foundation::CloseHandle;
    use windows_sys::Win32::Storage::FileSystem::ReadFile;

    let Some(handle) = open_mchose_hid() else {
        tracing::info!("analog_kb: MCHOSE ace68gt (3837:3007 MI_01) not found; using digital WASD");
        return;
    };
    tracing::info!(
        steer = steer_enabled(),
        deadzone = deadzone(),
        "analog_kb: opened MCHOSE ace68gt HID (3837:3007 MI_01) for native analog driving"
    );
    enable_a0_streaming(handle);
    let mut logged_signal = SAW_SIGNAL.load(Ordering::Relaxed);
    let mut buf = [0u8; 65];
    loop {
        let mut read = 0u32;
        // SAFETY: valid open HID handle and 65-byte buffer.
        let ok = unsafe { ReadFile(handle, buf.as_mut_ptr(), 65, &mut read, std::ptr::null_mut()) };
        if ok == 0 {
            tracing::warn!("analog_kb: MCHOSE HID ReadFile ended; reverting to digital WASD");
            SAW_SIGNAL.store(false, Ordering::Release);
            break;
        }
        if read >= 65 && buf[1] == 0xA0 {
            let mut p = [0u8; 64];
            p.copy_from_slice(&buf[1..65]);
            if let Some((hid, ratio)) = decode_a0(&p) {
                store_key(hid, ratio);
                if !logged_signal {
                    logged_signal = true;
                    SAW_SIGNAL.store(true, Ordering::Release);
                    tracing::info!(hid, ratio, "analog_kb: live MCHOSE millimeter signal confirmed — analog driving active!");
                }
            }
        }
    }
    unsafe { CloseHandle(handle) };
}

#[cfg(not(windows))]
fn worker_loop() {}

/// Starts background HID reader once (non-blocking).
pub(super) fn ensure_started() {
    if !enabled() {
        return;
    }
    if STARTED.swap(true, Ordering::AcqRel) {
        return;
    }
    let _ = std::thread::Builder::new()
        .name("larp-analog-kb".into())
        .spawn(worker_loop);
}

#[inline]
fn shape(raw: f32, dz: f32) -> f32 {
    if !raw.is_finite() || raw <= dz {
        0.0
    } else {
        ((raw - dz) / (1.0 - dz)).clamp(0.0, 1.0)
    }
}

/// Reads `(gas, brake, steer_opt)` for vehicle driving when the MCHOSE analog
/// keyboard is actively streaming millimeter travel. Returns `None` otherwise so
/// digital WASD driving always works as a seamless fallback.
pub(super) fn read_driving_axes() -> Option<(f32, f32, Option<f32>)> {
    if !enabled() {
        return None;
    }
    ensure_started();
    if !SAW_SIGNAL.load(Ordering::Relaxed) {
        return None;
    }
    let dz = deadzone();
    let sat = saturation();
    let w = f32::from_bits(VAL_W.load(Ordering::Relaxed));
    let s = f32::from_bits(VAL_S.load(Ordering::Relaxed));
    let gas = shape_curved(w, dz, sat, gas_curve());
    let brake = shape_curved(s, dz, sat, brake_curve());
    let steer = if steer_enabled() {
        let a = f32::from_bits(VAL_A.load(Ordering::Relaxed));
        let d = f32::from_bits(VAL_D.load(Ordering::Relaxed));
        let sc = steer_curve();
        Some((shape_curved(d, dz, sat, sc) - shape_curved(a, dz, sat, sc)).clamp(-1.0, 1.0))
    } else {
        None
    };
    Some((gas, brake, steer))
}

#[cfg(test)]
mod tests {
    use super::{HID_W, decode_a0, mhub_checksum, shape};

    #[test]
    fn deadzone_and_clamping_work() {
        assert_eq!(shape(-0.5, 0.03), 0.0);
        assert_eq!(shape(0.0, 0.03), 0.0);
        assert_eq!(shape(0.03, 0.03), 0.0);
        assert!((shape(0.515, 0.03) - 0.5).abs() < 1e-4);
        assert_eq!(shape(1.0, 0.03), 1.0);
        assert_eq!(shape(1.5, 0.03), 1.0);
        assert_eq!(shape(f32::NAN, 0.03), 0.0);
    }

    #[test]
    fn mchose_a0_decode_and_checksum() {
        let mut p = [0u8; 64];
        p[0] = 0xA0;
        p[1] = 0x10;
        p[2] = 0x00;
        p[3] = HID_W;
        // depth = 170, max = 340 -> 0.5
        p[6..8].copy_from_slice(&170u16.to_be_bytes());
        p[14..16].copy_from_slice(&340u16.to_be_bytes());
        let (hid, ratio) = decode_a0(&p).expect("valid A0 packet");
        assert_eq!(hid, HID_W);
        assert!((ratio - 0.5).abs() < 1e-4);

        let mut req = [0u8; 64];
        req[0] = 0x55;
        req[1] = 4;
        req[4] = 8;
        req[5] = 0;
        assert_eq!(mhub_checksum(&req), 8);
    }
}
