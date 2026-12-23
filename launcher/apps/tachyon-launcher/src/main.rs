#![windows_subsystem = "windows"]

use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::fs;
use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};
use std::sync::{Arc, Mutex};
use std::thread;
use std::time::Duration;
use sysinfo::System;
use tao::event::{Event, WindowEvent};
use tao::event_loop::{ControlFlow, EventLoopBuilder, EventLoopProxy};
use tao::window::{ResizeDirection, WindowBuilder};
use wry::{WebContext, WebViewBuilder};

mod runtimes;

#[cfg(windows)]
use std::os::windows::process::CommandExt;

const LOGO_PNG: &[u8] = include_bytes!("../../../../crates/larp-overlay/assets/tachyon.png");
const INDEX_HTML: &str = include_str!("ui.html");
const APP_JS: &str = include_str!("app.js");

#[derive(Debug, Clone)]
enum UserEvent {
    EvalJs(String),
    Drag,
    Resize(ResizeDirection),
    Minimize,
    Close,
}

#[derive(Debug, Serialize)]
struct SaveBackupInfo {
    name: String,
    files: usize,
    size_mb: f64,
}

#[derive(Debug, Serialize)]
struct SavesInfo {
    data_dir: String,
    current_files: usize,
    current_mb: f64,
    slots_count: usize,
    latest_slot: String,
    latest_secs: u64,
    backups: Vec<SaveBackupInfo>,
}

#[derive(Debug, Serialize)]
struct ModEntry {
    name: String,
    display_name: String,
    enabled: bool,
    is_dir: bool,
    size_kb: u64,
}

#[derive(Debug, Clone, Serialize)]
struct UserPresetInfo {
    id: String,
    name: String,
    updated_at: u64,
    console_profile: String,
    upscaler: String,
    upscaler_mode: String,
    resolution: String,
}

#[derive(Debug, Serialize)]
struct InitPayload {
    version: String,
    root_dir: String,
    game_dir: String,
    game_exe_ok: bool,
    larp_exe_path: String,
    larp_exe_ok: bool,
    data_dir: String,
    cache_dir: String,
    mods_dir: String,
    gpu_name: String,
    vram_gb: f64,
    vram_held_mb: u64,
    ram_gb: f64,
    cpu_threads: usize,
    os_name: String,
    options: HashMap<String, String>,
    user_presets: Vec<UserPresetInfo>,
    log_tail: String,
    env_preview: String,
    saves: SavesInfo,
    mods: Vec<ModEntry>,
    runtimes: Vec<runtimes::RuntimeStatus>,
    shader_files: usize,
    shader_mb: f64,
}

#[derive(Debug, Deserialize)]
#[serde(tag = "cmd", rename_all = "snake_case")]
enum IpcCmd {
    Init,
    Drag,
    Resize { dir: String },
    Minimize,
    Close,
    SetOption { key: String, value: String },
    ApplyPreset { profile: String },
    ApplyConsoleProfile { console: String },
    SaveUserPreset { name: String, overwrite_id: Option<String> },
    ApplyUserPreset { id: String },
    RenameUserPreset { id: String, new_name: String },
    DeleteUserPreset { id: String },
    PickGameDir,
    PickLocation { kind: String },
    Play { profile: Option<String> },
    Stop,
    OpenPath { target: String },
    RefreshLogs,
    BackupSaves,
    RestoreBackup { name: String },
    DeleteBackup { name: String },
    ImportSaves,
    AddMod,
    ToggleMod { name: String },
    RefreshMods,
    PickExtraModsDir { clear: bool },
    RefreshRuntimes,
    PickRuntimeDir,
    RemoveRuntimeDir { path: String },
    InstallRuntime { id: String },
    PrepareShaders { play_after: bool },
    ClearShaderCache,
    CreateShortcut,
    CheckUpdates,
    GetChangelog,
    OpenReleaseUrl { url: String },
    InstallUpdate { url: String, asset_name: Option<String> },
}

#[derive(Debug, Serialize)]
struct ReleaseEntry {
    tag: String,
    date: String,
    notes: String,
}

#[derive(Debug, Serialize)]
struct ChangelogResult {
    ok: bool,
    items: Vec<ReleaseEntry>,
    error: Option<String>,
}

#[derive(Debug, Serialize)]
struct UpdateCheckResult {
    status: &'static str,
    current: String,
    latest: Option<String>,
    url: Option<String>,
    download_url: Option<String>,
    asset_name: Option<String>,
    notes: Option<String>,
    error: Option<String>,
}

#[derive(Debug, Serialize)]
struct UpdateProgress {
    stage: &'static str,
    pct: u32,
    received: u64,
    total: u64,
    error: Option<String>,
}

fn parse_semver(v: &str) -> Option<(u64, u64, u64)> {
    let clean = v.trim().trim_start_matches(['v', 'V']);
    let core = clean.split(['-', '+']).next()?;
    let mut parts = core.split('.');
    let major = parts.next()?.parse::<u64>().ok()?;
    let minor = parts.next().unwrap_or("0").parse::<u64>().ok()?;
    let patch = parts.next().unwrap_or("0").parse::<u64>().ok()?;
    Some((major, minor, patch))
}

fn normalize_github_repo(raw: &str) -> Option<String> {
    let s = raw.trim().trim_end_matches('/');
    if s.is_empty() {
        return None;
    }
    let rest = s
        .strip_prefix("https://github.com/")
        .or_else(|| s.strip_prefix("http://github.com/"))
        .unwrap_or(s);
    let mut parts = rest.split('/').filter(|p| !p.is_empty());
    let owner = parts.next()?;
    let repo = parts.next()?.trim_end_matches(".git");
    if owner.is_empty() || repo.is_empty() {
        return None;
    }
    Some(format!("{owner}/{repo}"))
}

fn fetch_latest_release(
    agent: &ureq::Agent,
    api_url: &str,
    current: &str,
) -> Result<Option<UpdateCheckResult>, String> {
    let resp = agent
        .get(api_url)
        .set("Accept", "application/json")
        .set("User-Agent", &format!("tachyon-launcher/{current}"))
        .call();
    match resp {
        Ok(r) => {
            let body = r.into_string().map_err(|_| "Failed to read response".to_string())?;
            let v = serde_json::from_str::<serde_json::Value>(&body)
                .map_err(|_| "Invalid JSON response".to_string())?;
            let tag = v.get("tag_name").and_then(|x| x.as_str()).unwrap_or("").trim();
            let html_url = v.get("html_url").and_then(|x| x.as_str()).map(str::to_string);
            let notes = v.get("body").and_then(|x| x.as_str()).map(str::to_string);
            let assets = v.get("assets").and_then(|x| x.as_array());
            let picked_asset = assets.and_then(|arr| {
                arr.iter()
                    .find(|a| {
                        a.get("name")
                            .and_then(|n| n.as_str())
                            .is_some_and(|n| n.to_ascii_lowercase().ends_with(".zip"))
                    })
                    .or_else(|| {
                        arr.iter().find(|a| {
                            a.get("name")
                                .and_then(|n| n.as_str())
                                .is_some_and(|n| n.to_ascii_lowercase().ends_with(".exe"))
                        })
                    })
            });
            let download_url = picked_asset
                .and_then(|a| a.get("browser_download_url"))
                .and_then(|u| u.as_str())
                .map(str::to_string);
            let asset_name = picked_asset
                .and_then(|a| a.get("name"))
                .and_then(|n| n.as_str())
                .map(str::to_string);
            let latest_clean = tag.trim_start_matches(['v', 'V']).to_string();
            let is_newer = match (parse_semver(current), parse_semver(tag)) {
                (Some(c), Some(l)) => l > c,
                _ => !latest_clean.is_empty() && latest_clean != current,
            };
            Ok(Some(UpdateCheckResult {
                status: if is_newer { "available" } else { "up_to_date" },
                current: current.to_string(),
                latest: if latest_clean.is_empty() { None } else { Some(latest_clean) },
                url: html_url,
                download_url,
                asset_name,
                notes,
                error: None,
            }))
        }
        Err(ureq::Error::Status(404, _)) => Ok(None),
        Err(e) => Err(e.to_string()),
    }
}

fn check_updates(root: &Path) -> UpdateCheckResult {
    let current = env!("CARGO_PKG_VERSION").to_string();
    let opts = read_options(&root.join("options.ini"));
    let repo_raw = opts
        .get("update_repo")
        .map(String::as_str)
        .filter(|s| !s.trim().is_empty())
        .or_else(|| option_env!("TACHYON_UPDATE_REPO"))
        .unwrap_or("dred-rod/tachyon");
    let Some(repo) = normalize_github_repo(repo_raw) else {
        return UpdateCheckResult {
            status: "unconfigured",
            current,
            latest: None,
            url: None,
            download_url: None,
            asset_name: None,
            notes: None,
            error: None,
        };
    };
    let agent = ureq::AgentBuilder::new()
        .timeout(Duration::from_secs(6))
        .build();
    let endpoints = [
        format!("https://api.github.com/repos/{repo}/releases/latest"),
        format!("https://git.gtahub.st/api/v1/repos/{repo}/releases/latest"),
    ];
    let mut last_err: Option<String> = None;
    let mut saw_404 = false;
    for api_url in &endpoints {
        match fetch_latest_release(&agent, api_url, &current) {
            Ok(Some(res)) => return res,
            Ok(None) => saw_404 = true,
            Err(e) => last_err = Some(e),
        }
    }
    if saw_404 {
        UpdateCheckResult {
            status: "up_to_date",
            current,
            latest: None,
            url: Some(format!("https://github.com/{repo}/releases")),
            download_url: None,
            asset_name: None,
            notes: None,
            error: None,
        }
    } else {
        UpdateCheckResult {
            status: "error",
            current,
            latest: None,
            url: None,
            download_url: None,
            asset_name: None,
            notes: None,
            error: last_err,
        }
    }
}

fn spawn_update_check(root: &Path, proxy: &EventLoopProxy<UserEvent>) {
    let root_u = root.to_path_buf();
    let proxy_u = proxy.clone();
    thread::spawn(move || {
        let res = check_updates(&root_u);
        if let Ok(json) = serde_json::to_string(&res) {
            send_js(&proxy_u, format!("window.__onUpdateInfo({json})"));
        }
    });
}

fn fetch_releases_list(agent: &ureq::Agent, api_url: &str, current: &str) -> Result<Vec<ReleaseEntry>, String> {
    let resp = agent
        .get(api_url)
        .set("Accept", "application/json")
        .set("User-Agent", &format!("tachyon-launcher/{current}"))
        .call();
    match resp {
        Ok(r) => {
            let body = r.into_string().map_err(|_| "Failed to read response".to_string())?;
            let arr = serde_json::from_str::<Vec<serde_json::Value>>(&body)
                .map_err(|_| "Invalid JSON response".to_string())?;
            let mut items = Vec::with_capacity(arr.len());
            for v in arr {
                let tag = v.get("tag_name").and_then(|x| x.as_str()).unwrap_or("").trim().to_string();
                let raw_date = v
                    .get("published_at")
                    .or_else(|| v.get("created_at"))
                    .and_then(|x| x.as_str())
                    .unwrap_or("");
                let date = raw_date.get(..10).unwrap_or(raw_date).to_string();
                let notes = v.get("body").and_then(|x| x.as_str()).unwrap_or("").trim().to_string();
                if !tag.is_empty() {
                    items.push(ReleaseEntry { tag, date, notes });
                }
            }
            Ok(items)
        }
        Err(ureq::Error::Status(404, _)) => Ok(Vec::new()),
        Err(e) => Err(e.to_string()),
    }
}

fn parse_changelog_md(raw: &str) -> Vec<ReleaseEntry> {
    let mut items = Vec::new();
    let mut cur_tag: Option<String> = None;
    let mut cur_date = String::new();
    let mut cur_lines: Vec<&str> = Vec::new();
    let flush = |items: &mut Vec<ReleaseEntry>, tag: &mut Option<String>, date: &mut String, lines: &mut Vec<&str>| {
        if let Some(t) = tag.take() {
            let notes = lines.join("\n").trim().to_string();
            items.push(ReleaseEntry { tag: t, date: std::mem::take(date), notes });
        }
        lines.clear();
    };
    for line in raw.lines() {
        if let Some(rest) = line.strip_prefix("## ") {
            let trimmed = rest.trim();
            if let Some((tag_part, date_part)) = trimmed.split_once('(') {
                if tag_part.trim().starts_with('v') {
                    flush(&mut items, &mut cur_tag, &mut cur_date, &mut cur_lines);
                    cur_tag = Some(tag_part.trim().to_string());
                    cur_date = date_part.trim_end_matches(')').trim().to_string();
                    continue;
                }
            }
        }
        if cur_tag.is_some() {
            cur_lines.push(line);
        }
    }
    flush(&mut items, &mut cur_tag, &mut cur_date, &mut cur_lines);
    items
}

fn spawn_changelog_fetch(root: &Path, proxy: &EventLoopProxy<UserEvent>) {
    let disk = fs::read_to_string(root.join("CHANGELOG.md")).ok();
    let raw = disk.as_deref().unwrap_or(include_str!("../../../../CHANGELOG.md"));
    let items = parse_changelog_md(raw);
    let res = ChangelogResult { ok: true, items, error: None };
    if let Ok(json) = serde_json::to_string(&res) {
        send_js(proxy, format!("window.__onChangelog({json})"));
    }
}

fn emit_update_progress(proxy: &EventLoopProxy<UserEvent>, p: &UpdateProgress) {
    if let Ok(json) = serde_json::to_string(p) {
        send_js(proxy, format!("window.__onUpdateProgress({json})"));
    }
}

