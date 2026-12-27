use std::collections::HashMap;
use std::fs;
use std::path::{Path, PathBuf};
use std::process::{Child, Command, Stdio};

use anyhow::Context;

/// Remove leftover `.exe.old` from a previous native self-update.
/// Must be called AFTER `ensure_single_instance()` so a second instance never
/// deletes a backup while the primary instance is still running.
pub(crate) fn cleanup_old_exe() {
    if let Ok(cur_exe) = std::env::current_exe() {
        let mut old_name = cur_exe.file_name().unwrap_or_default().to_os_string();
        old_name.push(".old");
        let old_exe = cur_exe.with_file_name(old_name);
        if old_exe.is_file() {
            let _ = fs::remove_file(&old_exe);
        }
    }
}

fn is_preserved_config(name: &std::ffi::OsStr) -> bool {
    matches!(
        name.to_string_lossy().to_ascii_lowercase().as_str(),
        "launcher.ini" | "options.ini" | "controls.ini" | "bindings.ini"
    )
}

enum RollbackEntry {
    Created(PathBuf),
    Replaced { target: PathBuf, backup: PathBuf },
}

fn rollback_staged_changes(
    entries: Vec<RollbackEntry>,
    cur_exe: &Path,
    old_exe: &Path,
    backup_dir: &Path,
) {
    for entry in entries.into_iter().rev() {
        match entry {
            RollbackEntry::Created(target) => {
                let _ = fs::remove_file(&target);
            }
            RollbackEntry::Replaced { target, backup } => {
                if let Some(parent) = target.parent() {
                    let _ = fs::create_dir_all(parent);
                }
                let _ = fs::copy(&backup, &target);
            }
        }
    }
    if old_exe.exists() {
        let _ = fs::remove_file(cur_exe);
        let _ = fs::rename(old_exe, cur_exe);
    }
    let _ = fs::remove_dir_all(backup_dir);
}

fn verify_staged_dir(staged_dir: &Path, cur_exe: &Path) -> anyhow::Result<()> {
    anyhow::ensure!(
        staged_dir.is_dir(),
        "Папка обновления не найдена: {}",
        staged_dir.display()
    );
    let exe_name = cur_exe
        .file_name()
        .unwrap_or_else(|| std::ffi::OsStr::new("TachyonLauncher.exe"));
    let staged_exe = staged_dir.join(exe_name);
    let meta = fs::metadata(&staged_exe).with_context(|| {
        format!(
            "В обновлении отсутствует исполняемый файл {}",
            staged_exe.display()
        )
    })?;
    anyhow::ensure!(
        meta.is_file() && meta.len() > 0,
        "Повреждённый исполняемый файл обновления: {}",
        staged_exe.display()
    );
    Ok(())
}

fn copy_staged_with_journal(
    src: &Path,
    dst: &Path,
    backup_root: &Path,
    rel: &Path,
    journal: &mut Vec<RollbackEntry>,
) -> std::io::Result<()> {
    fs::create_dir_all(dst)?;
    for entry in fs::read_dir(src)? {
        let entry = entry?;
        let p = entry.path();
        let name = entry.file_name();
        let target = dst.join(&name);
        let child_rel = rel.join(&name);
        if p.is_dir() {
            copy_staged_with_journal(&p, &target, backup_root, &child_rel, journal)?;
        } else {
            if is_preserved_config(&name) && target.exists() {
                continue;
            }
            if target.exists() {
                let backup_path = backup_root.join(&child_rel);
                if let Some(parent) = backup_path.parent() {
                    fs::create_dir_all(parent)?;
                }
                fs::copy(&target, &backup_path)?;
                journal.push(RollbackEntry::Replaced {
                    target: target.clone(),
                    backup: backup_path,
                });
            } else {
                journal.push(RollbackEntry::Created(target.clone()));
            }
            fs::copy(&p, &target)?;
        }
    }
    Ok(())
}

pub(crate) fn apply_update_with_spawner<F>(
    root: &Path,
    staged_dir: &Path,
    tmp_dir: &Path,
    cur_exe: &Path,
    spawn_fn: F,
) -> anyhow::Result<()>
where
    F: FnOnce(&Path) -> anyhow::Result<()>,
{
    verify_staged_dir(staged_dir, cur_exe)?;

    let mut old_name = cur_exe.file_name().unwrap_or_default().to_os_string();
    old_name.push(".old");
    let old_exe = cur_exe.with_file_name(old_name);
    let _ = fs::remove_file(&old_exe);

    let backup_dir = tmp_dir.join("_rollback_backup");
    let _ = fs::remove_dir_all(&backup_dir);
    fs::create_dir_all(&backup_dir)?;

    if cur_exe.exists() {
        fs::rename(cur_exe, &old_exe)
            .with_context(|| format!("Failed to rename running exe {}", cur_exe.display()))?;
    }

    let mut journal = Vec::new();
    if let Err(e) = copy_staged_with_journal(staged_dir, root, &backup_dir, Path::new(""), &mut journal) {
        rollback_staged_changes(journal, cur_exe, &old_exe, &backup_dir);
        return Err(e.into());
    }

    if let Err(e) = spawn_fn(cur_exe) {
        rollback_staged_changes(journal, cur_exe, &old_exe, &backup_dir);
        return Err(e);
    }

    let _ = fs::remove_dir_all(tmp_dir);
    Ok(())
}

/// Apply a staged launcher update transactionally without spawning PowerShell.
pub(crate) fn apply_update_native(
    root: &Path,
    staged_dir: &Path,
    tmp_dir: &Path,
    cur_exe: &Path,
) -> anyhow::Result<()> {
    apply_update_with_spawner(root, staged_dir, tmp_dir, cur_exe, |exe| {
        Command::new(exe).arg("--post-update").spawn()?;
        Ok(())
    })?;
    std::process::exit(0);
}

/// Create `%USERPROFILE%\Desktop\Tachyon Launcher.lnk` using Windows Shell COM directly.
#[cfg(windows)]
pub(crate) fn create_desktop_shortcut_native(exe: &Path, working_dir: &Path) -> anyhow::Result<()> {
    use windows::Win32::System::Com::{
        CLSCTX_INPROC_SERVER, COINIT_APARTMENTTHREADED, CoCreateInstance, CoInitializeEx,
        CoUninitialize, IPersistFile,
    };
    use windows::Win32::UI::Shell::{IShellLinkW, ShellLink};
    use windows::core::{HSTRING, Interface, PCWSTR};

    let desktop = std::env::var_os("USERPROFILE")
        .map(|p| PathBuf::from(p).join("Desktop"))
        .context("USERPROFILE not set")?;
    fs::create_dir_all(&desktop)?;
    let lnk_path = desktop.join("Tachyon Launcher.lnk");

    unsafe {
        let hr = CoInitializeEx(None, COINIT_APARTMENTTHREADED);
        let did_init = hr.is_ok();
        let res = (|| -> anyhow::Result<()> {
            let link: IShellLinkW = CoCreateInstance(&ShellLink, None, CLSCTX_INPROC_SERVER)?;
            let exe_h = HSTRING::from(exe.as_os_str());
            let wd_h = HSTRING::from(working_dir.as_os_str());
            let lnk_h = HSTRING::from(lnk_path.as_os_str());
            link.SetPath(PCWSTR(exe_h.as_ptr()))?;
            link.SetWorkingDirectory(PCWSTR(wd_h.as_ptr()))?;
            let pf: IPersistFile = link.cast()?;
            pf.Save(PCWSTR(lnk_h.as_ptr()), true)?;
            Ok(())
        })();
        if did_init {
            CoUninitialize();
        }
        res
    }
}