fn spawn_install_update(
    root: &Path,
    proxy: &EventLoopProxy<UserEvent>,
    url: String,
    asset_name: Option<String>,
) {
    let root_u = root.to_path_buf();
    let proxy_u = proxy.clone();
    thread::spawn(move || {
        if let Err(e) = run_install_update(&root_u, &proxy_u, &url, asset_name.as_deref()) {
            emit_update_progress(
                &proxy_u,
                &UpdateProgress {
                    stage: "error",
                    pct: 0,
                    received: 0,
                    total: 0,
                    error: Some(e.to_string()),
                },
            );
        }
    });
}

fn run_install_update(
    root: &Path,
    proxy: &EventLoopProxy<UserEvent>,
    url: &str,
    asset_name: Option<&str>,
) -> anyhow::Result<()> {
    use std::io::{Read, Write};
    if !url.starts_with("https://") {
        anyhow::bail!("Invalid update URL");
    }
    let tmp_dir = root.join("cache").join("update_tmp");
    let _ = fs::remove_dir_all(&tmp_dir);
    fs::create_dir_all(&tmp_dir)?;

    let fname = asset_name
        .filter(|s| !s.is_empty())
        .unwrap_or_else(|| if url.to_ascii_lowercase().ends_with(".exe") { "TachyonLauncher.exe" } else { "update.zip" });
    let archive_path = tmp_dir.join(fname);

    emit_update_progress(proxy, &UpdateProgress { stage: "downloading", pct: 0, received: 0, total: 0, error: None });
    let agent = ureq::AgentBuilder::new().timeout(Duration::from_secs(120)).build();
    let resp = agent
        .get(url)
        .set("User-Agent", &format!("tachyon-launcher/{}", env!("CARGO_PKG_VERSION")))
        .call()?;
    let total = resp
        .header("Content-Length")
        .and_then(|s| s.parse::<u64>().ok())
        .unwrap_or(0);
    let mut reader = resp.into_reader();
    let mut file = fs::File::create(&archive_path)?;
    let mut buf = [0u8; 65536];
    let mut received = 0u64;
    let mut last_pct = 999u32;
    loop {
        let n = reader.read(&mut buf)?;
        if n == 0 {
            break;
        }
        file.write_all(&buf[..n])?;
        received += n as u64;
        let pct = if total > 0 {
            ((received * 75) / total).min(75) as u32
        } else {
            15
        };
        if pct != last_pct {
            last_pct = pct;
            emit_update_progress(proxy, &UpdateProgress { stage: "downloading", pct, received, total, error: None });
        }
    }
    drop(file);

    emit_update_progress(proxy, &UpdateProgress { stage: "installing", pct: 80, received, total, error: None });
    let cur_exe = std::env::current_exe().unwrap_or_else(|_| root.join("TachyonLauncher.exe"));
    let staged_dir = tmp_dir.join("staged");
    fs::create_dir_all(&staged_dir)?;

    if fname.to_ascii_lowercase().ends_with(".zip") {
        let zf = fs::File::open(&archive_path)?;
        let mut archive = zip::ZipArchive::new(zf)?;
        let mut names = Vec::with_capacity(archive.len());
        for i in 0..archive.len() {
            if let Ok(entry) = archive.by_index(i) {
                names.push(entry.name().to_string());
            }
        }
        // Strip single common root folder if the archive wraps everything in one directory.
        let common_prefix = names
            .first()
            .and_then(|n| n.split('/').next())
            .filter(|first| !first.is_empty() && names.iter().all(|n| n.starts_with(&format!("{first}/"))))
            .map(|s| format!("{s}/"));

        let total_files = archive.len().max(1);
        for i in 0..archive.len() {
            let mut entry = archive.by_index(i)?;
            let raw_name = entry.name().replace('\\', "/");
            let rel = match &common_prefix {
                Some(p) => raw_name.strip_prefix(p).unwrap_or(&raw_name),
                None => raw_name.as_str(),
            };
            if rel.is_empty() || rel.contains("..") {
                continue;
            }
            let out_path = staged_dir.join(rel);
            if entry.is_dir() {
                let _ = fs::create_dir_all(&out_path);
                continue;
            }
            if let Some(parent) = out_path.parent() {
                let _ = fs::create_dir_all(parent);
            }
            let mut out = fs::File::create(&out_path)?;
            std::io::copy(&mut entry, &mut out)?;
            let pct = 80 + (((i + 1) * 18) / total_files) as u32;
            emit_update_progress(proxy, &UpdateProgress { stage: "installing", pct: pct.min(98), received, total, error: None });
        }
    } else {
        fs::copy(&archive_path, staged_dir.join("TachyonLauncher.exe"))?;
    }

    let pid = std::process::id();
    let script_path = tmp_dir.join("apply.ps1");
    let staged_str = staged_dir.display().to_string().replace('\'', "''");
    let root_str = root.display().to_string().replace('\'', "''");
    let tmp_str = tmp_dir.display().to_string().replace('\'', "''");
    let exe_str = cur_exe.display().to_string().replace('\'', "''");
    let ps_script = format!(
        "$ErrorActionPreference = 'SilentlyContinue'\r\n\
         Wait-Process -Id {pid} -Timeout 15\r\n\
         Start-Sleep -Milliseconds 200\r\n\
         $src = '{staged_str}'\r\n\
         $dst = '{root_str}'\r\n\
         $preserve = @('options.ini','controls.ini','bindings.ini')\r\n\
         Get-ChildItem -Path $src -Recurse -File | ForEach-Object {{\r\n\
           $rel = $_.FullName.Substring($src.Length).TrimStart('\\','/')\r\n\
           $target = Join-Path $dst $rel\r\n\
           if ($preserve -contains $_.Name -and (Test-Path $target)) {{ return }}\r\n\
           $parent = Split-Path -Parent $target\r\n\
           if (-not (Test-Path $parent)) {{ New-Item -ItemType Directory -Path $parent -Force | Out-Null }}\r\n\
           Copy-Item -LiteralPath $_.FullName -Destination $target -Force\r\n\
         }}\r\n\
         Remove-Item -LiteralPath '{tmp_str}' -Recurse -Force\r\n\
         Start-Process -FilePath '{exe_str}'\r\n"
    );
    fs::write(&script_path, ps_script)?;

    emit_update_progress(proxy, &UpdateProgress { stage: "restarting", pct: 100, received, total, error: None });
    thread::sleep(Duration::from_millis(250));
    #[cfg(windows)]
    {
        Command::new("powershell")
            .args(["-NoProfile", "-ExecutionPolicy", "Bypass", "-WindowStyle", "Hidden", "-File"])
            .arg(&script_path)
            .creation_flags(0x0800_0000)
            .spawn()?;
    }
    #[cfg(not(windows))]
    {
        Command::new(&cur_exe).spawn()?;
    }
    std::process::exit(0);
}

fn find_root_dir() -> PathBuf {
    if let Ok(exe) = std::env::current_exe()
        && let Some(dir) = exe.parent()
    {
        if dir.join("bin").join("launch.ps1").is_file() || dir.join("options.ini").is_file() {
            return dir.to_path_buf();
        }
    }
    std::env::current_dir().unwrap_or_else(|_| PathBuf::from("."))
}

fn read_options(path: &Path) -> HashMap<String, String> {
    let mut map = read_options_raw(path);
    let owned = map.get("owned_addons").cloned().unwrap_or_default().to_ascii_uppercase();
    if owned.split(',').any(|s| s.trim() == "9PN4LLBR8RCH") {
        map.insert("ultimate_edition".to_string(), "on".to_string());
    }
    if owned.split(',').any(|s| s.trim() == "9PLVSSH8849X") {
        map.insert("vice_city_pack".to_string(), "on".to_string());
    }
    map
}

fn read_options_raw(path: &Path) -> HashMap<String, String> {
    let mut map = HashMap::new();
    let Ok(text) = fs::read_to_string(path) else {
        return map;
    };
    for line in text.lines() {
        let trimmed = line.trim();
        if trimmed.is_empty() || trimmed.starts_with(';') || trimmed.starts_with('#') {
            continue;
        }
        if let Some((k, v)) = trimmed.split_once('=') {
            map.insert(k.trim().to_string(), v.trim().to_string());
        }
    }
    map
}

fn write_option(path: &Path, key: &str, value: &str) -> std::io::Result<()> {
    let content = fs::read_to_string(path).unwrap_or_default();
    let mut lines: Vec<String> = content.lines().map(|l| l.to_string()).collect();
    let mut found = false;
    let mut commented_idx: Option<usize> = None;

    for (idx, line) in lines.iter_mut().enumerate() {
        let trimmed = line.trim();
        if let Some(rest) = trimmed.strip_prefix(';').or_else(|| trimmed.strip_prefix('#')) {
            if let Some((k, _)) = rest.trim().split_once('=') {
                if k.trim() == key && commented_idx.is_none() {
                    commented_idx = Some(idx);
                }
            }
            continue;
        }
        if let Some((k, _)) = trimmed.split_once('=') {
            if k.trim() == key {
                *line = format!("{key} = {value}");
                found = true;
                break;
            }
        }
    }

    if !found {
        if let Some(idx) = commented_idx {
            lines[idx] = format!("{key} = {value}");
        } else {
            lines.push(format!("{key} = {value}"));
        }
    }

    let mut out = lines.join("\r\n");
    if !out.ends_with("\r\n") {
        out.push_str("\r\n");
    }
    fs::write(path, out)
}

fn read_game_dir(root: &Path) -> (String, bool) {
    let path = root.join("game-dir.txt");
    let dir = fs::read_to_string(path)
        .unwrap_or_default()
        .lines()
        .next()
        .unwrap_or("")
        .trim()
        .to_string();
    let ok = !dir.is_empty() && Path::new(&dir).join("game_scarlett_master.exe").is_file();
    (dir, ok)
}

fn dir_stats(path: &Path) -> (usize, u64) {
    let Ok(entries) = fs::read_dir(path) else {
        return (0, 0);
    };
    let mut files = 0usize;
    let mut bytes = 0u64;
    for entry in entries.flatten() {
        let p = entry.path();
        if p.is_dir() {
            let (f, b) = dir_stats(&p);
            files += f;
            bytes += b;
        } else if let Ok(meta) = entry.metadata() {
            files += 1;
            bytes += meta.len();
        }
    }
    (files, bytes)
}

fn copy_dir_recursive(src: &Path, dst: &Path) -> std::io::Result<()> {
    fs::create_dir_all(dst)?;
    for entry in fs::read_dir(src)? {
        let entry = entry?;
        let p = entry.path();
        let target = dst.join(entry.file_name());
        if p.is_dir() {
            copy_dir_recursive(&p, &target)?;
        } else {
            fs::copy(&p, &target)?;
        }
    }
    Ok(())
}

fn scan_save_slots(dir: &Path, slots: &mut usize, latest_secs: &mut u64, latest_slot: &mut String) {
    let Ok(entries) = fs::read_dir(dir) else { return };
    for entry in entries.flatten() {
        let p = entry.path();
        let name = entry.file_name().to_string_lossy().to_string();
        if p.is_dir() {
            if name.to_uppercase().starts_with("SARC") {
                *slots += 1;
                if let Ok(meta) = entry.metadata().and_then(|m| m.modified()) {
                    let secs = meta.duration_since(std::time::UNIX_EPOCH).unwrap_or_default().as_secs();
                    if secs >= *latest_secs {
                        *latest_secs = secs;
                        *latest_slot = name;
                    }
                }
            } else {
                scan_save_slots(&p, slots, latest_secs, latest_slot);
            }
        }
    }
}

fn resolve_larp_exe(root: &Path, opts: &HashMap<String, String>) -> PathBuf {
    opts.get("larp_exe_path")
        .filter(|s| !s.is_empty())
        .map(PathBuf::from)
        .unwrap_or_else(|| root.join("bin").join("tachyon.exe"))
}

fn find_profile_dir(data_dir: &Path) -> Option<PathBuf> {
    let entries = fs::read_dir(data_dir).ok()?;
    for entry in entries.flatten() {
        let p = entry.path();
        if p.is_dir() && (p.join("settings.ini").is_file() || p.join("menu_style.ini").is_file()) {
            return Some(p);
        }
    }
    None
}

fn resolve_data_dir(root: &Path, opts: &HashMap<String, String>) -> PathBuf {
    opts.get("data_dir")
        .filter(|s| !s.is_empty())
        .map(PathBuf::from)
        .unwrap_or_else(|| root.join("data"))
}

fn resolve_cache_dir(root: &Path, opts: &HashMap<String, String>) -> PathBuf {
    opts.get("cache_dir")
        .filter(|s| !s.is_empty())
        .map(PathBuf::from)
        .unwrap_or_else(|| root.join("cache"))
}

fn list_saves(root: &Path) -> SavesInfo {
    let opts = read_options(&root.join("options.ini"));
    let data_dir = resolve_data_dir(root, &opts);
    let (current_files, current_bytes) = dir_stats(&data_dir);
    let mut slots_count = 0usize;
    let mut latest_secs = 0u64;
    let mut latest_slot = String::new();
    scan_save_slots(&data_dir, &mut slots_count, &mut latest_secs, &mut latest_slot);
    let backup_root = root.join("saves-backup");
    let mut backups = Vec::new();
    if let Ok(entries) = fs::read_dir(&backup_root) {
        for entry in entries.flatten() {
            let p = entry.path();
            if p.is_dir() {
                let (files, bytes) = dir_stats(&p);
                backups.push(SaveBackupInfo {
                    name: entry.file_name().to_string_lossy().to_string(),
                    files,
                    size_mb: bytes as f64 / (1024.0 * 1024.0),
                });
            }
        }
    }
    backups.sort_by(|a, b| b.name.cmp(&a.name));
    SavesInfo {
        data_dir: data_dir.display().to_string(),
        current_files,
        current_mb: current_bytes as f64 / (1024.0 * 1024.0),
        slots_count,
        latest_slot,
        latest_secs,
        backups,
    }
}

fn extra_mods_dir(root: &Path) -> Option<PathBuf> {
    read_options(&root.join("options.ini"))
        .get("extra_mods_dir")
        .map(|s| s.trim())
        .filter(|s| !s.is_empty())
        .map(PathBuf::from)
}

fn scan_mods_dir(dir: &Path, out: &mut Vec<ModEntry>) {
    let Ok(entries) = fs::read_dir(dir) else {
        return;
    };
    for entry in entries.flatten() {
        let name = entry.file_name().to_string_lossy().to_string();
        if name.starts_with('.') {
            continue;
        }
        let p = entry.path();
        let is_dir = p.is_dir();
        let enabled = !name.ends_with(".disabled");
        let display_name = name.strip_suffix(".disabled").unwrap_or(&name).to_string();
        let bytes = if is_dir {
            dir_stats(&p).1
        } else {
            entry.metadata().map_or(0, |m| m.len())
        };
        if out.iter().any(|m| m.name.eq_ignore_ascii_case(&name)) {
            continue;
        }
        out.push(ModEntry {
            name,
            display_name,
            enabled,
            is_dir,
            size_kb: (bytes + 1023) / 1024,
        });
    }
}

fn list_mods(root: &Path) -> Vec<ModEntry> {
    let mut out = Vec::new();
    let mods_dir = root.join("mods");
    scan_mods_dir(&mods_dir, &mut out);
    if let Some(extra) = extra_mods_dir(root) {
        if !extra.eq(&mods_dir) {
            scan_mods_dir(&extra, &mut out);
        }
    }
    out.sort_by(|a, b| a.display_name.to_lowercase().cmp(&b.display_name.to_lowercase()));
    out
}

fn read_log_tail(root: &Path) -> String {
    let log_path = root.join("logs").join("play.log");
    let Ok(text) = fs::read_to_string(log_path) else {
        return "Лог logs\\play.log пока пуст или не создан.".to_string();
    };
    let lines: Vec<&str> = text.lines().collect();
    let start = lines.len().saturating_sub(300);
    lines[start..].join("\n")
}

fn read_env_preview(root: &Path) -> String {
    let env_path = root.join("env.ini");
    fs::read_to_string(env_path).unwrap_or_else(|_| "; env.ini не найден".to_string())
}

#[cfg(windows)]
fn detect_gpu() -> (String, f64, u64) {
    use windows::Win32::Graphics::Dxgi::{
        CreateDXGIFactory1, DXGI_MEMORY_SEGMENT_GROUP_LOCAL, DXGI_QUERY_VIDEO_MEMORY_INFO,
        IDXGIAdapter3, IDXGIFactory1,
    };
    use windows::core::Interface;
    unsafe {
        if let Ok(factory) = CreateDXGIFactory1::<IDXGIFactory1>() {
            let mut best: Option<(String, u64, u64)> = None;
            let mut i = 0;
            while let Ok(adapter) = factory.EnumAdapters1(i) {
                i += 1;
                if let Ok(desc) = adapter.GetDesc1() {
                    if desc.VendorId == 0x1414 {
                        continue; // Skip Microsoft Basic Render Driver
                    }
                    let vram = desc.DedicatedVideoMemory as u64;
                    let mut held_mb = 0u64;
                    if let Ok(a3) = adapter.cast::<IDXGIAdapter3>() {
                        let mut info = DXGI_QUERY_VIDEO_MEMORY_INFO::default();
                        if a3
                            .QueryVideoMemoryInfo(0, DXGI_MEMORY_SEGMENT_GROUP_LOCAL, &mut info)
                            .is_ok()
                        {
                            held_mb = vram.saturating_sub(info.Budget) / (1024 * 1024);
                        }
                    }
                    let name_len = desc
                        .Description
                        .iter()
                        .position(|&c| c == 0)
                        .unwrap_or(desc.Description.len());
                    let name = String::from_utf16_lossy(&desc.Description[..name_len])
                        .trim()
                        .to_string();
                    if best.as_ref().is_none_or(|(_, bv, _)| vram > *bv) {
                        best = Some((name, vram, held_mb));
                    }
                }
            }
            if let Some((name, vram, held_mb)) = best {
                return (name, vram as f64 / (1024.0 * 1024.0 * 1024.0), held_mb);
            }
        }
    }
    ("Unknown GPU".to_string(), 0.0, 0)
}

#[cfg(not(windows))]
fn detect_gpu() -> (String, f64, u64) {
    ("GPU".to_string(), 0.0, 0)
}

const GAME_SETTINGS_KEYS: &[&str] = &[
    "texture_detail",
    "crowd_density",
    "traffic_density",
    "upscaler_mode",
    "upscaler_sharpening",
    "frame_generator",
    "frame_generation",
    "first_person",
    "language",
    "scaling_mode",
    "taa",
    "motion_blur",
    "motion_blur_scale",
    "motion_blur_limit",
    "sync_interval",
    "async_compute_enabled",
    "texture_bias",
    "reflex",
    "frame_warp",
    "aniso_16",
    "depth_of_field",
    "vignette",
    "aim_vignette",
    "rt_ultra",
    "reflection_quality",
    "imposter_quality",
    "directional_shadow_quality",
    "local_shadow_quality",
    "rt_directional_shadows",
    "rt_local_shadows",
    "rt_lod_light_shadows",
    "rt_dynamic_shadows",
    "bvh_quality",
    "directional_screen_space_shadow_quality",
    "world_height_shadow_quality",
    "shadow_alpha_shadow_quality",
    "shadow_alpha_tinted_shadows",
    "shadow_grass_shadows",
    "shadow_long_shadows",
    "shadow_particle_shadows",
    "shadow_soft_shadows",
    "global_illumination_quality",
    "volumetrics_quality",
    "lighting_quality",
    "volumetrics_lighting_quality",
    "volumetrics_raymarch_resolution_unclamped",
    "alpha_transmission",
    "subsurface_scatter_quality",
    "lens_flares_screen_res_div_exponent",
    "timecycle_quality",
    "water_quality",
    "mirror_quality",
    "water_lighting_quality",
    "water_reflection_res_x",
    "water_reflection_res_y",
    "water_reflection_ssr",
    "water_simulation_quality",
    "water_surface_wave_sim_quality",
    "water_tessellation_quality",
    "ssro_sample_count",
    "grass_lod",
    "lod_scale",
    "tex_lod_scale_global",
    "tex_lod_scale_mat_high",
    "tex_lod_scale_mat_med",
    "tex_lod_scale_mat_low",
    "tex_lod_scale_buildings",
    "tex_lod_scale_objects",
    "tex_lod_scale_hd",
    "tex_lod_scale_orphan_hd",
    "tex_lod_scale_lod",
    "tex_lod_scale_slod1",
    "tex_lod_scale_slod2",
    "tex_lod_scale_slod3",
    "tex_lod_scale_slod4",
    "texture_quality",
    "texture_streaming_quality",
    "max_tex_upgrades_per_frame",
    "manual_mip_bias",
    "decoration_resolution_shift",
    "small_cull_threshold",
    "sharpen_intensity",
    "particle_quality",
    "tree_quality",
    "vehicle_hd_count",
    "vehicle_lod_bias",
    "vehicle_max_texture_quality",
    "damage_models_enabled",
    "ped_max_texture_quality",
    "ped_prop_max_texture_quality",
    "weapon_max_texture_quality",
    "hair_gpu_memory_budget",
    "hair_simulation_quality",
    "fur_display_quality",
    "tree_tessellation_enabled",
    "tessellation",
    "pom_quality",
    "decal_quality",
    "deepsurface_quality",
    "map_msaa",
    "vrs_enabled",
    "transfer_queues_enabled",
    "desired_fps",
    "graphics_quality_preset",
];

fn build_init_payload(root: &Path) -> InitPayload {
    let mut sys = System::new();
    sys.refresh_memory();
    sys.refresh_cpu_all();
    let cpu_threads = sys.cpus().len();
    let os_name = System::long_os_version().unwrap_or_else(|| "Windows".to_string());
    let ram_gb = sys.total_memory() as f64 / (1024.0 * 1024.0 * 1024.0);
    let (gpu_name, vram_gb, vram_held_mb) = detect_gpu();
    let (game_dir, game_exe_ok) = read_game_dir(root);
    let mut options = read_options(&root.join("options.ini"));
    if !options.contains_key("resolution") {
        let _ = write_option(&root.join("options.ini"), "resolution", "monitor");
        options.insert("resolution".to_string(), "monitor".to_string());
    }
    if !options.contains_key("launcher_preset") {
        let rec = recommended_preset_for_hw(vram_gb);
        apply_preset(root, rec);
        options = read_options(&root.join("options.ini"));
    }
    if !options.contains_key("console_profile") {
        let cp = if options.get("_console").map(String::as_str) == Some("s") {
            "series-s"
        } else {
            "series-x"
        };
        options.insert("console_profile".to_string(), cp.to_string());
    }
    let controls_path = options
        .get("bindings_path")
        .filter(|s| !s.is_empty())
        .map(PathBuf::from)
        .filter(|p| p.is_file())
        .unwrap_or_else(|| root.join("controls.ini"));
    let ctrl_raw = read_options_raw(&controls_path);
    for (ck, def) in [
        ("NativeAim", "1"),
        ("AimSensitivity", "0.0015"),
        ("InvertY", "0"),
        ("MenuMouse", "1"),
        ("WheelWeaponSwitch", "1"),
        ("KeyboardDriving", "1"),
        ("VehicleAutoCenter", "auto"),
        ("NativeActions", "1"),
        ("SprintMode", "tap"),
    ] {
        let val = ctrl_raw.get(ck).cloned().unwrap_or_else(|| def.to_string());
        options.insert(format!("ctrl_{ck}"), val);
    }
    let larp_exe = resolve_larp_exe(root, &options);
    let larp_exe_ok = larp_exe.is_file();
    let data_dir = resolve_data_dir(root, &options);
    let profile_dir = find_profile_dir(&data_dir);
    let settings_path = profile_dir
        .as_ref()
        .map(|p| p.join("settings.ini"))
        .filter(|p| p.is_file())
        .unwrap_or_else(|| data_dir.join("settings.ini"));
    let game_settings = read_options_raw(&settings_path);
    for &k in GAME_SETTINGS_KEYS {
        if !options.contains_key(k)
            && let Some(v) = game_settings.get(k)
            && v != "default"
        {
            options.insert(k.to_string(), v.clone());
        }
    }
    if !options.contains_key("upscaler")
        && let Some(up) = game_settings.get("upscaler")
    {
        if up.eq_ignore_ascii_case("dlss-rr") {
            options.insert("upscaler".to_string(), "dlss".to_string());
            options.entry("ray_reconstruction".to_string()).or_insert_with(|| "on".to_string());
        } else if up != "default" {
            options.insert("upscaler".to_string(), up.clone());
            options.entry("ray_reconstruction".to_string()).or_insert_with(|| "off".to_string());
        }
    }
    if let Some(pdir) = &profile_dir {
        let style_settings = read_options_raw(&pdir.join("menu_style.ini"));
        for k in [
            "display_mode",
            "hide_pipeline_banner",
            "menu_opacity",
            "menu_scale",
            "panel_opacity",
            "panel_scale",
            "panel_offset_x",
            "panel_offset_y",
        ] {
            if !options.contains_key(k)
                && let Some(v) = style_settings.get(k)
            {
                options.insert(k.to_string(), v.clone());
            }
        }
        if !options.contains_key("perf_overlay")
            && let Some(ov) = style_settings.get("perf_overlay")
        {
            let mapped = if ov == "mini" { "small" } else { ov.as_str() };
            options.insert("perf_overlay".to_string(), mapped.to_string());
        }
    }
    let cache_dir = resolve_cache_dir(root, &options);
    let log_tail = read_log_tail(root);
    let env_preview = read_env_preview(root);
    let saves = list_saves(root);
    let mods = list_mods(root);
    let runtimes = runtimes::check_all(root);
    let (shader_files, shader_bytes) = dir_stats(&cache_dir.join("shaders"));
    let user_presets = list_user_presets(root);
    InitPayload {
        version: env!("CARGO_PKG_VERSION").to_string(),
        root_dir: root.display().to_string(),
        game_dir,
        game_exe_ok,
        larp_exe_path: larp_exe.display().to_string(),
        larp_exe_ok,
        data_dir: data_dir.display().to_string(),
        cache_dir: cache_dir.display().to_string(),
        mods_dir: root.join("mods").display().to_string(),
        gpu_name,
        vram_gb,
        vram_held_mb,
        ram_gb,
        cpu_threads,
        os_name,
        options,
        user_presets,
        log_tail,
        env_preview,
        saves,
        mods,
        runtimes,
        shader_files,
        shader_mb: shader_bytes as f64 / (1024.0 * 1024.0),
    }
}

fn send_js(proxy: &EventLoopProxy<UserEvent>, script: String) {
    let _ = proxy.send_event(UserEvent::EvalJs(script));
}

#[cfg(windows)]
fn style_window(window: &tao::window::Window) {
    use tao::platform::windows::WindowExtWindows;
    use windows::Win32::Foundation::HWND;
    use windows::Win32::Graphics::Dwm::{
        DWMWA_USE_IMMERSIVE_DARK_MODE, DWMWA_WINDOW_CORNER_PREFERENCE, DWMWCP_ROUND,
        DwmSetWindowAttribute,
    };
    let hwnd = HWND(window.hwnd() as *mut _);
    let dark: i32 = 1;
    let round: i32 = DWMWCP_ROUND.0;
    unsafe {
        let _ = DwmSetWindowAttribute(
            hwnd,
            DWMWA_USE_IMMERSIVE_DARK_MODE,
            &dark as *const _ as *const _,
            std::mem::size_of::<i32>() as u32,
        );
        let _ = DwmSetWindowAttribute(
            hwnd,
            DWMWA_WINDOW_CORNER_PREFERENCE,
            &round as *const _ as *const _,
            std::mem::size_of::<i32>() as u32,
        );
    }
}