#[cfg(not(windows))]
pub(crate) fn create_desktop_shortcut_native(_exe: &Path, _working_dir: &Path) -> anyhow::Result<()> {
    Ok(())
}

fn read_ini_map(path: &Path) -> HashMap<String, String> {
    let mut map = HashMap::new();
    let Ok(text) = fs::read_to_string(path) else {
        return map;
    };
    for raw in text.lines() {
        let line = raw.trim();
        if line.is_empty() || line.starts_with(';') || line.starts_with('#') {
            continue;
        }
        if let Some((k, v)) = line.split_once('=') {
            let k = k.trim();
            if !k.is_empty() {
                map.insert(k.to_string(), v.trim().to_string());
            }
        }
    }
    map
}

fn dir_has_dxil(dir: &Path) -> bool {
    let Ok(entries) = fs::read_dir(dir) else {
        return false;
    };
    for entry in entries.flatten() {
        let p = entry.path();
        if p.is_file() && p.extension().is_some_and(|e| e.eq_ignore_ascii_case("dxil")) {
            return true;
        }
    }
    false
}

fn resolve_title_exe_in_dir(game_dir: &Path) -> PathBuf {
    let scarlett = game_dir.join("game_scarlett_master.exe");
    if scarlett.is_file() {
        return scarlett;
    }
    if let Ok(cfg) = fs::read_to_string(game_dir.join("MicrosoftGame.config")) {
        for part in cfg.split("<Executable").skip(1) {
            let tag = part.split('>').next().unwrap_or("");
            if let Some(after) = tag.split("Name=\"").nth(1)
                && let Some(exe_name) = after.split('"').next()
                && !exe_name.is_empty()
            {
                let candidate = game_dir.join(exe_name);
                if candidate.is_file() {
                    return candidate;
                }
            }
        }
    }
    if let Ok(entries) = fs::read_dir(game_dir) {
        for entry in entries.flatten() {
            let p = entry.path();
            if p.is_file() && p.extension().is_some_and(|e| e.eq_ignore_ascii_case("exe")) {
                return p;
            }
        }
    }
    game_dir.to_path_buf()
}

fn resolve_game_title(root: &Path, opts: &HashMap<String, String>) -> anyhow::Result<PathBuf> {
    let from_file = fs::read_to_string(root.join("game-dir.txt"))
        .ok()
        .and_then(|s| s.lines().next().map(|l| l.trim().to_string()))
        .filter(|s| !s.is_empty());
    let from_opts = opts
        .get("game_path")
        .map(|s| s.trim().to_string())
        .filter(|s| !s.is_empty());
    let raw = from_file
        .or(from_opts)
        .context("Путь к игре не задан в game-dir.txt (выберите папку игры на вкладке Настройка)")?;
    let p = PathBuf::from(&raw);
    anyhow::ensure!(p.exists(), "Папка или файл игры не найдены: {}", p.display());
    if p.is_dir() {
        Ok(resolve_title_exe_in_dir(&p))
    } else {
        Ok(p)
    }
}

#[derive(Debug, Clone, Default)]
pub(crate) struct HardwareInfo {
    pub gpu_name: String,
    pub vendor_id: u32,
    pub vram_mb: u64,
    pub ram_mb: u64,
}

impl HardwareInfo {
    pub(crate) fn is_amd(&self) -> bool {
        if self.vendor_id == 0x1002 {
            return true;
        }
        let u = self.gpu_name.to_ascii_uppercase();
        u.contains("AMD") || u.contains("ATI") || u.contains("RADEON")
    }

    pub(crate) fn is_nvidia_or_intel(&self) -> bool {
        if matches!(self.vendor_id, 0x10DE | 0x8086) {
            return true;
        }
        let u = self.gpu_name.to_ascii_uppercase();
        u.contains("NVIDIA") || u.contains("GEFORCE") || u.contains("INTEL")
    }

    pub(crate) fn is_rtx_50xx(&self) -> bool {
        let u = self.gpu_name.to_ascii_uppercase();
        u.contains("RTX 50") || u.contains("RTX50")
    }
}

#[cfg(windows)]
fn detect_ram_mb() -> u64 {
    #[repr(C)]
    #[allow(non_snake_case)]
    struct MEMORYSTATUSEX {
        dwLength: u32,
        dwMemoryLoad: u32,
        ullTotalPhys: u64,
        ullAvailPhys: u64,
        ullTotalPageFile: u64,
        ullAvailPageFile: u64,
        ullTotalVirtual: u64,
        ullAvailVirtual: u64,
        ullAvailExtendedVirtual: u64,
    }
    #[link(name = "kernel32")]
    unsafe extern "system" {
        fn GlobalMemoryStatusEx(lpBuffer: *mut MEMORYSTATUSEX) -> i32;
    }
    let mut mem = MEMORYSTATUSEX {
        dwLength: std::mem::size_of::<MEMORYSTATUSEX>() as u32,
        dwMemoryLoad: 0,
        ullTotalPhys: 0,
        ullAvailPhys: 0,
        ullTotalPageFile: 0,
        ullAvailPageFile: 0,
        ullTotalVirtual: 0,
        ullAvailVirtual: 0,
        ullAvailExtendedVirtual: 0,
    };
    unsafe {
        if GlobalMemoryStatusEx(&mut mem) != 0 {
            return mem.ullTotalPhys / (1024 * 1024);
        }
    }
    0
}

#[cfg(windows)]
pub(crate) fn detect_hardware_info() -> HardwareInfo {
    use windows::Win32::Graphics::Dxgi::{CreateDXGIFactory1, IDXGIFactory1};
    let mut best: Option<(String, u32, u64)> = None;
    unsafe {
        if let Ok(factory) = CreateDXGIFactory1::<IDXGIFactory1>() {
            let mut i = 0;
            while let Ok(adapter) = factory.EnumAdapters1(i) {
                i += 1;
                if let Ok(desc) = adapter.GetDesc1() {
                    if desc.VendorId == 0x1414 {
                        continue;
                    }
                    let vram_mb = (desc.DedicatedVideoMemory as u64) / (1024 * 1024);
                    let len = desc
                        .Description
                        .iter()
                        .position(|&c| c == 0)
                        .unwrap_or(desc.Description.len());
                    let name = String::from_utf16_lossy(&desc.Description[..len]).trim().to_string();
                    if best.as_ref().is_none_or(|(_, _, bv)| vram_mb > *bv) {
                        best = Some((name, desc.VendorId, vram_mb));
                    }
                }
            }
        }
    }
    let (gpu_name, vendor_id, vram_mb) = best.unwrap_or_default();
    HardwareInfo {
        gpu_name,
        vendor_id,
        vram_mb,
        ram_mb: detect_ram_mb(),
    }
}