fn normalize_launch_profile(p: Option<&str>) -> Option<&'static str> {
    match p.map(str::trim).unwrap_or("") {
        "PS5 Pro" | "ps5-pro" => Some("PS5 Pro"),
        "XSX" | "Series X (XSX)" | "Series X" | "series-x" => Some("XSX"),
        "Series S" | "Series S (XSS)" | "series-s" => Some("Series S"),
        _ => None,
    }
}

fn apply_overlay_env(root: &Path, cmd: &mut Command) {
    let opts = read_options(&root.join("options.ini"));
    for (k, env_name) in [
        ("perf_overlay", "LARP_PERF_OVERLAY"),
        ("panel_scale", "LARP_PANEL_SCALE"),
        ("menu_scale", "LARP_MENU_SCALE"),
        ("menu_opacity", "LARP_MENU_OPACITY"),
        ("panel_opacity", "LARP_PANEL_OPACITY"),
        ("panel_offset_x", "LARP_PANEL_OFFSET_X"),
        ("panel_offset_y", "LARP_PANEL_OFFSET_Y"),
        ("frame_warp_reach", "LARP_FRAME_WARP_MAX_DEG"),
        ("rt_ultra", "LARP_RT_ULTRA"),
    ] {
        if let Some(v) = opts.get(k).filter(|s| !s.is_empty()) {
            cmd.env(env_name, v);
        }
    }
    if let Some(rr) = opts.get("ray_reconstruction").filter(|s| !s.is_empty()) {
        cmd.env("LARP_RR", if rr == "on" { "1" } else { "0" });
    }
    if let Some(fg) = opts.get("frame_warp_with_fg").filter(|s| !s.is_empty()) {
        cmd.env("LARP_FRAME_WARP_WITH_FG", if fg == "on" { "1" } else { "0" });
    }
    if opts.get("native_mods").map(|s| s.as_str()) == Some("off") {
        cmd.env("LARP_NO_MODS", "1");
    }
    if let Some(dir) = opts.get("extra_mods_dir").filter(|s| !s.is_empty()) {
        cmd.env("LARP_MODS_DIR", dir);
    }
    if let Some(dir) = opts.get("cache_dir").filter(|s| !s.is_empty()) {
        cmd.env("LARP_CACHE_DIR", dir);
    }
    if let Some(dir) = opts.get("data_dir").filter(|s| !s.is_empty()) {
        cmd.env("LARP_DATA_DIR", dir);
    }
    if let Some(p) = opts.get("bindings_path").filter(|s| !s.is_empty()) {
        cmd.env("LARP_BINDINGS", p);
    }
}

fn recommended_preset_for_hw(vram_gb: f64) -> &'static str {
    if vram_gb > 0.0 && vram_gb < 7.0 {
        "max-fps"
    } else if vram_gb >= 7.0 && vram_gb < 11.0 {
        "performance"
    } else if vram_gb >= 15.0 {
        "quality"
    } else {
        "balanced"
    }
}

fn nvidia_caps(gpu_name: &str) -> (bool, bool, bool) {
    let lower = gpu_name.to_ascii_lowercase();
    let is_nvidia = lower.contains("nvidia");
    if !is_nvidia {
        return (false, false, false);
    }
    let compact: String = lower.chars().filter(|c| !c.is_whitespace()).collect();
    let is_rtx = compact.contains("rtx") || compact.contains("ada") || compact.contains("blackwell");
    let is_rtx_40_plus = compact.contains("rtx40")
        || compact.contains("rtx50")
        || compact.contains("ada")
        || compact.contains("blackwell");
    (true, is_rtx, is_rtx_40_plus)
}

const PS5_PRO_DETAIL: &[(&str, &str)] = &[
    ("bvh_quality", "ultra"),
    ("rt_directional_shadows", "low"),
    ("rt_lod_light_shadows", "on"),
    ("rt_dynamic_shadows", "on"),
    ("global_illumination_quality", "high"),
    ("reflection_quality", "high"),
    ("mirror_quality", "high"),
    ("directional_shadow_quality", "high"),
    ("local_shadow_quality", "high"),
    ("shadow_soft_shadows", "high"),
    ("directional_screen_space_shadow_quality", "2"),
    ("lighting_quality", "high"),
    ("particle_quality", "high"),
    ("subsurface_scatter_quality", "high"),
    ("tessellation", "high"),
    ("texture_quality", "high"),
    ("volumetrics_quality", "medium"),
    ("water_quality", "high"),
    ("async_compute_enabled", "off"),
    ("damage_models_enabled", "on"),
    ("decal_quality", "high"),
    ("decoration_resolution_shift", "0"),
    ("deepsurface_quality", "high"),
    ("fur_display_quality", "high"),
    ("hair_gpu_memory_budget", "high"),
    ("hair_simulation_quality", "high"),
    ("texture_streaming_quality", "high"),
    ("max_tex_upgrades_per_frame", "20"),
    ("ped_max_texture_quality", "ultra"),
    ("ped_prop_max_texture_quality", "ultra"),
    ("local_shadow_quality", "medium"),
    ("pom_quality", "high"),
    ("shadow_alpha_shadow_quality", "high"),
    ("shadow_alpha_tinted_shadows", "on"),
    ("shadow_grass_shadows", "high"),
    ("shadow_long_shadows", "on"),
    ("shadow_particle_shadows", "on"),
    ("tree_tessellation_enabled", "off"),
    ("vehicle_max_texture_quality", "ultra"),
    ("vehicle_hd_count", "2"),
    ("volumetrics_lighting_quality", "medium"),
    ("volumetrics_raymarch_resolution_unclamped", "on"),
    ("water_lighting_quality", "high"),
    ("water_simulation_quality", "high"),
    ("water_surface_wave_sim_quality", "high"),
    ("weapon_max_texture_quality", "high"),
    ("map_msaa", "on"),
    ("vrs_enabled", "off"),
    ("timecycle_quality", "medium"),
];

#[derive(Debug, Clone, Serialize, Deserialize)]
struct UserPresetFile {
    id: String,
    name: String,
    updated_at: u64,
    console_profile: String,
    options: HashMap<String, String>,
    settings: HashMap<String, String>,
}

fn user_presets_dir(root: &Path) -> PathBuf {
    let opts = read_options(&root.join("options.ini"));
    resolve_data_dir(root, &opts).join("presets")
}

fn is_non_preset_option_key(k: &str) -> bool {
    matches!(
        k,
        "game_dir"
            | "larp_exe_path"
            | "data_dir"
            | "cache_dir"
            | "bindings_path"
            | "launcher_language"
            | "owned_addons"
            | "auto_minimize"
            | "launcher_preset"
            | "_console"
            | "console_profile"
            | "mods_extra_dirs"
            | "ultimate_edition"
            | "vice_city_pack"
            | "movies"
            | "language"
            | "first_person"
            | "kbm_controls"
            | "mixed_input"
            | "prompts"
            | "ds_triggers"
            | "ds_trigger_rumble"
            | "ds_trigger_strength"
            | "ds_haptics"
            | "ds_haptics_gain"
            | "ds_lightbar"
    ) || k.starts_with("ctrl_")
}

fn translit_char(ch: char) -> &'static str {
    match ch.to_lowercase().next().unwrap_or(ch) {
        'а' => "a", 'б' => "b", 'в' => "v", 'г' => "g", 'д' => "d", 'е' | 'ё' => "e",
        'ж' => "zh", 'з' => "z", 'и' | 'й' => "i", 'к' => "k", 'л' => "l", 'м' => "m",
        'н' => "n", 'о' => "o", 'п' => "p", 'р' => "r", 'с' => "s", 'т' => "t",
        'у' => "u", 'ф' => "f", 'х' => "h", 'ц' => "ts", 'ч' => "ch", 'ш' => "sh",
        'щ' => "sch", 'ы' => "y", 'э' => "e", 'ю' => "yu", 'я' => "ya",
        'ъ' | 'ь' => "",
        _ => "",
    }
}

fn sanitize_preset_id(name: &str) -> String {
    let mut s = String::new();
    let mut last_dash = false;
    for ch in name.trim().chars() {
        let lower = ch.to_ascii_lowercase();
        if lower.is_ascii_alphanumeric() {
            s.push(lower);
            last_dash = false;
        } else {
            let tr = translit_char(ch);
            if !tr.is_empty() {
                s.push_str(tr);
                last_dash = false;
            } else if !last_dash && !s.is_empty() {
                s.push('-');
                last_dash = true;
            }
        }
    }
    let trimmed = s.trim_matches('-').to_string();
    if trimmed.is_empty() {
        let ts = std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .map(|d| d.as_secs())
            .unwrap_or(0);
        format!("preset-{ts}")
    } else {
        trimmed
    }
}

fn list_user_presets(root: &Path) -> Vec<UserPresetInfo> {
    let dir = user_presets_dir(root);
    let Ok(entries) = fs::read_dir(&dir) else {
        return Vec::new();
    };
    let mut out = Vec::new();
    for entry in entries.flatten() {
        let path = entry.path();
        if path.extension().and_then(|e| e.to_str()) != Some("json") {
            continue;
        }
        if let Ok(raw) = fs::read_to_string(&path)
            && let Ok(p) = serde_json::from_str::<UserPresetFile>(&raw)
        {
            out.push(UserPresetInfo {
                id: p.id,
                name: p.name,
                updated_at: p.updated_at,
                console_profile: p.console_profile,
                upscaler: p.options.get("upscaler").cloned().unwrap_or_else(|| "default".into()),
                upscaler_mode: p.options.get("upscaler_mode").cloned().unwrap_or_else(|| "default".into()),
                resolution: p.options.get("resolution").cloned().unwrap_or_else(|| "monitor".into()),
            });
        }
    }
    out.sort_by(|a, b| b.updated_at.cmp(&a.updated_at).then_with(|| a.name.cmp(&b.name)));
    out
}

fn save_user_preset(root: &Path, name: &str, overwrite_id: Option<&str>) -> Option<String> {
    let clean_name = name.trim();
    if clean_name.is_empty() && overwrite_id.is_none() {
        return None;
    }
    let dir = user_presets_dir(root);
    let _ = fs::create_dir_all(&dir);
    let opts_path = root.join("options.ini");
    let opts = read_options(&opts_path);
    let data_dir = resolve_data_dir(root, &opts);
    let game_settings_path = find_profile_dir(&data_dir)
        .unwrap_or_else(|| data_dir.clone())
        .join("settings.ini");
    let game_settings = read_options_raw(&game_settings_path);
    let style_settings = find_profile_dir(&data_dir)
        .map(|p| read_options_raw(&p.join("menu_style.ini")))
        .unwrap_or_default();

    let id = if let Some(oid) = overwrite_id.map(str::trim).filter(|s| !s.is_empty()) {
        oid.to_string()
    } else {
        let base = sanitize_preset_id(clean_name);
        let mut candidate = base.clone();
        let mut n = 2usize;
        while dir.join(format!("{candidate}.json")).exists() {
            candidate = format!("{base}-{n}");
            n += 1;
        }
        candidate
    };

    let existing_name = fs::read_to_string(dir.join(format!("{id}.json")))
        .ok()
        .and_then(|r| serde_json::from_str::<UserPresetFile>(&r).ok())
        .map(|p| p.name);
    let final_name = if clean_name.is_empty() {
        existing_name.unwrap_or_else(|| id.clone())
    } else {
        clean_name.to_string()
    };

    let mut saved_opts = HashMap::new();
    for (k, v) in &opts {
        if !is_non_preset_option_key(k) {
            saved_opts.insert(k.clone(), v.clone());
        }
    }
    for k in [
        "display_mode",
        "hide_pipeline_banner",
        "menu_opacity",
        "menu_scale",
        "panel_opacity",
        "panel_scale",
        "panel_offset_x",
        "panel_offset_y",
        "perf_overlay",
    ] {
        if !saved_opts.contains_key(k)
            && let Some(v) = style_settings.get(k)
        {
            let val = if k == "perf_overlay" && v == "mini" {
                "small".to_string()
            } else {
                v.clone()
            };
            saved_opts.insert(k.to_string(), val);
        }
    }

    let mut saved_settings = HashMap::new();
    for &k in GAME_SETTINGS_KEYS {
        if let Some(v) = game_settings.get(k) {
            saved_settings.insert(k.to_string(), v.clone());
        }
    }
    for k in ["upscaler", "rr_mode"] {
        if let Some(v) = game_settings.get(k) {
            saved_settings.insert(k.to_string(), v.clone());
        }
    }

    let console_profile = opts
        .get("console_profile")
        .cloned()
        .unwrap_or_else(|| if opts.get("_console").map(String::as_str) == Some("s") { "series-s".into() } else { "series-x".into() });
    let now = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or(0);

    let file = UserPresetFile {
        id: id.clone(),
        name: final_name,
        updated_at: now,
        console_profile,
        options: saved_opts,
        settings: saved_settings,
    };
    if let Ok(json) = serde_json::to_string_pretty(&file)
        && fs::write(dir.join(format!("{id}.json")), json).is_ok()
    {
        let _ = write_option(&opts_path, "launcher_preset", &format!("user:{id}"));
        return Some(id);
    }
    None
}

fn apply_user_preset(root: &Path, id: &str) {
    let path = user_presets_dir(root).join(format!("{id}.json"));
    let Ok(raw) = fs::read_to_string(&path) else {
        return;
    };
    let Ok(preset) = serde_json::from_str::<UserPresetFile>(&raw) else {
        return;
    };
    let opts_path = root.join("options.ini");
    let current_opts = read_options(&opts_path);
    let data_dir = resolve_data_dir(root, &current_opts);
    let pdir = find_profile_dir(&data_dir).unwrap_or_else(|| data_dir.clone());
    let game_settings_path = pdir.join("settings.ini");
    let style_path = pdir.join("menu_style.ini");

    // Reset all preset-managed settings so no stale overrides leak from previous presets.
    for (k, _) in &current_opts {
        if !is_non_preset_option_key(k) {
            let _ = write_option(&opts_path, k, "default");
        }
    }
    for &k in GAME_SETTINGS_KEYS {
        if !matches!(k, "language" | "first_person") {
            let _ = write_option(&game_settings_path, k, "default");
            let _ = write_option(&opts_path, k, "default");
        }
    }
    let console_flag = if preset.console_profile == "series-s" { "s" } else { "x" };
    let _ = write_option(&opts_path, "_console", console_flag);
    let _ = write_option(&opts_path, "console_profile", &preset.console_profile);

    for (k, v) in &preset.options {
        if !is_non_preset_option_key(k) {
            let _ = write_option(&opts_path, k, v);
            if matches!(
                k.as_str(),
                "display_mode"
                    | "hide_pipeline_banner"
                    | "menu_opacity"
                    | "menu_scale"
                    | "panel_opacity"
                    | "panel_scale"
                    | "panel_offset_x"
                    | "panel_offset_y"
                    | "rt_experimental"
                    | "rt_ultra"
            ) {
                let _ = write_option(&style_path, k, v);
            } else if k == "perf_overlay" {
                let mapped = if v == "small" { "mini" } else { v.as_str() };
                let _ = write_option(&style_path, "perf_overlay", mapped);
            }
        }
    }
    for (k, v) in &preset.settings {
        let _ = write_option(&game_settings_path, k, v);
    }
    // Ensure upscaler / upscaler_mode / rr_mode stay synced if present in options but missing in settings.
    if !preset.settings.contains_key("upscaler") {
        let up = preset.options.get("upscaler").map(String::as_str).unwrap_or("default");
        let rr = preset.options.get("ray_reconstruction").map(String::as_str).unwrap_or("off");
        let combined = if up == "dlss" && rr == "on" { "dlss-rr" } else { up };
        let _ = write_option(&game_settings_path, "upscaler", combined);
    }
    if !preset.settings.contains_key("upscaler_mode")
        && let Some(um) = preset.options.get("upscaler_mode")
    {
        let _ = write_option(&game_settings_path, "upscaler_mode", um);
        let _ = write_option(&game_settings_path, "rr_mode", um);
    }

    let _ = write_option(&opts_path, "launcher_preset", &format!("user:{}", preset.id));
}

fn rename_user_preset(root: &Path, id: &str, new_name: &str) {
    let clean = new_name.trim();
    if clean.is_empty() {
        return;
    }
    let path = user_presets_dir(root).join(format!("{id}.json"));
    let Ok(raw) = fs::read_to_string(&path) else {
        return;
    };
    let Ok(mut preset) = serde_json::from_str::<UserPresetFile>(&raw) else {
        return;
    };
    preset.name = clean.to_string();
    if let Ok(json) = serde_json::to_string_pretty(&preset) {
        let _ = fs::write(&path, json);
    }
}

fn delete_user_preset(root: &Path, id: &str) {
    let path = user_presets_dir(root).join(format!("{id}.json"));
    let _ = fs::remove_file(&path);
    let opts_path = root.join("options.ini");
    let opts = read_options(&opts_path);
    if opts.get("launcher_preset").is_some_and(|v| v == &format!("user:{id}")) {
        let _ = write_option(&opts_path, "launcher_preset", "custom");
    }
}

fn apply_console_profile(root: &Path, console: &str) {
    let target = match console.trim() {
        "series-s" | "Series S" | "s" => "series-s",
        "ps5-pro" | "PS5 Pro" => "ps5-pro",
        _ => "series-x",
    };
    let opts_path = root.join("options.ini");
    let current_opts = read_options(&opts_path);
    let was_pro = current_opts
        .get("console_profile")
        .is_some_and(|v| v == "ps5-pro")
        || current_opts
            .get("launcher_preset")
            .is_some_and(|v| v == "PS5 Pro");
    let data_dir = resolve_data_dir(root, &current_opts);
    let game_settings_path = find_profile_dir(&data_dir)
        .unwrap_or_else(|| data_dir.clone())
        .join("settings.ini");

    let console_flag = if target == "series-s" { "s" } else { "x" };
    let _ = write_option(&opts_path, "_console", console_flag);
    let _ = write_option(&opts_path, "console_profile", target);

    if target == "ps5-pro" {
        for (k, v) in PS5_PRO_DETAIL {
            let _ = write_option(&game_settings_path, k, v);
        }
    } else if was_pro {
        for (k, _) in PS5_PRO_DETAIL {
            let _ = write_option(&game_settings_path, k, "default");
            let _ = write_option(&opts_path, k, "default");
        }
    }
}

fn apply_preset(root: &Path, profile: &str) {
    let opts_path = root.join("options.ini");
    let current_opts = read_options(&opts_path);
    let data_dir = resolve_data_dir(root, &current_opts);
    let game_settings_path = find_profile_dir(&data_dir)
        .unwrap_or_else(|| data_dir.clone())
        .join("settings.ini");
    let (gpu_name, vram_gb, _) = detect_gpu();
    let (is_nvidia, is_rtx, is_rtx_40_plus) = nvidia_caps(&gpu_name);

    if profile == "custom" {
        let _ = write_option(&opts_path, "launcher_preset", "custom");
        return;
    }

    let preset_spec = match profile {
        "max-fps" => Some(("performance", "1 level down", "0.75", "40%", "40%", "low", "low", "stripped", "off", "off", "off", "cas", "on")),
        "performance" => Some(("balanced", "full", "0.85", "50%", "50%", "medium", "medium", "pairs", "on", "on", "on", "rcas", "on")),
        "balanced" => Some(("quality", "full", "1.00", "75%", "75%", "high", "high", "pairs", "on", "on", "on", "rcas", "on")),
        "quality" => Some(("quality", "full", "1.00", "100%", "100%", "ultra", "ultra", "all", "on", "on", "on", "rcas", "boost")),
        _ => None,
    };

    if let Some((up_mode, tex_detail, view_dist, crowd, traffic, imposter, refl, tiled_sh, hair_sh, aniso, mblur, sharp, reflex_nv)) = preset_spec {
        for &k in GAME_SETTINGS_KEYS {
            if !matches!(
                k,
                "first_person" | "language" | "rt_ultra"
                    | "upscaler" | "upscaler_mode" | "upscaler_sharpener"
                    | "texture_bias" | "texture_detail" | "lod_scale"
                    | "imposter_quality" | "reflection_quality"
                    | "motion_blur" | "crowd_density" | "traffic_density"
                    | "frame_generator" | "frame_generation" | "reflex"
            ) {
                let _ = write_option(&game_settings_path, k, "default");
                let _ = write_option(&opts_path, k, "default");
            }
        }
        let up = if is_rtx { "dlss" } else { "fsr" };
        let fg_gen = if is_rtx_40_plus {
            "dlss"
        } else if is_rtx {
            "default"
        } else {
            "fsr"
        };
        let rr_on = is_rtx
            && current_opts
                .get("ray_reconstruction")
                .is_some_and(|v| v == "on");
        let up_game = if up == "dlss" && rr_on { "dlss-rr" } else { up };
        let reflex_val = if is_nvidia { reflex_nv } else { "default" };
        for (k, v) in [
            ("upscaler", up),
            ("upscaler_mode", up_mode),
            ("upscaler_sharpener", sharp),
            ("texture_bias", "auto"),
            ("texture_detail", tex_detail),
            ("view_distance", view_dist),
            ("imposter_quality", imposter),
            ("reflection_quality", refl),
            ("tiled_shadows", tiled_sh),
            ("hair_tile_shadows", hair_sh),
            ("aniso_16", aniso),
            ("motion_blur", mblur),
            ("crowd_density", crowd),
            ("traffic_density", traffic),
            ("frame_generator", fg_gen),
            ("frame_generation", "2x"),
            ("reflex", reflex_val),
        ] {
            let _ = write_option(&opts_path, k, v);
        }
        for (k, v) in [
            ("upscaler", up_game),
            ("upscaler_mode", up_mode),
            ("rr_mode", up_mode),
            ("upscaler_sharpener", sharp),
            ("texture_bias", "auto"),
            ("texture_detail", tex_detail),
            ("lod_scale", view_dist),
            ("imposter_quality", imposter),
            ("reflection_quality", refl),
            ("motion_blur", mblur),
            ("crowd_density", crowd),
            ("traffic_density", traffic),
            ("frame_generator", fg_gen),
            ("frame_generation", "2x"),
            ("reflex", reflex_val),
        ] {
            let _ = write_option(&game_settings_path, k, v);
        }
        if is_nvidia && !is_rtx {
            for (k, v) in [
                ("ray_reconstruction", "off"),
                ("neural_rendering", "off"),
                ("rt_experimental", "off"),
                ("rt_ultra", "off"),
            ] {
                let _ = write_option(&opts_path, k, v);
            }
        }
        if !current_opts.contains_key("console_profile") {
            let cp = if vram_gb > 0.0 && vram_gb < 11.0 {
                "series-s"
            } else {
                "series-x"
            };
            let _ = write_option(&opts_path, "console_profile", cp);
            let _ = write_option(&opts_path, "_console", if cp == "series-s" { "s" } else { "x" });
        }
        let _ = write_option(&opts_path, "launcher_preset", profile);
        return;
    }

    let canonical = normalize_launch_profile(Some(profile)).unwrap_or(profile);
    let preset_file = root
        .join("bin")
        .join("presets")
        .join("launcher")
        .join(format!("{canonical}.ini"));

    if let Ok(raw) = fs::read_to_string(&preset_file) {
        let mirror_to_options = [
            "resolution",
            "display_mode",
            "frame_rate",
            "upscaler",
            "upscaler_mode",
            "rr_mode",
            "rr_preset",
            "upscaler_sharpener",
            "upscaler_sharpening",
            "texture_bias",
            "dlss_preset",
            "frame_generation",
            "frame_generator",
            "mfg_unlocker",
            "xess_fg",
            "reflex",
            "frame_pacing",
            "tiled_shadows",
            "hair_tile_shadows",
            "texture_detail",
            "aniso_16",
            "imposter_quality",
            "reflection_quality",
            "crowd_density",
            "traffic_density",
            "motion_blur",
            "depth_of_field",
            "vignette",
            "aim_vignette",
            "first_person",
            "hud_placement",
            "hud_scale",
            "gamma",
            "exposure",
            "hdr",
            "hdr_paper_white",
            "hdr_game_nits",
            "hdr_peak_nits",
        ];
        for line in raw.lines() {
            let trimmed = line.split(';').next().unwrap_or("").trim();
            let Some((k, v)) = trimmed.split_once('=') else {
                continue;
            };
            let k = k.trim();
            let v = v.trim();
            if k == "launcher.*" || k == "game.*" || k.starts_with("bindings.") {
                continue;
            }
            if k == "launcher._console" {
                let _ = write_option(&opts_path, "_console", v);
            } else if let Some(lk) = k.strip_prefix("launcher.") {
                let _ = write_option(&opts_path, lk, v);
            } else {
                let _ = write_option(&game_settings_path, k, v);
                if k == "upscaler" {
                    if v.eq_ignore_ascii_case("dlss-rr") {
                        let _ = write_option(&opts_path, "upscaler", "dlss");
                        let _ = write_option(&opts_path, "ray_reconstruction", "on");
                    } else {
                        let _ = write_option(&opts_path, "upscaler", v);
                        let _ = write_option(&opts_path, "ray_reconstruction", "off");
                    }
                } else if k == "lod_scale" {
                    let vd = if v == "default" { "1.00" } else { v };
                    let _ = write_option(&opts_path, "view_distance", vd);
                } else if mirror_to_options.contains(&k) {
                    let val = if k == "frame_rate" && v == "unlimited" {
                        "menu"
                    } else {
                        v
                    };
                    let _ = write_option(&opts_path, k, val);
                }
            }
        }
    }
    if !is_rtx {
        let _ = write_option(&opts_path, "upscaler", "fsr");
        let _ = write_option(&opts_path, "frame_generator", "fsr");
        let _ = write_option(&opts_path, "ray_reconstruction", "off");
        let _ = write_option(&opts_path, "neural_rendering", "off");
        if !is_nvidia {
            let _ = write_option(&opts_path, "nvapi_cvv", "off");
        }
        let _ = write_option(&opts_path, "rt_experimental", "off");
        let _ = write_option(&opts_path, "rt_ultra", "off");
        let _ = write_option(&game_settings_path, "upscaler", "fsr");
        let _ = write_option(&game_settings_path, "frame_generator", "fsr");
    } else if !is_rtx_40_plus {
        let _ = write_option(&opts_path, "frame_generator", "default");
        let _ = write_option(&game_settings_path, "frame_generator", "default");
    }
    let _ = write_option(&opts_path, "launcher_preset", canonical);
}