#[cfg(not(windows))]
pub(crate) fn detect_hardware_info() -> HardwareInfo {
    HardwareInfo::default()
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub(crate) struct LaunchPlan {
    pub title: PathBuf,
    pub args: Vec<String>,
    pub env_vars: HashMap<String, String>,
    pub removed_env_vars: Vec<String>,
}

fn resolve_cache_dir(
    root: &Path,
    opts: &HashMap<String, String>,
    env_overrides: &HashMap<String, String>,
    preset_cache_dir: Option<&str>,
) -> PathBuf {
    if let Some(p) = env_overrides.get("LARP_CACHE_DIR").filter(|s| !s.trim().is_empty()) {
        return PathBuf::from(p.trim());
    }
    if let Some(p) = preset_cache_dir.map(str::trim).filter(|s| !s.is_empty()) {
        return PathBuf::from(p);
    }
    if let Some(p) = opts.get("cache_dir").filter(|s| !s.trim().is_empty()) {
        return PathBuf::from(p.trim());
    }
    root.join("cache")
}

fn parse_shader_heap_mb(output: &str, exe_leaf: &str) -> u32 {
    let prefix = format!("{}:", exe_leaf.to_ascii_lowercase());
    for line in output.lines() {
        let lower = line.trim().to_ascii_lowercase();
        if lower.starts_with(&prefix)
            && let Some(after) = lower.split("shader heap ").nth(1)
            && let Some(num_str) = after.split_whitespace().next()
            && let Ok(mb) = num_str.parse::<u32>()
        {
            return mb;
        }
    }
    0
}

fn query_shader_heap_mb(exe: &Path) -> u32 {
    let leaf = exe.file_name().and_then(|n| n.to_str()).unwrap_or("larp.exe");
    let mut cmd = Command::new(exe);
    cmd.arg("nv-profile");
    if !leaf.eq_ignore_ascii_case("larp.exe") {
        cmd.arg("--exe").arg(leaf);
    }
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        cmd.creation_flags(0x0800_0000);
    }
    let Ok(out) = cmd.output() else {
        return 0;
    };
    let combined = format!(
        "{}\n{}",
        String::from_utf8_lossy(&out.stdout),
        String::from_utf8_lossy(&out.stderr)
    );
    parse_shader_heap_mb(&combined, leaf)
}

#[cfg(windows)]
fn ensure_nvidia_shader_heap(exe: &Path, hw: &HardwareInfo) {
    if hw.vendor_id != 0x10DE {
        return;
    }
    let want_mb: u32 = if hw.vram_mb > 0 && hw.vram_mb <= 8704 { 1024 } else { 2048 };
    if query_shader_heap_mb(exe) >= want_mb {
        return;
    }
    let leaf = exe.file_name().and_then(|n| n.to_str()).unwrap_or("larp.exe");
    let params = if leaf.eq_ignore_ascii_case("larp.exe") {
        format!("nv-profile --mb {want_mb}")
    } else {
        format!("nv-profile --mb {want_mb} --exe \"{leaf}\"")
    };
    use core::ffi::c_void;
    use std::os::windows::ffi::OsStrExt;
    const SEE_MASK_NOCLOSEPROCESS: u32 = 0x0000_0040;
    const SW_SHOWNORMAL: i32 = 1;
    const INFINITE: u32 = 0xFFFF_FFFF;

    #[repr(C)]
    #[allow(non_snake_case)]
    struct SHELLEXECUTEINFOW {
        cbSize: u32,
        fMask: u32,
        hwnd: *mut c_void,
        lpVerb: *const u16,
        lpFile: *const u16,
        lpParameters: *const u16,
        lpDirectory: *const u16,
        nShow: i32,
        hInstApp: *mut c_void,
        lpIDList: *mut c_void,
        lpClass: *const u16,
        hkeyClass: *mut c_void,
        dwHotKey: u32,
        hMonitor: *mut c_void,
        hProcess: *mut c_void,
    }
    #[link(name = "shell32")]
    unsafe extern "system" {
        fn ShellExecuteExW(pExecInfo: *mut SHELLEXECUTEINFOW) -> i32;
    }
    #[link(name = "kernel32")]
    unsafe extern "system" {
        fn WaitForSingleObject(hHandle: *mut c_void, dwMilliseconds: u32) -> u32;
        fn CloseHandle(hObject: *mut c_void) -> i32;
    }

    let verb: Vec<u16> = "runas\0".encode_utf16().collect();
    let file: Vec<u16> = exe.as_os_str().encode_wide().chain(Some(0)).collect();
    let args: Vec<u16> = params.encode_utf16().chain(Some(0)).collect();
    let mut sei = SHELLEXECUTEINFOW {
        cbSize: std::mem::size_of::<SHELLEXECUTEINFOW>() as u32,
        fMask: SEE_MASK_NOCLOSEPROCESS,
        hwnd: std::ptr::null_mut(),
        lpVerb: verb.as_ptr(),
        lpFile: file.as_ptr(),
        lpParameters: args.as_ptr(),
        lpDirectory: std::ptr::null(),
        nShow: SW_SHOWNORMAL,
        hInstApp: std::ptr::null_mut(),
        lpIDList: std::ptr::null_mut(),
        lpClass: std::ptr::null(),
        hkeyClass: std::ptr::null_mut(),
        dwHotKey: 0,
        hMonitor: std::ptr::null_mut(),
        hProcess: std::ptr::null_mut(),
    };
    unsafe {
        if ShellExecuteExW(&mut sei) != 0 && !sei.hProcess.is_null() {
            WaitForSingleObject(sei.hProcess, INFINITE);
            CloseHandle(sei.hProcess);
        }
    }
}

#[cfg(not(windows))]
fn ensure_nvidia_shader_heap(_exe: &Path, _hw: &HardwareInfo) {}