#[cfg(windows)]
fn ensure_single_instance() -> bool {
    use core::ffi::c_void;
    const ERROR_ALREADY_EXISTS: u32 = 183;
    const SW_RESTORE: i32 = 9;
    #[link(name = "kernel32")]
    unsafe extern "system" {
        fn CreateMutexW(attrs: *const c_void, initial_owner: i32, name: *const u16) -> *mut c_void;
        fn GetLastError() -> u32;
    }
    #[link(name = "user32")]
    unsafe extern "system" {
        fn FindWindowW(class_name: *const u16, window_name: *const u16) -> *mut c_void;
        fn ShowWindow(hwnd: *mut c_void, cmd_show: i32) -> i32;
        fn SetForegroundWindow(hwnd: *mut c_void) -> i32;
    }
    let name: Vec<u16> = "Local\\TachyonLauncherSingleInstance\0".encode_utf16().collect();
    unsafe {
        let handle = CreateMutexW(std::ptr::null(), 1, name.as_ptr());
        if !handle.is_null() && GetLastError() == ERROR_ALREADY_EXISTS {
            let title: Vec<u16> = "Tachyon Launcher\0".encode_utf16().collect();
            let hwnd = FindWindowW(std::ptr::null(), title.as_ptr());
            if !hwnd.is_null() {
                ShowWindow(hwnd, SW_RESTORE);
                SetForegroundWindow(hwnd);
            }
            return false;
        }
        std::mem::forget(handle);
    }
    true
}

fn main() -> anyhow::Result<()> {
    #[cfg(windows)]
    if !ensure_single_instance() {
        return Ok(());
    }
    let root = find_root_dir();
    let event_loop = EventLoopBuilder::<UserEvent>::with_user_event().build();
    let proxy = event_loop.create_proxy();

    let window_icon = tao::window::Icon::from_rgba(
        include_bytes!("../assets/tachyon-icon-64.rgba").to_vec(),
        64,
        64,
    )
    .ok();

    let window = WindowBuilder::new()
        .with_title("Tachyon Launcher")
        .with_window_icon(window_icon)
        .with_decorations(false)
        .with_inner_size(tao::dpi::LogicalSize::new(1120.0, 680.0))
        .with_min_inner_size(tao::dpi::LogicalSize::new(960.0, 600.0))
        .build(&event_loop)?;

    #[cfg(windows)]
    style_window(&window);

    let launching = Arc::new(Mutex::new(false));
    let active_pid: Arc<Mutex<Option<u32>>> = Arc::new(Mutex::new(None));
    let stop_requested = Arc::new(std::sync::atomic::AtomicBool::new(false));
    let root_ipc = root.clone();
    let proxy_ipc = proxy.clone();
    let launching_ipc = launching.clone();
    let pid_ipc = active_pid.clone();
    let stop_ipc = stop_requested.clone();

    let init_opts = read_options(&root.join("options.ini"));
    let init_opts_json = serde_json::to_string(&init_opts).unwrap_or_else(|_| "{}".to_owned());

    let webview_dir = root.join("cache").join("webview2");
    let _ = fs::create_dir_all(&webview_dir);
    let mut web_context = WebContext::new(Some(webview_dir));
    let webview = WebViewBuilder::with_web_context(&mut web_context)
        .with_initialization_script(&format!("window.__INIT_OPTIONS = {init_opts_json};"))
        .with_custom_protocol("app".into(), |_id, request| {
            let path = request.uri().path();
            let (mime, body): (&str, Vec<u8>) = if path == "/tachyon.png" {
                ("image/png", LOGO_PNG.to_vec())
            } else if path == "/app.js" {
                ("application/javascript; charset=utf-8", APP_JS.as_bytes().to_vec())
            } else {
                ("text/html; charset=utf-8", INDEX_HTML.as_bytes().to_vec())
            };
            wry::http::Response::builder()
                .header(wry::http::header::CONTENT_TYPE, mime)
                .body(std::borrow::Cow::Owned(body))
                .unwrap()
        })
        .with_url("http://app.localhost/")
        .with_background_color((7, 10, 18, 255))
        .with_ipc_handler(move |req| {
            let Ok(cmd) = serde_json::from_str::<IpcCmd>(req.body()) else {
                return;
            };
            match cmd {
                IpcCmd::Init => {
                    let root_init = root_ipc.clone();
                    let proxy_init = proxy_ipc.clone();
                    thread::spawn(move || {
                        let payload = build_init_payload(&root_init);
                        if let Ok(json) = serde_json::to_string(&payload) {
                            send_js(&proxy_init, format!("window.__onInit({json})"));
                        }
                        spawn_update_check(&root_init, &proxy_init);
                    });
                }
                IpcCmd::Drag => {
                    let _ = proxy_ipc.send_event(UserEvent::Drag);
                }
                IpcCmd::Resize { dir } => {
                    let rdir = match dir.as_str() {
                        "n" => Some(ResizeDirection::North),
                        "s" => Some(ResizeDirection::South),
                        "w" => Some(ResizeDirection::West),
                        "e" => Some(ResizeDirection::East),
                        "nw" => Some(ResizeDirection::NorthWest),
                        "ne" => Some(ResizeDirection::NorthEast),
                        "sw" => Some(ResizeDirection::SouthWest),
                        "se" => Some(ResizeDirection::SouthEast),
                        _ => None,
                    };
                    if let Some(d) = rdir {
                        let _ = proxy_ipc.send_event(UserEvent::Resize(d));
                    }
                }
                IpcCmd::Minimize => {
                    let _ = proxy_ipc.send_event(UserEvent::Minimize);
                }
                IpcCmd::Close => {
                    let _ = proxy_ipc.send_event(UserEvent::Close);
                }
                IpcCmd::SetOption { key, value } => {
                    let opts_path = root_ipc.join("options.ini");
                    if let Some(ctrl_key) = key.strip_prefix("ctrl_") {
                        let cur = read_options(&opts_path);
                        let controls_path = cur
                            .get("bindings_path")
                            .filter(|s| !s.is_empty())
                            .map(PathBuf::from)
                            .filter(|p| p.is_file())
                            .unwrap_or_else(|| root_ipc.join("controls.ini"));
                        let _ = write_option(&controls_path, ctrl_key, &value);
                    } else if key == "ultimate_edition" || key == "vice_city_pack" {
                        let _ = write_option(&opts_path, &key, &value);
                        let cur = read_options(&opts_path);
                        let mut ids: Vec<&str> = Vec::new();
                        if cur.get("ultimate_edition").is_some_and(|v| v == "on") {
                            ids.push("9PN4LLBR8RCH");
                        }
                        if cur.get("vice_city_pack").is_some_and(|v| v == "on") {
                            ids.push("9PLVSSH8849X");
                        }
                        let owned_val = if ids.is_empty() { "none".to_string() } else { ids.join(",") };
                        let _ = write_option(&opts_path, "owned_addons", &owned_val);
                    } else {
                        let _ = write_option(&opts_path, &key, &value);
                        let cur = read_options(&opts_path);
                        let data_dir = resolve_data_dir(&root_ipc, &cur);
                        if let Some(pdir) = find_profile_dir(&data_dir) {
                            if GAME_SETTINGS_KEYS.contains(&key.as_str()) {
                                let _ = write_option(&pdir.join("settings.ini"), &key, &value);
                                if key == "upscaler_mode" {
                                    let _ = write_option(&pdir.join("settings.ini"), "rr_mode", &value);
                                }
                            } else if key == "upscaler" || key == "ray_reconstruction" {
                                let up = cur.get("upscaler").map(String::as_str).unwrap_or("default");
                                let rr = cur.get("ray_reconstruction").map(String::as_str).unwrap_or("off");
                                let combined = if up == "dlss" && rr == "on" { "dlss-rr" } else { up };
                                let _ = write_option(&pdir.join("settings.ini"), "upscaler", combined);
                            } else if matches!(
                                key.as_str(),
                                "display_mode"
                                    | "hide_pipeline_banner"
                                    | "menu_opacity"
                                    | "menu_scale"
                                    | "panel_opacity"
                                    | "panel_scale"
                                    | "panel_offset_x"
                                    | "panel_offset_y"
                                    | "rt_experimental"
                                    | "rt_ultra"
                            ) {
                                let _ = write_option(&pdir.join("menu_style.ini"), &key, &value);
                            } else if key == "perf_overlay" {
                                let mapped = if value == "small" { "mini" } else { value.as_str() };
                                let _ = write_option(&pdir.join("menu_style.ini"), "perf_overlay", mapped);
                            }
                        }
                    }
                    send_js(
                        &proxy_ipc,
                        format!(
                            "window.__onSaved({})",
                            serde_json::to_string(&key).unwrap_or_default()
                        ),
                    );
                }
                IpcCmd::ApplyPreset { profile } => {
                    let root_ap = root_ipc.clone();
                    let proxy_ap = proxy_ipc.clone();
                    thread::spawn(move || {
                        apply_preset(&root_ap, &profile);
                        let payload = build_init_payload(&root_ap);
                        if let Ok(json) = serde_json::to_string(&payload) {
                            send_js(&proxy_ap, format!("window.__onInit({json})"));
                        }
                    });
                }
                IpcCmd::ApplyConsoleProfile { console } => {
                    let root_cp = root_ipc.clone();
                    let proxy_cp = proxy_ipc.clone();
                    thread::spawn(move || {
                        apply_console_profile(&root_cp, &console);
                        let payload = build_init_payload(&root_cp);
                        if let Ok(json) = serde_json::to_string(&payload) {
                            send_js(&proxy_cp, format!("window.__onInit({json})"));
                        }
                    });
                }
                IpcCmd::SaveUserPreset { name, overwrite_id } => {
                    let root_up = root_ipc.clone();
                    let proxy_up = proxy_ipc.clone();
                    thread::spawn(move || {
                        let ok = save_user_preset(&root_up, &name, overwrite_id.as_deref()).is_some();
                        let payload = build_init_payload(&root_up);
                        if let Ok(json) = serde_json::to_string(&payload) {
                            send_js(&proxy_up, format!("window.__onInit({json})"));
                        }
                        if ok {
                            send_js(&proxy_up, "window.__onPresetSaved && window.__onPresetSaved()".to_string());
                        }
                    });
                }
                IpcCmd::ApplyUserPreset { id } => {
                    let root_up = root_ipc.clone();
                    let proxy_up = proxy_ipc.clone();
                    thread::spawn(move || {
                        apply_user_preset(&root_up, &id);
                        let payload = build_init_payload(&root_up);
                        if let Ok(json) = serde_json::to_string(&payload) {
                            send_js(&proxy_up, format!("window.__onInit({json})"));
                        }
                    });
                }
                IpcCmd::RenameUserPreset { id, new_name } => {
                    let root_up = root_ipc.clone();
                    let proxy_up = proxy_ipc.clone();
                    thread::spawn(move || {
                        rename_user_preset(&root_up, &id, &new_name);
                        let payload = build_init_payload(&root_up);
                        if let Ok(json) = serde_json::to_string(&payload) {
                            send_js(&proxy_up, format!("window.__onInit({json})"));
                        }
                    });
                }
                IpcCmd::DeleteUserPreset { id } => {
                    let root_up = root_ipc.clone();
                    let proxy_up = proxy_ipc.clone();
                    thread::spawn(move || {
                        delete_user_preset(&root_up, &id);
                        let payload = build_init_payload(&root_up);
                        if let Ok(json) = serde_json::to_string(&payload) {
                            send_js(&proxy_up, format!("window.__onInit({json})"));
                        }
                    });
                }
                IpcCmd::PickGameDir => {
                    let root_pick = root_ipc.clone();
                    let proxy_pick = proxy_ipc.clone();
                    thread::spawn(move || {
                        if let Some(folder) = rfd::FileDialog::new()
                            .set_title("Выберите папку с игрой (game_scarlett_master.exe)")
                            .pick_folder()
                        {
                            let _ = fs::write(
                                root_pick.join("game-dir.txt"),
                                folder.display().to_string(),
                            );
                            let (dir, ok) = read_game_dir(&root_pick);
                            if let Ok(json) = serde_json::to_string(&serde_json::json!({
                                "game_dir": dir,
                                "game_exe_ok": ok
                            })) {
                                send_js(&proxy_pick, format!("window.__onGameDir({json})"));
                            }
                        }
                    });
                }
                IpcCmd::PickLocation { kind } => {
                    let root_pick = root_ipc.clone();
                    let proxy_pick = proxy_ipc.clone();
                    thread::spawn(move || {
                        let picked = match kind.as_str() {
                            "larp" => rfd::FileDialog::new()
                                .set_title("Выберите ядро Tachyon (tachyon.exe)")
                                .add_filter("Executable", &["exe"])
                                .pick_file(),
                            "data" => rfd::FileDialog::new()
                                .set_title("Выберите папку сохранений и данных")
                                .pick_folder(),
                            "cache" => rfd::FileDialog::new()
                                .set_title("Выберите папку кэша шейдеров")
                                .pick_folder(),
                            "bindings" => rfd::FileDialog::new()
                                .set_title("Выберите файл bindings.ini")
                                .add_filter("INI", &["ini"])
                                .pick_file(),
                            _ => None,
                        };
                        if let Some(path) = picked {
                            let key = match kind.as_str() {
                                "larp" => "larp_exe_path",
                                "data" => "data_dir",
                                "cache" => "cache_dir",
                                "bindings" => "bindings_path",
                                _ => return,
                            };
                            let _ = write_option(
                                &root_pick.join("options.ini"),
                                key,
                                &path.display().to_string(),
                            );
                            let payload = build_init_payload(&root_pick);
                            if let Ok(json) = serde_json::to_string(&payload) {
                                send_js(&proxy_pick, format!("window.__onInit({json})"));
                            }
                        }
                    });
                }
                IpcCmd::OpenPath { target } => {
                    let opts = read_options(&root_ipc.join("options.ini"));
                    let path = match target.as_str() {
                        "options" => root_ipc.join("options.ini"),
                        "env" => root_ipc.join("env.ini"),
                        "bindings" => root_ipc.join("bindings.ini"),
                        "log" => root_ipc.join("logs").join("play.log"),
                        "logs" => root_ipc.join("logs"),
                        "data" => resolve_data_dir(&root_ipc, &opts),
                        "cache" => resolve_cache_dir(&root_ipc, &opts),
                        "mods" => root_ipc.join("mods"),
                        "game" => PathBuf::from(read_game_dir(&root_ipc).0),
                        "root" => root_ipc.clone(),
                        _ => root_ipc.clone(),
                    };
                    let _ = fs::create_dir_all(if path.extension().is_some() {
                        path.parent().unwrap_or(&root_ipc)
                    } else {
                        &path
                    });
                    #[cfg(windows)]
                    {
                        let _ = Command::new("cmd")
                            .args(["/C", "start", "", &path.display().to_string()])
                            .creation_flags(0x0800_0000)
                            .spawn();
                    }
                }
                IpcCmd::RefreshLogs => {
                    let logs = read_log_tail(&root_ipc);
                    if let Ok(json) = serde_json::to_string(&logs) {
                        send_js(&proxy_ipc, format!("window.__onLogs({json})"));
                    }
                }
                IpcCmd::BackupSaves => {
                    let secs = std::time::SystemTime::now()
                        .duration_since(std::time::UNIX_EPOCH)
                        .map_or(0, |d| d.as_secs());
                    let dst = root_ipc.join("saves-backup").join(format!("backup-{secs}"));
                    let src = root_ipc.join("data");
                    if src.is_dir() {
                        let _ = copy_dir_recursive(&src, &dst);
                    }
                    let saves = list_saves(&root_ipc);
                    if let Ok(json) = serde_json::to_string(&saves) {
                        send_js(&proxy_ipc, format!("window.__onSaves({json})"));
                    }
                }
                IpcCmd::RestoreBackup { name } => {
                    let src = root_ipc.join("saves-backup").join(&name);
                    let dst = root_ipc.join("data");
                    if src.is_dir() {
                        let _ = copy_dir_recursive(&src, &dst);
                    }
                    let saves = list_saves(&root_ipc);
                    if let Ok(json) = serde_json::to_string(&saves) {
                        send_js(&proxy_ipc, format!("window.__onSaves({json})"));
                    }
                }
                IpcCmd::DeleteBackup { name } => {
                    let target = root_ipc.join("saves-backup").join(&name);
                    if target.is_dir() {
                        let _ = fs::remove_dir_all(&target);
                    }
                    let saves = list_saves(&root_ipc);
                    if let Ok(json) = serde_json::to_string(&saves) {
                        send_js(&proxy_ipc, format!("window.__onSaves({json})"));
                    }
                }
                IpcCmd::CreateShortcut => {
                    #[cfg(windows)]
                    {
                        let tachyon_exe = root_ipc.join("TachyonLauncher.exe");
                        let exe = if tachyon_exe.is_file() {
                            tachyon_exe
                        } else {
                            root_ipc.join("larp-launcher.exe")
                        }
                        .display()
                        .to_string();
                        let wd = root_ipc.display().to_string();
                        let ps = format!(
                            "$s=(New-Object -COM WScript.Shell).CreateShortcut([Environment]::GetFolderPath('Desktop')+'\\Tachyon Launcher.lnk');$s.TargetPath='{}';$s.WorkingDirectory='{}';$s.Save()",
                            exe.replace('\'', "''"),
                            wd.replace('\'', "''")
                        );
                        let _ = Command::new("powershell.exe")
                            .args(["-NoProfile", "-Command", &ps])
                            .creation_flags(0x0800_0000)
                            .spawn();
                    }
                    send_js(&proxy_ipc, "window.__onSaved('Ярлык на рабочем столе')".to_string());
                }
                IpcCmd::ImportSaves => {
                    let root_imp = root_ipc.clone();
                    let proxy_imp = proxy_ipc.clone();
                    thread::spawn(move || {
                        if let Some(folder) = rfd::FileDialog::new()
                            .set_title("Выберите папку с сохранениями (data)")
                            .pick_folder()
                        {
                            let dst = root_imp.join("data");
                            let _ = copy_dir_recursive(&folder, &dst);
                            let saves = list_saves(&root_imp);
                            if let Ok(json) = serde_json::to_string(&saves) {
                                send_js(&proxy_imp, format!("window.__onSaves({json})"));
                            }
                        }
                    });
                }
                IpcCmd::AddMod => {
                    let root_mod = root_ipc.clone();
                    let proxy_mod = proxy_ipc.clone();
                    thread::spawn(move || {
                        if let Some(files) = rfd::FileDialog::new()
                            .set_title("Выберите файл мода")
                            .pick_files()
                        {
                            let mods_dir = root_mod.join("mods");
                            let _ = fs::create_dir_all(&mods_dir);
                            for src in files {
                                if let Some(name) = src.file_name() {
                                    let _ = fs::copy(&src, mods_dir.join(name));
                                }
                            }
                            let mods = list_mods(&root_mod);
                            if let Ok(json) = serde_json::to_string(&mods) {
                                send_js(&proxy_mod, format!("window.__onMods({json})"));
                            }
                        }
                    });
                }
                IpcCmd::ToggleMod { name } => {
                    let mods_dir = root_ipc.join("mods");
                    let target_dir = if mods_dir.join(&name).exists() {
                        mods_dir
                    } else if let Some(extra) = extra_mods_dir(&root_ipc).filter(|d| d.join(&name).exists()) {
                        extra
                    } else {
                        mods_dir
                    };
                    let cur = target_dir.join(&name);
                    let next_name = if let Some(base) = name.strip_suffix(".disabled") {
                        base.to_string()
                    } else {
                        format!("{name}.disabled")
                    };
                    let _ = fs::rename(&cur, target_dir.join(next_name));
                    let mods = list_mods(&root_ipc);
                    if let Ok(json) = serde_json::to_string(&mods) {
                        send_js(&proxy_ipc, format!("window.__onMods({json})"));
                    }
                }
                IpcCmd::RefreshMods => {
                    let mods = list_mods(&root_ipc);
                    if let Ok(json) = serde_json::to_string(&mods) {
                        send_js(&proxy_ipc, format!("window.__onMods({json})"));
                    }
                }
                IpcCmd::PickExtraModsDir { clear } => {
                    if clear {
                        let _ = write_option(&root_ipc.join("options.ini"), "extra_mods_dir", "");
                        send_js(&proxy_ipc, "window.__onExtraModsDir('')".to_string());
                        let mods = list_mods(&root_ipc);
                        if let Ok(json) = serde_json::to_string(&mods) {
                            send_js(&proxy_ipc, format!("window.__onMods({json})"));
                        }
                    } else {
                        let root_em = root_ipc.clone();
                        let proxy_em = proxy_ipc.clone();
                        thread::spawn(move || {
                            if let Some(folder) = rfd::FileDialog::new()
                                .set_title("Выберите дополнительную папку модов")
                                .pick_folder()
                            {
                                let val = folder.display().to_string();
                                let _ = write_option(&root_em.join("options.ini"), "extra_mods_dir", &val);
                                if let Ok(json) = serde_json::to_string(&val) {
                                    send_js(&proxy_em, format!("window.__onExtraModsDir({json})"));
                                }
                                let mods = list_mods(&root_em);
                                if let Ok(json) = serde_json::to_string(&mods) {
                                    send_js(&proxy_em, format!("window.__onMods({json})"));
                                }
                            }
                        });
                    }
                }
                IpcCmd::RefreshRuntimes => {
                    let root_rt = root_ipc.clone();
                    let proxy_rt = proxy_ipc.clone();
                    thread::spawn(move || {
                        let list = runtimes::check_all(&root_rt);
                        if let Ok(json) = serde_json::to_string(&list) {
                            send_js(&proxy_rt, format!("window.__onRuntimes({json})"));
                        }
                    });
                }
                IpcCmd::PickRuntimeDir => {
                    if let Some(folder) = rfd::FileDialog::new().pick_folder() {
                        let picked = folder.display().to_string();
                        let opts_path = root_ipc.join("options.ini");
                        let mut opts = read_options(&opts_path);
                        let mut dirs: Vec<String> = opts
                            .get("runtime_dirs")
                            .map(|s| s.split(';').map(|x| x.trim().to_string()).filter(|x| !x.is_empty()).collect())
                            .unwrap_or_default();
                        if !dirs.iter().any(|d| d.eq_ignore_ascii_case(&picked)) {
                            dirs.push(picked);
                        }
                        let joined = dirs.join(";");
                        let _ = write_option(&opts_path, "runtime_dirs", &joined);
                        if let Ok(js_dirs) = serde_json::to_string(&joined) {
                            send_js(&proxy_ipc, format!("window.__onRuntimeDirs({js_dirs})"));
                        }
                        let root_rt = root_ipc.clone();
                        let proxy_rt = proxy_ipc.clone();
                        thread::spawn(move || {
                            let list = runtimes::check_all(&root_rt);
                            if let Ok(json) = serde_json::to_string(&list) {
                                send_js(&proxy_rt, format!("window.__onRuntimes({json})"));
                            }
                        });
                    }
                }
                IpcCmd::RemoveRuntimeDir { path } => {
                    let opts_path = root_ipc.join("options.ini");
                    let mut opts = read_options(&opts_path);
                    let dirs: Vec<String> = opts
                        .get("runtime_dirs")
                        .map(|s| {
                            s.split(';')
                                .map(|x| x.trim().to_string())
                                .filter(|x| !x.is_empty() && !x.eq_ignore_ascii_case(&path))
                                .collect()
                        })
                        .unwrap_or_default();
                    let joined = dirs.join(";");
                    let _ = write_option(&opts_path, "runtime_dirs", &joined);
                    if let Ok(js_dirs) = serde_json::to_string(&joined) {
                        send_js(&proxy_ipc, format!("window.__onRuntimeDirs({js_dirs})"));
                    }
                }
                IpcCmd::InstallRuntime { id } => {
                    let root_rt = root_ipc.clone();
                    let proxy_rt = proxy_ipc.clone();
                    thread::spawn(move || {
                        let mut last_pkg = String::new();
                        let emit = |pkg_id: &str, done: u64, total: u64, msg: &str| {
                            if id == "all" && !last_pkg.is_empty() && last_pkg != pkg_id {
                                let list = runtimes::check_all(&root_rt);
                                if let Ok(json) = serde_json::to_string(&list) {
                                    send_js(&proxy_rt, format!("window.__onRuntimesUpdate({json})"));
                                }
                            }
                            if last_pkg != pkg_id {
                                last_pkg = pkg_id.to_string();
                            }
                            if let (Ok(js_id), Ok(js_msg)) = (serde_json::to_string(pkg_id), serde_json::to_string(msg)) {
                                send_js(&proxy_rt, format!("window.__onRuntimeProgress({js_id}, {done}, {total}, {js_msg})"));
                            }
                        };
                        let res = if id == "all" {
                            let (gpu_name, _, _) = detect_gpu();
                            runtimes::install_missing(&root_rt, &gpu_name, emit)
                        } else {
                            runtimes::install_one(&root_rt, &id, emit)
                        };
                        if let Err(e) = res {
                            if let Ok(js) = serde_json::to_string(&format!("{e:#}")) {
                                send_js(&proxy_rt, format!("window.__onRuntimeError({js})"));
                            }
                        }
                        let list = runtimes::check_all(&root_rt);
                        if let Ok(json) = serde_json::to_string(&list) {
                            send_js(&proxy_rt, format!("window.__onRuntimes({json})"));
                        }
                    });
                }
                IpcCmd::ClearShaderCache => {
                    let cache_dir = resolve_cache_dir(&root_ipc, &read_options(&root_ipc.join("options.ini")));
                    let _ = fs::remove_dir_all(cache_dir.join("shaders"));
                    let _ = fs::remove_dir_all(cache_dir.join("dxcache"));
                    send_js(&proxy_ipc, "window.__onLaunchState('idle', 'Кэш шейдеров очищен')".to_string());
                }
                IpcCmd::CheckUpdates => {
                    spawn_update_check(&root_ipc, &proxy_ipc);
                }
                IpcCmd::GetChangelog => {
                    spawn_changelog_fetch(&root_ipc, &proxy_ipc);
                }
                IpcCmd::OpenReleaseUrl { url } => {
                    if url.starts_with("https://") {
                        #[cfg(windows)]
                        {
                            let _ = Command::new("cmd")
                                .args(["/C", "start", "", &url])
                                .creation_flags(0x0800_0000)
                                .spawn();
                        }
                    }
                }
                IpcCmd::InstallUpdate { url, asset_name } => {
                    spawn_install_update(&root_ipc, &proxy_ipc, url, asset_name);
                }
                IpcCmd::PrepareShaders { play_after } => {
                    let mut guard = launching_ipc.lock().unwrap();
                    if *guard {
                        return;
                    }
                    *guard = true;
                    drop(guard);

                    let root_sh = root_ipc.clone();
                    let proxy_sh = proxy_ipc.clone();
                    let launching_done = launching_ipc.clone();
                    let pid_sh = pid_ipc.clone();
                    let stop_sh = stop_ipc.clone();
                    stop_sh.store(false, std::sync::atomic::Ordering::SeqCst);
                    let preset = read_options(&root_sh.join("options.ini"))
                        .get("launcher_preset")
                        .cloned();

                    send_js(
                        &proxy_sh,
                        "window.__onLaunchState('running', 'Подготовка шейдеров...')".to_string(),
                    );

                    thread::spawn(move || {
                        let progress = std::env::temp_dir().join("tachyon-precompile-progress.txt");
                        let _ = fs::remove_file(&progress);
                        let opts = read_options(&root_sh.join("options.ini"));
                        let larp_exe = resolve_larp_exe(&root_sh, &opts);
                        let cache_dir = resolve_cache_dir(&root_sh, &opts);
                        let (game_dir, game_ok) = read_game_dir(&root_sh);
                        let ok = if !game_ok || game_dir.is_empty() {
                            if let Ok(js) = serde_json::to_string("Сначала укажите папку с игрой") {
                                send_js(&proxy_sh, format!("window.__onLaunchState('error', {js})"));
                            }
                            false
                        } else {
                            let _ = fs::create_dir_all(&cache_dir);
                            send_js(&proxy_sh, "window.__onLaunchState('running', 'Трансляция шейдеров...')".to_string());
                            let mut cmd = Command::new(&larp_exe);
                            cmd.current_dir(&root_sh)
                                .arg("translate")
                                .arg(&game_dir)
                                .env("LARP_CACHE_DIR", &cache_dir)
                                .env("LARP_PRECOMPILE_PROGRESS", &progress)
                                .stdin(Stdio::null())
                                .stdout(Stdio::null())
                                .stderr(Stdio::piped());
                            #[cfg(windows)]
                            cmd.creation_flags(0x0800_0000);
                            match cmd.spawn() {
                                Ok(mut child) => {
                                    *pid_sh.lock().unwrap() = Some(child.id());
                                    let res_tr = loop {
                                        if let Ok(raw) = fs::read_to_string(&progress) {
                                            let cols: Vec<&str> = raw.trim().split('\t').collect();
                                            let done: u64 = cols.get(1).and_then(|s| s.parse().ok()).unwrap_or(0);
                                            let total: u64 = cols.get(2).and_then(|s| s.parse().ok()).unwrap_or(0);
                                            let cached: u64 = cols.get(3).and_then(|s| s.parse().ok()).unwrap_or(0);
                                            let pipes: u64 = cols.get(4).and_then(|s| s.parse().ok()).unwrap_or(0);
                                            send_js(
                                                &proxy_sh,
                                                format!(
                                                    "window.__onPrepStats({{\"stage\":\"translate\",\"done\":{done},\"total\":{total},\"cached\":{cached},\"pipelines\":{pipes}}})"
                                                ),
                                            );
                                        }
                                        if let Ok(Some(st)) = child.try_wait() {
                                            if !st.success() {
                                                if stop_sh.load(std::sync::atomic::Ordering::SeqCst) {
                                                    send_js(&proxy_sh, "window.__onLaunchState('idle', 'Остановлено')".to_string());
                                                    break false;
                                                }
                                                let mut err_buf = String::new();
                                                if let Some(mut se) = child.stderr.take() {
                                                    use std::io::Read;
                                                    let _ = se.read_to_string(&mut err_buf);
                                                }
                                                let err_tail = err_buf
                                                    .lines()
                                                    .rfind(|l| l.contains("Error:") || l.contains("error"))
                                                    .map(|l| l.trim().to_string());
                                                let msg = err_tail.unwrap_or_else(|| {
                                                    let code = st.code().map(|c| c.to_string()).unwrap_or_else(|| "?".into());
                                                    format!("Translate завершился с кодом {code}")
                                                });
                                                if let Ok(js) = serde_json::to_string(&msg) {
                                                    send_js(&proxy_sh, format!("window.__onLaunchState('error', {js})"));
                                                }
                                                break false;
                                            }
                                            break true;
                                        }
                                        thread::sleep(Duration::from_millis(250));
                                    };
                                    *pid_sh.lock().unwrap() = None;
                                    res_tr
                                }
                                Err(e) => {
                                    if let Ok(js) = serde_json::to_string(&format!("Ошибка translate: {e}")) {
                                        send_js(&proxy_sh, format!("window.__onLaunchState('error', {js})"));
                                    }
                                    false
                                }
                            }
                        };

                        if ok && play_after {
                            let minimize_on_play = read_options(&root_sh.join("options.ini"))
                                .get("auto_minimize")
                                .is_some_and(|v| v == "on");
                            if minimize_on_play {
                                let _ = proxy_sh.send_event(UserEvent::Minimize);
                            }
                            send_js(&proxy_sh, "window.__onLaunchState('running', 'Запуск игры...')".to_string());
                            let mut pcmd = Command::new("powershell.exe");
                            pcmd.current_dir(&root_sh)
                                .args(["-NoProfile", "-ExecutionPolicy", "Bypass", "-File"])
                                .arg(root_sh.join("bin").join("launch.ps1"));
                            if let Some(p) = normalize_launch_profile(preset.as_deref()) {
                                pcmd.arg("-Profile").arg(p);
                            } else {
                                pcmd.arg("-NoAutoPreset");
                                if read_options(&root_sh.join("options.ini"))
                                    .get("_console")
                                    .is_some_and(|v| v == "s")
                                {
                                    pcmd.arg("-SeriesS");
                                }
                            }
                            apply_overlay_env(&root_sh, &mut pcmd);
                            #[cfg(windows)]
                            pcmd.creation_flags(0x0800_0000);
                            let _ = pcmd.status();
                        }

                        *launching_done.lock().unwrap() = false;
                        if ok {
                            let (sf, sb) = dir_stats(&cache_dir.join("shaders"));
                            let smb = sb as f64 / (1024.0 * 1024.0);
                            send_js(&proxy_sh, format!("window.__onShadersDone({{\"shader_files\":{sf},\"shader_mb\":{smb:.2}}})"));
                            send_js(&proxy_sh, "window.__onLaunchState('idle', 'Шейдеры готовы')".to_string());
                        }
                    });
                }
                IpcCmd::Stop => {
                    stop_ipc.store(true, std::sync::atomic::Ordering::SeqCst);
                    if let Some(pid) = *pid_ipc.lock().unwrap() {
                        #[cfg(windows)]
                        {
                            let _ = Command::new("taskkill")
                                .args(["/F", "/T", "/PID", &pid.to_string()])
                                .creation_flags(0x0800_0000)
                                .status();
                        }
                    }
                    #[cfg(windows)]
                    {
                        let _ = Command::new("taskkill")
                            .args(["/F", "/IM", "tachyon.exe"])
                            .creation_flags(0x0800_0000)
                            .status();
                    }
                    *pid_ipc.lock().unwrap() = None;
                    *launching_ipc.lock().unwrap() = false;
                    send_js(&proxy_ipc, "window.__onLaunchState('idle', 'Остановлено')".to_string());
                }
                IpcCmd::Play { profile } => {
                    let mut guard = launching_ipc.lock().unwrap();
                    if *guard {
                        return;
                    }
                    *guard = true;
                    drop(guard);

                    let root_play = root_ipc.clone();
                    let proxy_play = proxy_ipc.clone();
                    let launching_done = launching_ipc.clone();
                    let pid_play = pid_ipc.clone();
                    let minimize_on_play = read_options(&root_play.join("options.ini"))
                        .get("auto_minimize")
                        .is_some_and(|v| v == "on");
                    send_js(
                        &proxy_play,
                        "window.__onLaunchState('checking', 'Проверка файлов и шейдеров...')".to_string(),
                    );

                    thread::spawn(move || {
                        let opts_path = root_play.join("options.ini");
                        let pre_opts = read_options(&opts_path);
                        let data_dir_play = resolve_data_dir(&root_play, &pre_opts);
                        let pdir_play = find_profile_dir(&data_dir_play);
                        let pre_settings = pdir_play
                            .as_ref()
                            .map(|p| read_options_raw(&p.join("settings.ini")))
                            .unwrap_or_default();
                        let pre_style = pdir_play
                            .as_ref()
                            .map(|p| read_options_raw(&p.join("menu_style.ini")))
                            .unwrap_or_default();
                        if minimize_on_play {
                            let _ = proxy_play.send_event(UserEvent::Minimize);
                        }
                        let progress = std::env::temp_dir().join("tachyon-launch-progress.txt");
                        let _ = fs::remove_file(&progress);
                        let mut cmd = Command::new("powershell.exe");
                        cmd.current_dir(&root_play)
                            .arg("-NoProfile")
                            .arg("-ExecutionPolicy")
                            .arg("Bypass")
                            .arg("-File")
                            .arg(root_play.join("bin").join("launch.ps1"))
                            .arg("-ProgressFile")
                            .arg(&progress)
                            .stdin(Stdio::null())
                            .stdout(Stdio::null())
                            .stderr(Stdio::null());
                        if let Some(p) = normalize_launch_profile(profile.as_deref()) {
                            cmd.arg("-Profile").arg(p);
                        } else {
                            cmd.arg("-NoAutoPreset");
                            if pre_opts.get("_console").is_some_and(|v| v == "s") {
                                cmd.arg("-SeriesS");
                            }
                        }
                        apply_overlay_env(&root_play, &mut cmd);
                        #[cfg(windows)]
                        cmd.creation_flags(0x0800_0000);

                        match cmd.spawn() {
                            Ok(mut child) => {
                                *pid_play.lock().unwrap() = Some(child.id());
                                loop {
                                    if let Ok(raw) = fs::read_to_string(&progress) {
                                        let cols: Vec<&str> = raw.trim().split('\t').collect();
                                        let stage = cols.first().copied().unwrap_or("").trim();
                                        let done: u64 = cols.get(1).and_then(|s| s.parse().ok()).unwrap_or(0);
                                        let total: u64 = cols.get(2).and_then(|s| s.parse().ok()).unwrap_or(0);
                                        let cached: u64 = cols.get(3).and_then(|s| s.parse().ok()).unwrap_or(0);
                                        let pipes: u64 = cols.get(4).and_then(|s| s.parse().ok()).unwrap_or(0);
                                        let msg = match stage {
                                            "check" => "Подготовка среды запуска...",
                                            "game" => "Игра запущена",
                                            _ if !stage.is_empty() => "Подготовка шейдеров...",
                                            _ => "Запуск...",
                                        };
                                        if let (Ok(js_msg), Ok(js_stage)) = (serde_json::to_string(msg), serde_json::to_string(stage)) {
                                            send_js(
                                                &proxy_play,
                                                format!("window.__onLaunchState('running', {js_msg}); window.__onPrepStats({{\"stage\":{js_stage},\"done\":{done},\"total\":{total},\"cached\":{cached},\"pipelines\":{pipes}}});"),
                                            );
                                        }
                                    }
                                    if let Ok(Some(_)) = child.try_wait() {
                                        break;
                                    }
                                    thread::sleep(Duration::from_millis(250));
                                }
                            }
                            Err(e) => {
                                if let Ok(js_msg) = serde_json::to_string(&format!("Ошибка запуска: {e}")) {
                                    send_js(&proxy_play, format!("window.__onLaunchState('error', {js_msg})"));
                                }
                            }
                        }
                        *pid_play.lock().unwrap() = None;
                        *launching_done.lock().unwrap() = false;
                        if let Some(pdir) = find_profile_dir(&data_dir_play) {
                            let post_settings = read_options_raw(&pdir.join("settings.ini"));
                            for (k, v) in &post_settings {
                                if pre_settings.get(k) != Some(v) {
                                    if k == "upscaler" {
                                        if v.eq_ignore_ascii_case("dlss-rr") {
                                            let _ = write_option(&opts_path, "upscaler", "dlss");
                                            let _ = write_option(&opts_path, "ray_reconstruction", "on");
                                        } else {
                                            let _ = write_option(&opts_path, "upscaler", v);
                                            let _ = write_option(&opts_path, "ray_reconstruction", "off");
        let _ = write_option(&opts_path, "reflection_quality", "default");
        let _ = write_option(&opts_path, "imposter_quality", "default");
                                        }
                                    } else if matches!(
                                        k.as_str(),
                                        "texture_detail"
                                            | "crowd_density"
                                            | "traffic_density"
                                            | "upscaler_mode"
                                            | "upscaler_sharpening"
                                            | "frame_generator"
                                            | "frame_generation"
                                            | "first_person"
                                            | "reflex"
                                            | "frame_warp"
                                            | "aniso_16"
                                            | "depth_of_field"
                                            | "vignette"
                                            | "aim_vignette"
                                            | "rt_ultra"
                                    ) {
                                        let _ = write_option(&opts_path, k, v);
                                    }
                                }
                            }
                            let post_style = read_options_raw(&pdir.join("menu_style.ini"));
                            for (k, v) in &post_style {
                                if pre_style.get(k) != Some(v) {
                                    if k == "perf_overlay" {
                                        let mapped = if v == "mini" { "small" } else { v.as_str() };
                                        let _ = write_option(&opts_path, "perf_overlay", mapped);
                                    } else if matches!(
                                        k.as_str(),
                                        "display_mode"
                                            | "menu_opacity"
                                            | "menu_scale"
                                            | "panel_opacity"
                                            | "panel_scale"
                                            | "panel_offset_x"
                                            | "panel_offset_y"
                                            | "rt_experimental"
                                            | "rt_ultra"
                                    ) {
                                        let _ = write_option(&opts_path, k, v);
                                    }
                                }
                            }
                        }
                        let payload = build_init_payload(&root_play);
                        if let Ok(json) = serde_json::to_string(&payload) {
                            send_js(&proxy_play, format!("window.__onInit({json})"));
                        }
                        send_js(&proxy_play, "window.__onLaunchState('idle', 'Готов к запуску')".to_string());
                    });
                }
            }
        })
        .build(&window)?;

    event_loop.run(move |event, _, control_flow| {
        *control_flow = ControlFlow::Wait;
        match event {
            Event::WindowEvent {
                event: WindowEvent::CloseRequested,
                ..
            } => *control_flow = ControlFlow::Exit,
            Event::UserEvent(UserEvent::EvalJs(js)) => {
                let _ = webview.evaluate_script(&js);
            }
            Event::UserEvent(UserEvent::Drag) => {
                let _ = window.drag_window();
            }
            Event::UserEvent(UserEvent::Resize(dir)) => {
                let _ = window.drag_resize_window(dir);
            }
            Event::UserEvent(UserEvent::Minimize) => {
                window.set_minimized(true);
            }
            Event::UserEvent(UserEvent::Close) => {
                *control_flow = ControlFlow::Exit;
            }
            _ => {}
        }
    });
}