pub(crate) fn build_launch_plan(
    root: &Path,
    opts: &HashMap<String, String>,
    game_map: &HashMap<String, String>,
    env_overrides: &HashMap<String, String>,
    hw: &HardwareInfo,
    data_dir: &Path,
    series_s: bool,
) -> anyhow::Result<LaunchPlan> {
    let title = resolve_game_title(root, opts)?;
    let bin = root.join("bin");
    let preset_cache = std::env::var("LARP_CACHE_DIR").ok();
    let cache_dir = resolve_cache_dir(root, opts, env_overrides, preset_cache.as_deref());

    let mut env_vars: HashMap<String, String> = HashMap::new();
    for (k, v) in [
        ("LARP_LOG", "info"),
        ("NO_COLOR", "1"),
        ("LARP_TABLE_MEMO", "1"),
        ("LARP_BUDGET_ZERO_AT_CLOSE", "1"),
        ("LARP_DEEP_BARRIERS", "0"),
        ("LARP_DISCARD_ZERO", "auto"),
        ("LARP_GUEST_LARGE_PAGES", "auto"),
        ("LARP_PLANE_MAIN_HEAP", "1"),
        ("LARP_W4_GUEST_READ_FAST", "1"),
        ("LARP_W4_STAGE_ELIDE", "1"),
        ("LARP_W4_PLACED_SRV_CACHE", "1"),
        ("LARP_COPY_MEMO", "0"),
        ("LARP_DESC_WAIT_ON_ADDR", "0"),
        ("LARP_SENDPREP", "1"),
        ("LARP_PACKFILE_CACHE", "1"),
        ("LARP_CARD_CLOCK", "1"),
        ("LARP_XMEM_LAZY_COMMIT", "1"),
        ("LARP_DEFERRED_DRAIN", "1"),
        ("LARP_PREWARM_TIER", "full"),
        ("LARP_KEEP_DRAWN_PIPELINES", "1"),
        ("LARP_KEEP_LASTING_PIPELINES", "1"),
        ("LARP_SHADER_DENSE_USER_DATA", "1"),
        ("LARP_S3_FAST_CLEAR", "1"),
        ("LARP_V2_DESC_FAST", "1"),
        ("LARP_V2_BIND_DEDUP", "1"),
        ("LARP_V2_NARROW_RT_BARRIERS", "1"),
        ("LARP_V2_ALLOC_RECYCLE", "1"),
        ("LARP_JOINWAKE_5DF640", "1"),
        ("LARP_JOIN_WAKE", "1"),
        ("LARP_MAIN_PRIO", "1"),
        ("LARP_SMT_POLICY", "prio"),
        ("LARP_SUBRENDER_UNLOCK_WAKE", "1"),
        ("LARP_BOOST_CAP", "1"),
        ("LARP_PHASE_AWARE_SPIN", "1"),
        ("LARP_SYSDEP_EXACT_WAKE", "1"),
        ("LARP_SYSDEP_LINKED_RECHECK", "1"),
        ("LARP_FIX_BOUND_SPLIT_RENDER_RES", "0"),
        ("LARP_NO_MESSAGEBOX", "1"),
        ("LARP_DXCACHE_WS_TRIM", "once"),
        ("LARP_DXCACHE_MAX_AGE_S", "95"),
        ("LARP_REPLACE_SIG_GUARD", "1"),
        ("LARP_CS_S23_SINGLE_BANK", "1"),
        ("LARP_CS_SINGLE_ROOT", "1"),
        ("LARP_PROMO_FAST_USE_AT", "1"),
        ("LARP_DESC_READ_YIELD", "1"),
        ("LARP_TTAS_SPIN_CAP", "1024"),
        ("LARP_FLM3", "1"),
        ("LARP_SHADER_D2", "1"),
        ("LARP_W32_PRESSURE_HOIST", "1"),
        ("LARP_SWAPCHAIN_BUFFERS", "3"),
        ("LARP_HELD_LATELY_64", "1"),
        ("LARP_SINGLE_READ_STAND", "1"),
        ("LARP_XMA_SIMD", "1"),
        ("LARP_INPLACE", "0"),
        ("LARP_HEAP_AHEAD", "0"),
        ("LARP_RECOMP", "0"),
        ("LARP_DLSS_REACTIVE", "0"),
    ] {
        env_vars.insert(k.to_string(), v.to_string());
    }

    if hw.is_amd() {
        env_vars.insert("LARP_RT_OWN_COMPACTION".into(), "0".into());
    } else if hw.is_nvidia_or_intel() {
        env_vars.insert("LARP_RT_OWN_COMPACTION".into(), "1".into());
    }

    if opts.get("low_memory").map(String::as_str) == Some("on") {
        env_vars.insert("LARP_PREWARM_TIER".into(), "essential".into());
        env_vars.insert("LARP_KEEP_DRAWN_PIPELINES".into(), "1".into());
        env_vars.insert("LARP_KEEP_LASTING_PIPELINES".into(), "0".into());
        env_vars.insert("LARP_SHED_DXIL".into(), "1".into());
        env_vars.insert("LARP_INFLATE_CACHE_MB".into(), "0".into());
        env_vars.insert("LARP_TEX_UPLOAD_BOUND_MB".into(), "64".into());
        env_vars.insert("LARP_COPY_SLABS_MB".into(), "64".into());
        env_vars.insert("LARP_WC_KEEP".into(), "16".into());
    } else {
        if (hw.ram_mb > 0 && hw.ram_mb <= 32768)
            || opts.get("pipeline_hold").map(String::as_str) == Some("drawn")
        {
            env_vars.insert("LARP_KEEP_LASTING_PIPELINES".into(), "0".into());
        }
        if (22528..=32768).contains(&hw.ram_mb) {
            env_vars.insert("LARP_INFLATE_CACHE_MB".into(), "192".into());
        }
    }

    if opts.get("depth_of_field").map(String::as_str) == Some("off") {
        env_vars.insert("LARP_DOF".into(), "0".into());
    }
    if opts.get("vignette").map(String::as_str) == Some("off") {
        env_vars.insert("LARP_VIGNETTE".into(), "0".into());
        env_vars.insert("LARP_HDR_VIGNETTE".into(), "0".into());
    }

    env_vars.insert("LARP_DATA_DIR".into(), data_dir.to_string_lossy().into_owned());
    env_vars.insert("LARP_CACHE_DIR".into(), cache_dir.to_string_lossy().into_owned());
    env_vars.insert("LARP_SDL_PATH".into(), bin.to_string_lossy().into_owned());
    env_vars.insert("LARP_SCREENSHOTS".into(), root.join("screenshots").to_string_lossy().into_owned());
    env_vars.insert("LARP_HDR_SHOTS".into(), root.join("hdrcalibration").to_string_lossy().into_owned());

    for (sub, var) in [
        ("dlss", "LARP_DLSS_PATH"),
        ("fsr", "LARP_FSR_PATH"),
        ("xess", "LARP_XESS_PATH"),
        ("streamline", "LARP_STREAMLINE_DIR"),
        ("D3D12", "LARP_D3D12_DIR"),
    ] {
        let p = bin.join(sub);
        if p.is_dir() {
            env_vars.insert(var.into(), p.to_string_lossy().into_owned());
        }
    }

    let sr_dir = bin.join("shader-replace");
    let sr_mode = opts.get("shader_replace").map(String::as_str).unwrap_or("auto");
    if sr_mode == "on" && sr_dir.is_dir() {
        env_vars.insert("LARP_SHADER_REPLACE".into(), sr_dir.to_string_lossy().into_owned());
    } else if sr_mode == "auto" && dir_has_dxil(&sr_dir) {
        env_vars.insert("LARP_SHADER_REPLACE".into(), sr_dir.to_string_lossy().into_owned());
    } else {
        env_vars.insert("LARP_SHADER_REPLACE".into(), "off".into());
    }

    let upscaler = game_map
        .get("upscaler")
        .or_else(|| opts.get("upscaler"))
        .map(|s| s.trim().to_ascii_lowercase())
        .unwrap_or_default();
    let xess_on = upscaler == "xess";

    if let Some(v) = opts.get("dlss_int8").filter(|s| !s.is_empty() && *s != "off") {
        env_vars.insert("LARP_DLSS_INT8".into(), v.clone());
    }
    if let Some(v) = opts.get("allow_tearing").filter(|s| !s.is_empty() && *s != "default") {
        env_vars.insert("LARP_ALLOW_TEARING".into(), if v == "on" { "1".into() } else { "0".into() });
    }
    if series_s && opts.get("rt_experimental").is_none_or(|v| v == "default" || v.is_empty()) {
        env_vars.insert("LARP_RT_EXPERIMENTAL".into(), "off".into());
    }
    if upscaler == "dlss-rr" {
        env_vars.insert("LARP_RR_HIT_DISTANCE".into(), "1".into());
        if let Some(v) = opts.get("rr_rt_blend").filter(|s| *s != "auto" && *s != "off" && !s.is_empty()) {
            env_vars.insert("LARP_RR_RT_BLEND".into(), v.clone());
        }
    }

    if let Some(v) = opts.get("streamline").map(String::as_str)
        && v != "off"
        && !xess_on
    {
        env_vars.insert("LARP_FG_BACKEND".into(), "streamline".into());
    }
    if opts.get("frame_warp").is_some_and(|v| matches!(v.as_str(), "on" | "1" | "true")) {
        env_vars.insert("LARP_FG_BACKEND".into(), "native".into());
    }

    // Language & game localization (mirrors launch.ps1).
    let lang = opts
        .get("language")
        .filter(|s| !s.is_empty() && *s != "auto")
        .or_else(|| opts.get("launcher_language").filter(|s| !s.is_empty() && *s != "auto"));
    if let Some(gl) = lang {
        env_vars.insert("LARP_LANGUAGE".into(), gl.clone());
        let mapped = match gl.as_str() {
            "en" => "en-US",
            "ru" => "ru-RU",
            "de" => "de-DE",
            "es" => "es-ES",
            "fr" => "fr-FR",
            "pl" => "pl-PL",
            "tr" => "tr-TR",
            other => other,
        };
        env_vars.insert("LARP_GAME_LANGUAGE".into(), mapped.into());
    }

    env_vars.insert(
        "LARP_TEXTURE_BIAS".into(),
        opts.get("texture_bias")
            .filter(|s| !s.is_empty() && *s != "auto")
            .cloned()
            .unwrap_or_else(|| "auto".into()),
    );
    env_vars.insert(
        "LARP_WEATHER_FIX".into(),
        if opts.get("weather_fix").map(String::as_str) == Some("off") { "0" } else { "1" }.into(),
    );
    env_vars.insert(
        "LARP_UI_HALF".into(),
        if opts.get("ui_half").map(String::as_str) == Some("on") { "1" } else { "0" }.into(),
    );
    if opts.get("hide_pipeline_banner").map(String::as_str) == Some("on") {
        env_vars.insert("LARP_HIDE_SHADER_PROGRESS".into(), "1".into());
    }
    if let Some(fp) = opts.get("first_person").filter(|s| !s.is_empty() && *s != "default") {
        env_vars.insert("LARP_FIRST_PERSON".into(), if fp == "on" { "1" } else { "0" }.into());
    }
    if opts.get("kbm_controls").map(String::as_str) == Some("on") {
        env_vars.insert("LARP_CONTROLS".into(), "mnk".into());
    }
    match opts.get("background_fps").map(String::as_str) {
        Some("off" | "0") => {
            env_vars.insert("LARP_UNFOCUSED_FPS".into(), "0".into());
        }
        Some(v) if !v.is_empty() && v != "default" => {
            env_vars.insert("LARP_UNFOCUSED_FPS".into(), v.to_string());
        }
        _ => {
            env_vars.insert("LARP_UNFOCUSED_FPS".into(), "30".into());
        }
    }
    match opts.get("movies").map(String::as_str) {
        Some("off") => {}
        Some("intro") => {
            env_vars.insert("LARP_SKIP_INTRO".into(), "1".into());
        }
        Some("all") => {
            env_vars.insert("LARP_SKIP_BINK".into(), "all".into());
        }
        // On is the default, including a missing key, like VODKA's skip_intro.
        _ => {
            env_vars.insert("LARP_SKIP_BINK".into(), "1".into());
        }
    }
    if let Some(v) = opts.get("frame_generator").filter(|s| !s.is_empty() && *s != "default") {
        env_vars.insert("LARP_FRAME_GENERATOR".into(), v.clone());
    }
    match opts.get("mfg_unlocker").map(String::as_str) {
        Some("on") => {
            env_vars.insert("LARP_MFG_UNLOCKER".into(), "1".into());
        }
        Some("off") => {
            env_vars.insert("LARP_MFG_UNLOCKER".into(), "0".into());
        }
        _ => {
            let fg_mult = game_map
                .get("frame_generation")
                .or_else(|| opts.get("frame_generation"))
                .map(|s| s.trim())
                .unwrap_or("");
            if matches!(fg_mult, "3x" | "4x" | "5x" | "6x") {
                env_vars.insert("LARP_MFG_UNLOCKER".into(), "1".into());
            }
        }
    }
    if let Some(v) = opts.get("cpu_cores").filter(|s| !s.is_empty() && *s != "fast") {
        env_vars.insert("LARP_CORES".into(), v.clone());
    }
    if opts.get("hdr").map(String::as_str) == Some("on") {
        if opts.get("hdr_auto").map(String::as_str) == Some("off") {
            env_vars.insert("LARP_HDR_AUTO".into(), "0".into());
        }
        if let Some(v) = opts.get("hdr_max_nits").filter(|s| !s.is_empty() && *s != "display") {
            env_vars.insert("LARP_HDR_MAX_NITS".into(), v.clone());
        }
        if let Some(v) = opts.get("hdr_tonemap").filter(|s| !s.is_empty() && *s != "default" && *s != "auto") {
            env_vars.insert("LARP_HDR_TONEMAP".into(), v.clone());
        }
    }
    for (k, env_name) in [
        ("cull_first", "LARP_CULL_FIRST"),
        ("opt_fast_heap_tables", "LARP_FAST_HEAP_TABLES"),
        ("opt_copy_batch", "LARP_OPT_COPY_BATCH"),
        ("opt_view_mirror", "LARP_OPT_VIEW_MIRROR"),
        ("opt_list_reuse", "LARP_OPT_LIST_REUSE"),
        ("opt_release_held", "LARP_OPT_RELEASE_HELD"),
    ] {
        if opts.get(k).map(String::as_str) == Some("off") {
            env_vars.insert(env_name.into(), "0".into());
        }
    }

    for (k, env_name) in [
        ("frame_warp_reach", "LARP_FRAME_WARP_MAX_DEG"),
        ("color_filter", "LARP_COLOR_FILTER"),
        ("color_temperature", "LARP_COLOR_TEMPERATURE"),
        ("shadow_smoothing", "LARP_SHADOW_SMOOTHING"),
        ("skip_start", "LARP_SKIP_START"),
        ("dark_edges", "LARP_DARK_EDGES"),
        ("heat_haze", "LARP_HEAT_HAZE"),
        ("view_distance", "LARP_LOD_SCALE_DEFAULT"),
        ("resolution", "LARP_RESOLUTION"),
        ("prompts", "LARP_PROMPTS"),
        ("owned_addons", "LARP_OWNED"),
        ("fg_target", "LARP_FG_TARGET"),
        ("fg_min_fps", "LARP_FG_MIN_FPS"),
        ("kept_textures", "LARP_KEPT_MIPS_MB"),
    ] {
        if let Some(v) = opts.get(k).filter(|s| !s.is_empty() && *s != "default" && *s != "auto") {
            env_vars.insert(env_name.into(), v.clone());
        }
    }
    if let Some(rr) = opts.get("ray_reconstruction").filter(|s| !s.is_empty()) {
        env_vars.insert("LARP_RR".into(), if rr == "on" { "1".into() } else { "0".into() });
    }
    if opts.get("native_mods").map(String::as_str) == Some("off") {
        env_vars.insert("LARP_NO_MODS".into(), "1".into());
    }
    if let Some(dir) = opts.get("extra_mods_dir").filter(|s| !s.is_empty()) {
        env_vars.insert("LARP_MODS_DIR".into(), dir.clone());
    }
    if let Some(p) = opts.get("bindings_path").filter(|s| !s.is_empty()) {
        env_vars.insert("LARP_MNK_BINDINGS".into(), p.clone());
        env_vars.insert("LARP_BINDINGS_INI".into(), p.clone());
        env_vars.insert("LARP_BINDINGS".into(), p.clone());
    }
    if opts.get("gpu_debug").map(String::as_str) == Some("on") {
        env_vars.insert("LARP_D3D12_DRED".into(), "1".into());
    }
    if opts.get("aim_vignette").map(String::as_str) == Some("off") {
        env_vars.insert("LARP_AIM_VIGNETTE".into(), "0".into());
    }
    match opts.get("pipeline_wait").map(String::as_str) {
        Some("drawn") => {
            env_vars.insert("LARP_PIPELINE_WAIT_MS".into(), "250".into());
        }
        Some("off") => {
            env_vars.insert("LARP_PIPELINE_WAIT_MS".into(), "0".into());
        }
        Some(v) if !v.is_empty() && v != "full" && v.chars().all(|c| c.is_ascii_digit()) => {
            env_vars.insert("LARP_PIPELINE_WAIT_MS".into(), v.to_string());
        }
        _ => {}
    }
    if let Some(v) = opts.get("compile_threads").filter(|s| !s.is_empty() && *s != "default") {
        env_vars.insert("LARP_PRELOAD_THREADS".into(), v.clone());
    }
    if let Some(v) = opts.get("shader_loop_limit").filter(|s| !s.is_empty() && *s != "default") {
        env_vars.insert("LARP_SHADER_LOOP_LIMIT".into(), v.clone());
    }
    if let Some(v) = opts.get("amd_leave_out").filter(|s| !s.is_empty() && *s != "default") {
        env_vars.insert("LARP_AMD_LEAVE_OUT".into(), v.clone());
    }
    if let Some(v) = opts.get("no_live_quads").filter(|s| !s.is_empty() && *s != "default") {
        env_vars.insert("LARP_NO_LIVE_QUADS".into(), v.clone());
    }
    if let Some(v) = opts.get("heap_first_lane").filter(|s| *s == "on" || *s == "off") {
        env_vars.insert("LARP_HEAP_FIRST_LANE".into(), if v == "on" { "1" } else { "0" }.into());
    }
    if opts.get("byte_views").map(String::as_str) == Some("off") {
        env_vars.insert("LARP_BYTE_VIEWS".into(), "0".into());
    }
    if let Some(v) = opts.get("stream_pool_12g").filter(|s| !s.is_empty() && *s != "default") {
        env_vars.insert("LARP_STREAM_POOL_12G".into(), if v == "on" { "1" } else { "0" }.into());
    }
    // Stream pool 12G: mirrors Resolve-StreamPool12G in launch.ps1.
    let pool_12g = match opts.get("stream_pool_12g").map(String::as_str) {
        Some("on" | "1") => "1",
        Some("off" | "0") => "0",
        _ => {
            if series_s || hw.vram_mb < 11000 {
                "0"
            } else {
                "1"
            }
        }
    };
    env_vars.insert("LARP_STREAM_POOL_12G".into(), pool_12g.into());

    // Apply env.ini overrides LAST, matching launch.ps1.
    let mut removed_env_vars: Vec<String> = Vec::new();
    for (k, v) in env_overrides {
        if v.is_empty() {
            env_vars.remove(k);
            removed_env_vars.push(k.clone());
        } else {
            env_vars.insert(k.clone(), v.clone());
        }
    }

    // Values built here from the canonical settings files are the launcher's
    // defaults, not a user-fixed environment override. Tell the runtime which
    // variables came from those files so F10 can keep them editable. env.ini
    // overrides are applied above and are deliberately left out of this list.
    const CANONICAL_MANAGED_ENV: &[&str] = &[
        "LARP_FRAME_GENERATOR",
        "LARP_FIRST_PERSON",
        "LARP_LANGUAGE",
        "LARP_RESOLUTION",
        "LARP_FRAME_WARP_MAX_DEG",
        "LARP_COLOR_FILTER",
        "LARP_COLOR_TEMPERATURE",
        "LARP_SHADOW_SMOOTHING",
        "LARP_SKIP_START",
        "LARP_PROMPTS",
        "LARP_MFG_UNLOCKER",
        "LARP_DARK_EDGES",
        "LARP_HEAT_HAZE",
        "LARP_VIGNETTE",
        "LARP_AIM_VIGNETTE",
        "LARP_MIXED_INPUT",
        "LARP_RT_EXPERIMENTAL",
        "LARP_HDR_TONEMAP",
        "LARP_TEXTURE_BIAS",
        "LARP_RR",
    ];
    let managed: Vec<&str> = CANONICAL_MANAGED_ENV
        .iter()
        .copied()
        .filter(|name| {
            env_vars.contains_key(*name)
                && !env_overrides.get(*name).is_some_and(|v| !v.is_empty())
        })
        .collect();
    if !managed.is_empty() {
        env_vars.insert("LARP_LAUNCHER_MANAGED".into(), managed.join(";"));
    }

    let mut args = vec![
        "run".to_string(),
        title.to_string_lossy().into_owned(),
        "--execute".to_string(),
        "--console".to_string(),
        if series_s { "series-s" } else { "series-x" }.to_string(),
    ];
    if let Some(sb) = opts
        .get("stream_budget")
        .filter(|s| !s.is_empty() && *s != "default" && *s != "title")
    {
        args.push("--stream-budget".to_string());
        args.push(sb.clone());
    }
    if let Some(cb) = opts
        .get("card_budget")
        .filter(|s| !s.is_empty() && *s != "default")
    {
        args.push("--card-budget".to_string());
        args.push(cb.clone());
    }
    args.push("--".to_string());

    Ok(LaunchPlan {
        title,
        args,
        env_vars,
        removed_env_vars,
    })
}

/// Spawn `tachyon.exe` directly from Rust with the full runtime environment,
/// replacing the hidden `powershell.exe -ExecutionPolicy Bypass -File launch.ps1` call.
pub(crate) fn spawn_game_native(
    root: &Path,
    opts: &HashMap<String, String>,
    data_dir: &Path,
    game_settings_path: Option<&Path>,
    exe: &Path,
    series_s: bool,
) -> anyhow::Result<(Child, PathBuf, PathBuf)> {
    anyhow::ensure!(exe.is_file(), "Бинарник не найден: {}", exe.display());

    let game_map = game_settings_path.map(read_ini_map).unwrap_or_default();
    let env_overrides = read_ini_map(&root.join("env.ini"));
    let hw = detect_hardware_info();
    if std::env::var_os("LARP_CACHE_DIR").is_none() {
        ensure_nvidia_shader_heap(exe, &hw);
    }
    let plan = build_launch_plan(
        root,
        opts,
        &game_map,
        &env_overrides,
        &hw,
        data_dir,
        series_s,
    )?;

    let logs = root.join("logs");
    fs::create_dir_all(&logs)?;
    let log_path = logs.join("play.log");
    let err_path = logs.join("play.log.err");
    if log_path.is_file() {
        let _ = fs::rename(&log_path, logs.join("play.log.prev"));
    }
    let cache_dir = opts
        .get("cache_dir")
        .filter(|s| !s.is_empty())
        .map(PathBuf::from)
        .unwrap_or_else(|| root.join("cache"));
    let _ = fs::create_dir_all(&cache_dir);

    let out_file = fs::File::create(&log_path)?;
    let err_file = fs::File::create(&err_path)?;

    let mut cmd = Command::new(exe);
    for (k, _) in std::env::vars() {
        if k.starts_with("LARP_") {
            cmd.env_remove(&k);
        }
    }
    for k in &plan.removed_env_vars {
        cmd.env_remove(k);
    }
    cmd.current_dir(root)
        .args(&plan.args)
        .envs(&plan.env_vars)
        .stdin(Stdio::null())
        .stdout(Stdio::from(out_file))
        .stderr(Stdio::from(err_file));

    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        cmd.creation_flags(0x0800_0000);
    }

    let child = cmd.spawn().with_context(|| format!("Не удалось запустить {}", exe.display()))?;
    Ok((child, log_path, err_path))
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::time::{SystemTime, UNIX_EPOCH};

    fn temp_dir(name: &str) -> PathBuf {
        let nanos = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap()
            .as_nanos();
        let dir = std::env::temp_dir().join(format!("tachyon_test_{name}_{nanos}"));
        fs::create_dir_all(&dir).unwrap();
        dir
    }

    #[test]
    fn update_rejects_missing_staged_exe_without_touching_current_exe() {
        let root = temp_dir("upd_missing");
        let staged = root.join("_staged");
        let tmp = root.join("_tmp");
        fs::create_dir_all(&staged).unwrap();
        let cur_exe = root.join("TachyonLauncher.exe");
        fs::write(&cur_exe, b"old-exe").unwrap();

        let res = apply_update_with_spawner(&root, &staged, &tmp, &cur_exe, |_| Ok(()));
        assert!(res.is_err());
        assert_eq!(fs::read(&cur_exe).unwrap(), b"old-exe");
        let _ = fs::remove_dir_all(&root);
    }

    #[test]
    fn update_rolls_back_replaced_and_created_files_when_spawn_fails() {
        let root = temp_dir("upd_spawn_fail");
        let staged = root.join("_staged");
        let tmp = root.join("_tmp");
        fs::create_dir_all(staged.join("bin")).unwrap();
        fs::create_dir_all(root.join("bin")).unwrap();

        let cur_exe = root.join("TachyonLauncher.exe");
        fs::write(&cur_exe, b"old-exe").unwrap();
        fs::write(root.join("options.ini"), b"user-opts").unwrap();
        fs::write(root.join("bin/existing.dll"), b"old-dll").unwrap();

        fs::write(staged.join("TachyonLauncher.exe"), b"new-exe").unwrap();
        fs::write(staged.join("options.ini"), b"default-opts").unwrap();
        fs::write(staged.join("bin/existing.dll"), b"new-dll").unwrap();
        fs::write(staged.join("bin/brand_new.dll"), b"brand-new").unwrap();

        let res = apply_update_with_spawner(&root, &staged, &tmp, &cur_exe, |_| {
            anyhow::bail!("simulated spawn failure")
        });
        assert!(res.is_err());
        assert_eq!(fs::read(&cur_exe).unwrap(), b"old-exe");
        assert_eq!(fs::read(root.join("options.ini")).unwrap(), b"user-opts");
        assert_eq!(fs::read(root.join("bin/existing.dll")).unwrap(), b"old-dll");
        assert!(!root.join("bin/brand_new.dll").exists());
        assert!(!root.join("TachyonLauncher.exe.old").exists());
        let _ = fs::remove_dir_all(&root);
    }

    #[test]
    fn update_succeeds_and_preserves_configs() {
        let root = temp_dir("upd_ok");
        let staged = root.join("_staged");
        let tmp = root.join("_tmp");
        fs::create_dir_all(&staged).unwrap();

        let cur_exe = root.join("TachyonLauncher.exe");
        fs::write(&cur_exe, b"old-exe").unwrap();
        fs::write(root.join("options.ini"), b"user-opts").unwrap();
        fs::write(staged.join("TachyonLauncher.exe"), b"new-exe").unwrap();
        fs::write(staged.join("options.ini"), b"default-opts").unwrap();

        let mut spawned = false;
        apply_update_with_spawner(&root, &staged, &tmp, &cur_exe, |exe| {
            assert_eq!(exe, cur_exe);
            spawned = true;
            Ok(())
        })
        .unwrap();
        assert!(spawned);
        assert_eq!(fs::read(&cur_exe).unwrap(), b"new-exe");
        assert_eq!(fs::read(root.join("options.ini")).unwrap(), b"user-opts");
        assert!(root.join("TachyonLauncher.exe.old").is_file());
        let _ = fs::remove_dir_all(&root);
    }

    #[test]
    fn launch_plan_matches_amd_low_ram_and_visual_overrides() {
        let root = temp_dir("plan");
        let game = root.join("game");
        fs::create_dir_all(&game).unwrap();
        fs::write(game.join("game_scarlett_master.exe"), b"exe").unwrap();
        fs::write(root.join("game-dir.txt"), format!("{}\r\n", game.display())).unwrap();

        let mut opts = HashMap::new();
        opts.insert("low_memory".into(), "on".into());
        opts.insert("depth_of_field".into(), "on".into());
        opts.insert("vignette".into(), "default".into());
        opts.insert("language".into(), "ru".into());

        let amd = HardwareInfo {
            gpu_name: "AMD Radeon RX 7800 XT".into(),
            vendor_id: 0x1002,
            vram_mb: 16384,
            ram_mb: 16384,
        };
        let mut env_ovr = HashMap::new();
        env_ovr.insert("LARP_TEST_REMOVE".into(), "".into());

        let plan = build_launch_plan(
            &root,
            &opts,
            &HashMap::new(),
            &env_ovr,
            &amd,
            &root.join("data"),
            false,
        )
        .unwrap();

        assert_eq!(plan.env_vars.get("LARP_RT_OWN_COMPACTION").map(String::as_str), Some("0"));
        assert_eq!(plan.env_vars.get("LARP_PREWARM_TIER").map(String::as_str), Some("essential"));
        assert_eq!(plan.env_vars.get("LARP_KEEP_LASTING_PIPELINES").map(String::as_str), Some("0"));
        assert_eq!(plan.env_vars.get("LARP_SHED_DXIL").map(String::as_str), Some("1"));
        assert_eq!(plan.env_vars.get("LARP_TEX_UPLOAD_BOUND_MB").map(String::as_str), Some("64"));
        assert!(!plan.env_vars.contains_key("LARP_DOF"));
        assert!(!plan.env_vars.contains_key("LARP_VIGNETTE"));
        assert_eq!(plan.env_vars.get("LARP_LANGUAGE").map(String::as_str), Some("ru"));
        assert_eq!(plan.env_vars.get("LARP_GAME_LANGUAGE").map(String::as_str), Some("ru-RU"));
        assert_eq!(plan.env_vars.get("LARP_LOG").map(String::as_str), Some("info"));
        assert_eq!(plan.env_vars.get("NO_COLOR").map(String::as_str), Some("1"));
        assert_eq!(plan.env_vars.get("LARP_CARD_CLOCK").map(String::as_str), Some("1"));
        let managed = plan.env_vars.get("LARP_LAUNCHER_MANAGED").expect("managed env list");
        assert!(managed.split(';').any(|v| v == "LARP_LANGUAGE"));
        assert!(plan.removed_env_vars.contains(&"LARP_TEST_REMOVE".to_string()));
        let _ = fs::remove_dir_all(&root);
    }

    #[test]
    fn launch_plan_nvidia_high_ram_enables_compaction_and_pool_12g() {
        let root = temp_dir("plan_nv");
        let game = root.join("game");
        fs::create_dir_all(&game).unwrap();
        fs::write(game.join("game_scarlett_master.exe"), b"exe").unwrap();
        fs::write(root.join("game-dir.txt"), format!("{}\r\n", game.display())).unwrap();

        let mut opts = HashMap::new();
        opts.insert("depth_of_field".into(), "off".into());
        opts.insert("vignette".into(), "off".into());
        opts.insert("frame_generation".into(), "3x".into());
        opts.insert("frame_generator".into(), "dlss".into());

        let nv = HardwareInfo {
            gpu_name: "NVIDIA GeForce RTX 4090".into(),
            vendor_id: 0x10DE,
            vram_mb: 24564,
            ram_mb: 65536,
        };
        let plan = build_launch_plan(
            &root,
            &opts,
            &HashMap::new(),
            &HashMap::new(),
            &nv,
            &root.join("data"),
            false,
        )
        .unwrap();

        assert_eq!(plan.env_vars.get("LARP_RT_OWN_COMPACTION").map(String::as_str), Some("1"));
        assert_eq!(plan.env_vars.get("LARP_PREWARM_TIER").map(String::as_str), Some("full"));
        assert_eq!(plan.env_vars.get("LARP_KEEP_LASTING_PIPELINES").map(String::as_str), Some("1"));
        assert_eq!(plan.env_vars.get("LARP_STREAM_POOL_12G").map(String::as_str), Some("1"));
        assert_eq!(plan.env_vars.get("LARP_DOF").map(String::as_str), Some("0"));
        assert_eq!(plan.env_vars.get("LARP_VIGNETTE").map(String::as_str), Some("0"));
        assert_eq!(plan.env_vars.get("LARP_HDR_VIGNETTE").map(String::as_str), Some("0"));
        assert_eq!(plan.env_vars.get("LARP_MFG_UNLOCKER").map(String::as_str), Some("1"));
        let managed = plan.env_vars.get("LARP_LAUNCHER_MANAGED").expect("managed env list");
        for var in ["LARP_VIGNETTE", "LARP_MFG_UNLOCKER", "LARP_FRAME_GENERATOR"] {
            assert!(managed.split(';').any(|v| v == var), "{var} should be marked menu-managed");
        }
        assert!(!plan.env_vars.contains_key("LARP_NVIDIA_SHADER_HEAP_MB"));
        let _ = fs::remove_dir_all(&root);
    }

    #[test]
    fn env_ini_override_is_not_marked_as_launcher_managed() {
        let root = temp_dir("plan_override");
        let game = root.join("game");
        fs::create_dir_all(&game).unwrap();
        fs::write(game.join("game_scarlett_master.exe"), b"exe").unwrap();
        fs::write(root.join("game-dir.txt"), format!("{}\r\n", game.display())).unwrap();
        let mut opts = HashMap::new();
        opts.insert("frame_generator".into(), "dlss".into());
        opts.insert("language".into(), "ru".into());
        let mut env_ovr = HashMap::new();
        env_ovr.insert("LARP_LANGUAGE".into(), "en".into());
        let nv = HardwareInfo {
            gpu_name: "NVIDIA GeForce RTX 4090".into(),
            vendor_id: 0x10DE,
            vram_mb: 24564,
            ram_mb: 65536,
        };
        let plan = build_launch_plan(
            &root,
            &opts,
            &HashMap::new(),
            &env_ovr,
            &nv,
            &root.join("data"),
            false,
        )
        .unwrap();
        assert_eq!(plan.env_vars.get("LARP_LANGUAGE").map(String::as_str), Some("en"));
        let managed = plan.env_vars.get("LARP_LAUNCHER_MANAGED").expect("managed env list");
        assert!(managed.split(';').any(|v| v == "LARP_FRAME_GENERATOR"));
        assert!(!managed.split(';').any(|v| v == "LARP_LANGUAGE"));
        let _ = fs::remove_dir_all(&root);
    }

    #[test]
    fn shadow_smoothing_maps_to_env_and_is_launcher_managed() {
        let root = temp_dir("plan_shadow_smooth");
        let game = root.join("game");
        fs::create_dir_all(&game).unwrap();
        fs::write(game.join("game_scarlett_master.exe"), b"exe").unwrap();
        fs::write(root.join("game-dir.txt"), format!("{}\r\n", game.display())).unwrap();
        let mut opts = HashMap::new();
        opts.insert("shadow_smoothing".into(), "6".into());
        let nv = HardwareInfo {
            gpu_name: "NVIDIA GeForce RTX 4090".into(),
            vendor_id: 0x10DE,
            vram_mb: 24564,
            ram_mb: 65536,
        };
        let plan = build_launch_plan(
            &root,
            &opts,
            &HashMap::new(),
            &HashMap::new(),
            &nv,
            &root.join("data"),
            false,
        )
        .unwrap();
        assert_eq!(plan.env_vars.get("LARP_SHADOW_SMOOTHING").map(String::as_str), Some("6"));
        let managed = plan.env_vars.get("LARP_LAUNCHER_MANAGED").expect("managed env list");
        assert!(managed.split(';').any(|v| v == "LARP_SHADOW_SMOOTHING"));
        let _ = fs::remove_dir_all(&root);
    }

    #[test]
    fn movies_toggle_defaults_on_and_keeps_legacy_values_working() {
        let root = temp_dir("plan_movies");
        let game = root.join("game");
        fs::create_dir_all(&game).unwrap();
        fs::write(game.join("game_scarlett_master.exe"), b"exe").unwrap();
        fs::write(root.join("game-dir.txt"), format!("{}\r\n", game.display())).unwrap();
        let nv = HardwareInfo {
            gpu_name: "NVIDIA GeForce RTX 4090".into(),
            vendor_id: 0x10DE,
            vram_mb: 24564,
            ram_mb: 65536,
        };
        let plan = |movies: Option<&str>| {
            let mut opts = HashMap::new();
            if let Some(movies) = movies {
                opts.insert("movies".into(), movies.into());
            }
            build_launch_plan(
                &root,
                &opts,
                &HashMap::new(),
                &HashMap::new(),
                &nv,
                &root.join("data"),
                false,
            )
            .unwrap()
        };

        for movies in [None, Some("on"), Some("off"), Some("intro"), Some("all")] {
            let plan = plan(movies);
            let bink = plan.env_vars.get("LARP_SKIP_BINK").map(String::as_str);
            let intro = plan.env_vars.get("LARP_SKIP_INTRO").map(String::as_str);
            match movies {
                None | Some("on") => assert_eq!(bink, Some("1"), "{movies:?}"),
                Some("intro") => assert_eq!((bink, intro), (None, Some("1")), "{movies:?}"),
                Some("all") => assert_eq!(bink, Some("all"), "{movies:?}"),
                Some("off") => assert_eq!((bink, intro), (None, None), "{movies:?}"),
                _ => unreachable!(),
            }
        }
        let _ = fs::remove_dir_all(&root);
    }

    #[test]
    fn a_custom_bindings_path_reaches_the_runtime_env() {
        let root = temp_dir("plan_bindings");
        let game = root.join("game");
        fs::create_dir_all(&game).unwrap();
        fs::write(game.join("game_scarlett_master.exe"), b"exe").unwrap();
        fs::write(root.join("game-dir.txt"), format!("{}\r\n", game.display())).unwrap();
        let bindings = root.join("My Bindings").join("custom bindings.ini");
        let mut opts = HashMap::new();
        opts.insert("bindings_path".into(), bindings.display().to_string());
        let nv = HardwareInfo {
            gpu_name: "NVIDIA GeForce RTX 4090".into(),
            vendor_id: 0x10DE,
            vram_mb: 24564,
            ram_mb: 65536,
        };
        let plan = build_launch_plan(
            &root,
            &opts,
            &HashMap::new(),
            &HashMap::new(),
            &nv,
            &root.join("data"),
            false,
        )
        .unwrap();
        let expected = bindings.to_string_lossy().into_owned();
        assert_eq!(plan.env_vars.get("LARP_MNK_BINDINGS").map(String::as_str), Some(expected.as_str()));
        assert_eq!(plan.env_vars.get("LARP_BINDINGS_INI").map(String::as_str), Some(expected.as_str()));
        assert_eq!(plan.env_vars.get("LARP_BINDINGS").map(String::as_str), Some(expected.as_str()));
        let _ = fs::remove_dir_all(&root);
    }

    #[test]
    fn parse_shader_heap_mb_reads_tachyon_and_larp_lines() {
        let out = "tachyon.exe: NVIDIA shader heap 2048 MiB (0x001ABC0F)\n";
        assert_eq!(parse_shader_heap_mb(out, "tachyon.exe"), 2048);
        assert_eq!(parse_shader_heap_mb("no heap set", "tachyon.exe"), 0);
    }
}
