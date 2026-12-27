#![windows_subsystem = "windows"]

use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::fs;
use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};
use std::sync::{Arc, Mutex};
use std::thread;
use std::time::{Duration, Instant};
use sysinfo::System;
use tao::event::{Event, WindowEvent};
use tao::event_loop::{ControlFlow, EventLoopBuilder, EventLoopProxy};
use tao::window::{ResizeDirection, WindowBuilder};
use wry::{WebContext, WebViewBuilder};

mod native_launch;
mod playtime;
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
    playtime_seconds: Option<u64>,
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
    ClearLogs,
    BackupSaves,
    ResetPlaytime,
    RestoreBackup { name: String },
    DeleteBackup { name: String },
    ImportSaves,
    AddMod,
    ToggleMod { name: String },
    RefreshMods,
    PickExtraModsDir { clear: bool },
    RefreshRuntimes,
    PickRuntimeDir { title: Option<String> },
    RemoveRuntimeDir { path: String },
    InstallRuntime { id: String },
    PrepareShaders { play_after: bool },
    ClearShaderCache,
    CreateShortcut,
    CheckUpdates,
    GetChangelog,
    OpenReleaseUrl { url: String },
    InstallUpdate {
        url: String,
        #[serde(default)]
        fallback_url: Option<String>,
        asset_name: Option<String>,
        #[serde(default)]
        checksums_url: Option<String>,
        #[serde(default)]
        fallback_checksums_url: Option<String>,
        #[serde(default)]
        sha256: Option<String>,
    },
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
    fallback_download_url: Option<String>,
    asset_name: Option<String>,
    checksums_url: Option<String>,
    fallback_checksums_url: Option<String>,
    sha256: Option<String>,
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
    repo: &str,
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
            let checksum_asset = assets.and_then(|arr| {
                arr.iter()
                    .find(|a| {
                        a.get("name")
                            .and_then(|n| n.as_str())
                            .is_some_and(|n| n.eq_ignore_ascii_case("SHA256SUMS.txt"))
                    })
                    .or_else(|| {
                        arr.iter().find(|a| {
                            a.get("name")
                                .and_then(|n| n.as_str())
                                .is_some_and(is_checksum_asset)
                        })
                    })
            });
            let checksum_name = checksum_asset
                .and_then(|a| a.get("name"))
                .and_then(|n| n.as_str())
                .map(str::to_string);
            let checksums_url = checksum_asset
                .and_then(|a| a.get("browser_download_url"))
                .and_then(|u| u.as_str())
                .map(str::to_string);
            let sha256 = picked_asset
                .and_then(|a| a.get("digest"))
                .and_then(|d| d.as_str())
                .and_then(|d| d.strip_prefix("sha256:"))
                .filter(|h| h.len() == 64 && h.bytes().all(|b| b.is_ascii_hexdigit()))
                .map(|h| h.to_ascii_lowercase());
            let github_asset_url = |name: &str| {
                format!("https://github.com/{repo}/releases/download/{tag}/{name}")
            };
            let github_fallback = !api_url.contains("api.github.com");
            let fallback_download_url = github_fallback
                .then(|| asset_name.as_deref().map(&github_asset_url))
                .flatten();
            let fallback_checksums_url = github_fallback
                .then(|| checksum_name.as_deref().map(&github_asset_url))
                .flatten();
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
                fallback_download_url,
                asset_name,
                checksums_url,
                fallback_checksums_url,
                sha256,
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
    let opts = read_options(&root.join("launcher.ini"));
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
            fallback_download_url: None,
            asset_name: None,
            checksums_url: None,
            fallback_checksums_url: None,
            sha256: None,
            notes: None,
            error: None,
        };
    };
    let agent = ureq::AgentBuilder::new()
        .timeout(Duration::from_secs(6))
        .build();
    let endpoints = update_api_endpoints(&repo);
    let mut last_err: Option<String> = None;
    let mut saw_404 = false;
    for api_url in &endpoints {
        match fetch_latest_release(&agent, api_url, &current, &repo) {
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
            fallback_download_url: None,
            asset_name: None,
            checksums_url: None,
            fallback_checksums_url: None,
            sha256: None,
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
            fallback_download_url: None,
            asset_name: None,
            checksums_url: None,
            fallback_checksums_url: None,
            sha256: None,
            notes: None,
            error: last_err,
        }
    }
}

// GTAHub is the primary mirror; GitHub is the fallback when it is
// unavailable, returns no release, or its release cannot be downloaded.
fn update_api_endpoints(repo: &str) -> [String; 2] {
    [
        format!("https://git.gtahub.st/api/v1/repos/{repo}/releases/latest"),
        format!("https://api.github.com/repos/{repo}/releases/latest"),
    ]
}

// GTAHub does not fill GitHub's `digest` field: it publishes a per-asset
// `<name>.sha256` file instead. GitHub's SHA256SUMS.txt is also accepted.
fn is_checksum_asset(name: &str) -> bool {
    name.eq_ignore_ascii_case("SHA256SUMS.txt") || name.to_ascii_lowercase().ends_with(".sha256")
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

fn parse_sha256sums_for_asset(sums_text: &str, asset_name: &str) -> Option<String> {
    for line in sums_text.lines() {
        let trimmed = line.trim();
        if trimmed.is_empty() || trimmed.starts_with('#') {
            continue;
        }
        let mut parts = trimmed.splitn(2, char::is_whitespace);
        let hash = parts.next()?.trim();
        let file = parts
            .next()
            .unwrap_or("")
            .trim()
            .trim_start_matches('*');
        let file_base = Path::new(file)
            .file_name()
            .and_then(|n| n.to_str())
            .unwrap_or(file);
        if hash.len() == 64
            && hash.bytes().all(|b| b.is_ascii_hexdigit())
            && file_base.eq_ignore_ascii_case(asset_name)
        {
            return Some(hash.to_ascii_lowercase());
        }
    }
    None
}

fn spawn_install_update(
    root: &Path,
    proxy: &EventLoopProxy<UserEvent>,
    url: String,
    fallback_url: Option<String>,
    asset_name: Option<String>,
    checksums_url: Option<String>,
    fallback_checksums_url: Option<String>,
    sha256: Option<String>,
) {
    let root_u = root.to_path_buf();
    let proxy_u = proxy.clone();
    thread::spawn(move || {
        if let Err(e) = run_install_update(
            &root_u,
            &proxy_u,
            &url,
            fallback_url.as_deref(),
            asset_name.as_deref(),
            checksums_url.as_deref(),
            fallback_checksums_url.as_deref(),
            sha256.as_deref(),
        ) {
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
    fallback_url: Option<&str>,
    asset_name: Option<&str>,
    checksums_url: Option<&str>,
    fallback_checksums_url: Option<&str>,
    expected_digest: Option<&str>,
) -> anyhow::Result<()> {
    use sha2::{Digest, Sha256};
    use std::io::{Read, Write};
    if !url.starts_with("https://") {
        anyhow::bail!("Invalid update URL");
    }
    if checksums_url.is_none() && fallback_checksums_url.is_none() && expected_digest.is_none() {
        anyhow::bail!("Release is missing a checksum file — cannot verify update integrity");
    }
    let tmp_dir = root.join("cache").join("update_tmp");
    let _ = fs::remove_dir_all(&tmp_dir);
    fs::create_dir_all(&tmp_dir)?;

    let fname_owned = asset_name
        .and_then(|s| Path::new(s).file_name())
        .and_then(|n| n.to_str())
        .filter(|s| !s.is_empty() && *s != "." && *s != "..")
        .map(str::to_string)
        .unwrap_or_else(|| {
            if url.to_ascii_lowercase().ends_with(".exe") {
                "TachyonLauncher.exe".to_string()
            } else {
                "update.zip".to_string()
            }
        });
    let fname = fname_owned.as_str();
    let archive_path = tmp_dir.join(fname);

    let agent = ureq::AgentBuilder::new().timeout(Duration::from_secs(120)).build();
    let expected_sha256 = if let Some(digest) = expected_digest
        .map(str::trim)
        .filter(|d| d.len() == 64 && d.bytes().all(|b| b.is_ascii_hexdigit()))
    {
        digest.to_ascii_lowercase()
    } else {
        let mut last_error: Option<String> = None;
        let mut expected: Option<String> = None;
        for sums_url in [checksums_url, fallback_checksums_url].into_iter().flatten() {
            if !sums_url.starts_with("https://") {
                last_error = Some("Invalid checksum URL".to_string());
                continue;
            }
            let sums_resp = match agent
                .get(sums_url)
                .set("User-Agent", &format!("tachyon-launcher/{}", env!("CARGO_PKG_VERSION")))
                .call()
            {
                Ok(resp) => resp,
                Err(e) => {
                    last_error = Some(e.to_string());
                    continue;
                }
            };
            let mut sums_text = String::new();
            if let Err(e) = sums_resp.into_reader().take(64 * 1024).read_to_string(&mut sums_text) {
                last_error = Some(e.to_string());
                continue;
            }
            if let Some(hash) = parse_sha256sums_for_asset(&sums_text, fname) {
                expected = Some(hash);
                break;
            }
            last_error = Some(format!("Checksum file did not contain a SHA-256 entry for {fname}"));
        }
        expected.ok_or_else(|| anyhow::anyhow!(last_error.unwrap_or_else(|| "Release has no SHA-256 checksum".to_string())))?
    };

    let mut candidates: Vec<&str> = vec![url];
    if let Some(fallback) = fallback_url.filter(|u| !u.is_empty() && *u != url) {
        candidates.push(fallback);
    }
    let mut received = 0u64;
    let mut total = 0u64;
    let mut last_error: Option<String> = None;
    let mut verified = false;
    for candidate in candidates {
        if !candidate.starts_with("https://") {
            last_error = Some("Invalid update URL".to_string());
            continue;
        }
        emit_update_progress(proxy, &UpdateProgress { stage: "downloading", pct: 0, received: 0, total: 0, error: None });
        let resp = match agent
            .get(candidate)
            .set("User-Agent", &format!("tachyon-launcher/{}", env!("CARGO_PKG_VERSION")))
            .call()
        {
            Ok(resp) => resp,
            Err(e) => {
                last_error = Some(e.to_string());
                continue;
            }
        };
        total = resp
            .header("Content-Length")
            .and_then(|s| s.parse::<u64>().ok())
            .unwrap_or(0);
        let mut reader = resp.into_reader();
        let mut file = fs::File::create(&archive_path)?;
        let mut hasher = Sha256::new();
        let mut buf = [0u8; 65536];
        received = 0;
        let mut last_pct = 999u32;
        let mut read_ok = true;
        loop {
            let n = match reader.read(&mut buf) {
                Ok(n) => n,
                Err(e) => {
                    last_error = Some(e.to_string());
                    read_ok = false;
                    break;
                }
            };
            if n == 0 {
                break;
            }
            file.write_all(&buf[..n])?;
            hasher.update(&buf[..n]);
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
        if !read_ok {
            continue;
        }
        let actual_sha256 = format!("{:x}", hasher.finalize());
        if actual_sha256.eq_ignore_ascii_case(&expected_sha256) {
            verified = true;
            break;
        }
        last_error = Some(format!("SHA-256 mismatch for {fname}: expected {expected_sha256}, got {actual_sha256}"));
    }
    if !verified {
        anyhow::bail!(last_error.unwrap_or_else(|| "Update download failed".to_string()));
    }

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
            if rel.is_empty()
                || rel.starts_with('/')
                || rel.contains(':')
                || rel.split('/').any(|seg| seg == "..")
            {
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

    emit_update_progress(proxy, &UpdateProgress { stage: "restarting", pct: 100, received, total, error: None });
    thread::sleep(Duration::from_millis(250));
    native_launch::apply_update_native(root, &staged_dir, &tmp_dir, &cur_exe)?;
    Ok(())
}

fn find_root_dir() -> PathBuf {
    if let Ok(exe) = std::env::current_exe()
        && let Some(dir) = exe.parent()
    {
        if dir.join("bin").join("launch.ps1").is_file()
            || dir.join("launcher.ini").is_file()
            || dir.join("options.ini").is_file()
        {
            return dir.to_path_buf();
        }
    }
    std::env::current_dir().unwrap_or_else(|_| PathBuf::from("."))
}

fn normalized_movies(value: &str) -> Option<&'static str> {
    match value.to_ascii_lowercase().as_str() {
        "off" => Some("off"),
        "on" | "once" | "intro" | "all" => Some("on"),
        _ => None,
    }
}

fn read_options(path: &Path) -> HashMap<String, String> {
    let mut map = read_options_raw(path);
    if matches!(
        path.file_name().and_then(|n| n.to_str()),
        Some("launcher.ini" | "options.ini")
    )
        && let Some(root) = path.parent()
    {
        let data_dir = resolve_data_dir(root, &map);
        if let Some(pdir) = find_profile_dir(&data_dir) {
            // settings.ini and menu_style.ini are the source of truth for game
            // settings. Older launcher.ini files may still contain these keys;
            // never let those stale copies override the game files.
            for &k in GAME_SETTINGS_KEYS {
                map.remove(k);
            }
            // Controller options belong to this PC, not to a settings profile:
            // read them from the canonical settings.ini and ignore stale copies.
            for k in map.keys().filter(|k| is_controller_setting(k)).cloned().collect::<Vec<_>>() {
                map.remove(&k);
            }
            for &k in STYLE_SYNC_KEYS {
                map.remove(k);
            }
            for k in ["upscaler", "ray_reconstruction", "view_distance", "perf_overlay"] {
                map.remove(k);
            }
            let game = read_options_raw(&pdir.join("settings.ini"));
            for &k in GAME_SETTINGS_KEYS {
                if let Some(v) = game.get(k) {
                    map.insert(k.to_string(), v.clone());
                }
            }
            for (k, v) in &game {
                if is_controller_setting(k) {
                    map.insert(k.clone(), v.clone());
                }
            }
            match game.get("upscaler").map(String::as_str) {
                Some("dlss-rr") | Some("DLSS-RR") => {
                    map.insert("upscaler".to_string(), "dlss".to_string());
                    map.insert("ray_reconstruction".to_string(), "on".to_string());
                }
                Some(v) if v != "default" => {
                    map.insert("upscaler".to_string(), v.to_string());
                    map.insert("ray_reconstruction".to_string(), "off".to_string());
                }
                _ => {
                    map.insert("upscaler".to_string(), "default".to_string());
                    map.insert("ray_reconstruction".to_string(), "off".to_string());
                }
            }
            if let Some(v) = game.get("lod_scale") {
                map.insert(
                    "view_distance".to_string(),
                    if v == "default" { "1.00".to_string() } else { v.clone() },
                );
            }
            let style = read_options_raw(&pdir.join("menu_style.ini"));
            let has_game_display_mode = map.contains_key("display_mode");
            for (k, v) in &style {
                if k == "display_mode" && has_game_display_mode {
                    // settings.ini is now the owner of Window mode; the old
                    // menu_style.ini copy is migration input only.
                    continue;
                }
                map.insert(k.clone(), v.clone());
            }
            if let Some(mode) = map.get_mut("display_mode")
                && mode.eq_ignore_ascii_case("fullscreen")
            {
                *mode = "borderless".to_string();
            }
            if let Some(ov) = style.get("perf_overlay") {
                map.insert(
                    "perf_overlay".to_string(),
                    if ov == "mini" { "small".to_string() } else { ov.clone() },
                );
            }
        }
    }
    if let Some(value) = map.get_mut("movies")
        && let Some(normalized) = normalized_movies(value)
    {
        *value = normalized.to_owned();
    }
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
    if matches!(
        path.file_name().and_then(|n| n.to_str()),
        Some("launcher.ini" | "options.ini")
    )
        && let Some(root) = path.parent()
    {
        let in_style = STYLE_SYNC_KEYS.contains(&key) || key == "perf_overlay";
        let in_game = GAME_SETTINGS_KEYS.contains(&key) || key == "view_distance";
        if in_style || in_game {
            let raw = read_options_raw(path);
            let data_dir = resolve_data_dir(root, &raw);
            let pdir = ensure_profile_dir(&data_dir);
            if key == "perf_overlay" {
                let mapped = if value == "small" { "mini" } else { value };
                return write_option_file(&pdir.join("menu_style.ini"), key, mapped);
            }
            if key == "view_distance" {
                // view_distance is the launcher's name for settings.ini's lod_scale.
                return write_option_file(&pdir.join("settings.ini"), "lod_scale", value);
            }
            if in_game {
                write_option_file(&pdir.join("settings.ini"), key, value)?;
            }
            if in_style {
                write_option_file(&pdir.join("menu_style.ini"), key, value)?;
            }
            return Ok(());
        }
    }
    write_option_file(path, key, value)
}

fn write_option_file(path: &Path, key: &str, value: &str) -> std::io::Result<()> {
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
    if let Some(parent) = path.parent()
        && !parent.as_os_str().is_empty()
    {
        fs::create_dir_all(parent)?;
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

fn is_config_or_preset_name(name: &str) -> bool {
    matches!(
        name.to_ascii_lowercase().as_str(),
        "settings.ini" | "menu_style.ini" | "controls.ini" | "launcher.ini" | "options.ini" | "presets"
    )
}

fn copy_saves_only(src: &Path, dst: &Path) -> std::io::Result<()> {
    fs::create_dir_all(dst)?;
    for entry in fs::read_dir(src)? {
        let entry = entry?;
        let name = entry.file_name();
        if is_config_or_preset_name(&name.to_string_lossy()) {
            continue;
        }
        let p = entry.path();
        let target = dst.join(name);
        if p.is_dir() {
            copy_saves_only(&p, &target)?;
        } else {
            fs::copy(&p, &target)?;
        }
    }
    Ok(())
}

fn remove_saves_only(dir: &Path) -> std::io::Result<()> {
    if !dir.is_dir() {
        return Ok(());
    }
    for entry in fs::read_dir(dir)? {
        let entry = entry?;
        let name = entry.file_name();
        if is_config_or_preset_name(&name.to_string_lossy()) {
            continue;
        }
        let p = entry.path();
        if p.is_dir() {
            remove_saves_only(&p)?;
            let _ = fs::remove_dir(&p);
        } else {
            fs::remove_file(&p)?;
        }
    }
    Ok(())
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
        .unwrap_or_else(|| {
            let side_by_side = root.join("Tachyon.exe");
            let legacy = root.join("bin").join("tachyon.exe");
            if side_by_side.is_file() || !legacy.is_file() {
                side_by_side
            } else {
                legacy
            }
        })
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

fn ensure_profile_dir(data_dir: &Path) -> PathBuf {
    find_profile_dir(data_dir).unwrap_or_else(|| data_dir.join("7952987A"))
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
    let opts = read_options(&root.join("launcher.ini"));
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
    read_options(&root.join("launcher.ini"))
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
    let logs = root.join("logs");
    let mut text = fs::read_to_string(logs.join("play.log")).unwrap_or_default();
    // While the game runs, tracing writes its detailed (plain-text) output to
    // play.log.err and the old stdout goes to play.log separately. Show both
    // live; after exit the launcher appends .err to play.log and removes it.
    let stderr = fs::read_to_string(logs.join("play.log.err")).unwrap_or_default();
    if !stderr.trim().is_empty() {
        if !text.is_empty() && !text.ends_with('\n') {
            text.push('\n');
        }
        text.push_str(&stderr);
    }
    if text.is_empty() {
        return "The logs\\play.log file is empty or has not been created yet.".to_string();
    }
    let lines: Vec<&str> = text.lines().collect();
    let start = lines.len().saturating_sub(300);
    lines[start..].join("\n")
}

#[cfg(test)]
#[test]
fn live_log_tail_includes_stderr_and_merges_without_duplicates() {
    let root = std::env::temp_dir().join(format!("tachyon-log-tail-{}", std::process::id()));
    let logs = root.join("logs");
    let _ = fs::remove_dir_all(&root);
    fs::create_dir_all(&logs).unwrap();
    fs::write(logs.join("play.log"), "stdout line\n").unwrap();
    fs::write(logs.join("play.log.err"), "stderr shader detail\n").unwrap();
    let live = read_log_tail(&root);
    assert!(live.contains("stdout line"), "stdout is kept");
    assert!(live.contains("stderr shader detail"), "detailed live stderr is visible");
    fs::write(logs.join("play.log"), "stdout line\nstderr shader detail\n").unwrap();
    fs::remove_file(logs.join("play.log.err")).unwrap();
    let after_exit = read_log_tail(&root);
    assert_eq!(after_exit.matches("stderr shader detail").count(), 1, "the completed log is not duplicated");
    let _ = fs::remove_dir_all(&root);
}

fn read_env_preview(root: &Path) -> String {
    let env_path = root.join("env.ini");
    fs::read_to_string(env_path).unwrap_or_else(|_| "; env.ini not found".to_string())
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
    "display_mode",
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
    "full_reflections",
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
    "shadow_smoothing",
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
    "frame_rate",
    "graphics_quality_preset",
    "rr_preset",
    "upscaler_sharpener",
    "neural_rendering",
    "neural_rendering_scale",
    "neural_rendering_passes",
    "neural_rendering_style",
    "neural_rendering_strength",
    "neural_rendering_detail",
    "neural_rendering_local_tone",
    "neural_rendering_skin_detail",
    "neural_rendering_auto_mask",
    "neural_rendering_preset",
    "hud_placement",
    "hud_scale",
    "gamma",
    "exposure",
    "vram_limit",
    "nvapi_cvv",
    "hdr_peak_nits",
    "hdr_game_nits",
    "rr_mode",
    "hdr_vignette",
    "hdr_black_floor",
    "hdr_exposure",
    "hdr_highlights",
    "hdr_shadows",
    "hdr_contrast",
    "hdr_saturation",
    "hdr_highlight_saturation",
    "hdr_blowout",
    "hdr_hue_correction",
    "hdr_grade_strength",
    "hdr_white_clip",
    "hdr_gamma_correction",
    "hdr_hue_processor",
    "hdr_per_channel",
    "hdr_blowout_restoration",
    "hdr_saturation_correction",
    "hdr_grade_hue_correction",
    "hdr_renodx_upgrade",
    "hdr_dither",
    "resolution",
    "color_filter",
    "color_temperature",
    "skip_start",
    "frame_warp_reach",
];

const STYLE_SYNC_KEYS: &[&str] = &[
    "vsync",
    "no_tearing",
    "hdr",
    "hdr_paper_white",
    "hdr_tonemap",
    "frame_pacing",
    "aniso_16",
    "hair_tile_shadows",
    "tiled_shadows",
    "dlss_preset",
    "mixed_input",
    "hide_pipeline_banner",
    "menu_opacity",
    "menu_scale",
    "panel_opacity",
    "panel_scale",
    "panel_offset_x",
    "panel_offset_y",
    "rt_experimental",
    "rt_ultra",
    "dark_edges",
    "heat_haze",
    "mfg_unlocker",
    "prompts",
    "stream_budget",
    "card_budget",
    "ds_triggers",
    "monitor",
    "movies",
    "ultimate_edition",
    "vice_city_pack",
    "owned_addons",
];

fn migrate_legacy_game_options(root: &Path) {
    let launcher_path = root.join("launcher.ini");
    let legacy_path = root.join("options.ini");
    let legacy = read_options_raw(&legacy_path);
    let launcher_before = read_options_raw(&launcher_path);
    let mut raw = legacy.clone();
    raw.extend(launcher_before.clone());
    if raw.is_empty() {
        return;
    }

    let data_dir = resolve_data_dir(root, &raw);
    let pdir = ensure_profile_dir(&data_dir);
    let settings_path = pdir.join("settings.ini");
    let style_path = pdir.join("menu_style.ini");
    let is_canonical = |k: &str| {
        GAME_SETTINGS_KEYS.contains(&k)
            || STYLE_SYNC_KEYS.contains(&k)
            || matches!(
                k,
                "upscaler" | "ray_reconstruction" | "view_distance" | "perf_overlay"
            )
    };

    // Old options.ini: keep its launcher-only preferences in the new file.
    // New launcher.ini wins if both somehow exist.
    for (k, v) in &legacy {
        if !is_canonical(k) && !launcher_before.contains_key(k) {
            let _ = write_option_file(&launcher_path, k, v);
        }
    }

    let legacy_time = fs::metadata(&legacy_path).and_then(|m| m.modified()).ok();
    let settings_time = fs::metadata(&settings_path).and_then(|m| m.modified()).ok();
    let legacy_newer_than_settings = !settings_path.is_file()
        || matches!((legacy_time, settings_time), (Some(l), Some(s)) if l > s);
    if legacy_newer_than_settings {
        for &k in GAME_SETTINGS_KEYS {
            if k == "lod_scale" && raw.contains_key("view_distance") {
                continue;
            }
            if let Some(v) = raw.get(k) {
                let _ = write_option_file(&settings_path, k, v);
            }
        }
        if let Some(up) = raw.get("upscaler") {
            let rr = raw.get("ray_reconstruction").map(String::as_str) == Some("on");
            let combined = if matches!(up.as_str(), "default" | "dlss") && rr {
                "dlss-rr"
            } else {
                up.as_str()
            };
            let _ = write_option_file(&settings_path, "upscaler", combined);
        }
        if let Some(vd) = raw.get("view_distance") {
            let _ = write_option_file(&settings_path, "lod_scale", vd);
        }
    }
    // Window mode used to live in menu_style.ini. If the canonical settings
    // file has no value yet, take the legacy choice (options.ini or
    // launcher.ini) the first time. "fullscreen" was an old alias of borderless.
    let legacy_style_mode = read_options_raw(&style_path);
    if !read_options_raw(&settings_path).contains_key("display_mode")
        && let Some(mode) = legacy_style_mode.get("display_mode").or_else(|| raw.get("display_mode"))
    {
        let mode = if mode.eq_ignore_ascii_case("fullscreen") { "borderless" } else { mode.as_str() };
        let _ = write_option_file(&settings_path, "display_mode", mode);
    }

    let style_time = fs::metadata(&style_path).and_then(|m| m.modified()).ok();
    let legacy_newer_than_style = !style_path.is_file()
        || matches!((legacy_time, style_time), (Some(l), Some(s)) if l > s);
    if legacy_newer_than_style {
        for &k in STYLE_SYNC_KEYS {
            if let Some(v) = raw.get(k) {
                let _ = write_option_file(&style_path, k, v);
            }
        }
        if let Some(ov) = raw.get("perf_overlay") {
            let mapped = if ov == "small" { "mini" } else { ov.as_str() };
            let _ = write_option_file(&style_path, "perf_overlay", mapped);
        }
    }

    // launcher.ini is launcher-only; remove old game-setting copies from it.
    for path in [&launcher_path, &legacy_path] {
        if let Ok(text) = fs::read_to_string(path) {
            let mut out = Vec::new();
            for line in text.lines() {
                let k = line.trim().split_once('=').map(|(k, _)| k.trim());
                if k.is_some_and(|k| is_canonical(k)) {
                    continue;
                }
                out.push(line);
            }
            let mut next = out.join("\r\n");
            if !next.is_empty() {
                next.push_str("\r\n");
            }
            if next != text {
                let _ = fs::write(path, next);
            }
        }
    }
    if legacy_path.is_file() {
        let _ = fs::remove_file(&legacy_path);
    }
}

fn note_game_exit_changes(
    root: &Path,
    data_dir: &Path,
    pre_settings: &HashMap<String, String>,
    pre_style: &HashMap<String, String>,
) {
    let Some(pdir) = find_profile_dir(data_dir) else {
        return;
    };
    let post_settings = read_options_raw(&pdir.join("settings.ini"));
    let post_style = read_options_raw(&pdir.join("menu_style.ini"));
    let changed = post_settings.iter().any(|(k, v)| pre_settings.get(k) != Some(v))
        || pre_settings.keys().any(|k| !post_settings.contains_key(k))
        || post_style.iter().any(|(k, v)| pre_style.get(k) != Some(v))
        || pre_style.keys().any(|k| !post_style.contains_key(k));
    if changed {
        let _ = write_option(&root.join("launcher.ini"), "launcher_preset", "custom");
    }
}

fn build_init_payload(root: &Path) -> InitPayload {
    let mut sys = System::new();
    sys.refresh_memory();
    sys.refresh_cpu_all();
    let cpu_threads = sys.cpus().len();
    let os_name = System::long_os_version().unwrap_or_else(|| "Windows".to_string());
    let ram_gb = sys.total_memory() as f64 / (1024.0 * 1024.0 * 1024.0);
    let (gpu_name, vram_gb, vram_held_mb) = detect_gpu();
    let (game_dir, game_exe_ok) = read_game_dir(root);
    migrate_legacy_game_options(root);
    let mut options = read_options(&root.join("launcher.ini"));
    if !options.contains_key("resolution") {
        let _ = write_option(&root.join("launcher.ini"), "resolution", "monitor");
        options.insert("resolution".to_string(), "monitor".to_string());
    }
    let _ = apply_initial_preset(root, &mut options, &gpu_name, vram_gb);
    if !options.contains_key("console_profile") {
        let cp = if options.get("_console").map(String::as_str) == Some("s") {
            "series-s"
        } else {
            "series-x"
        };
        options.insert("console_profile".to_string(), cp.to_string());
    }
    let bindings_path = launcher_bindings_path(root, &options);
    let ctrl_raw = read_options_raw(&bindings_path);
    for (ck, def) in [
        ("Enabled", "1"),
        ("NativeAim", "1"),
        ("AimSensitivity", "0.0015"),
        ("Sensitivity", "0.135"),
        ("InvertY", "0"),
        ("MenuMouse", "1"),
        ("Prompts", "auto"),
        ("WheelWeaponSwitch", "1"),
        ("KeyboardDriving", "1"),
        ("VehicleAutoCenter", "auto"),
        ("NativeActions", "1"),
        ("GasRiseMs", "0"),
        ("AutoPadLayout", "1"),
        ("AircraftBumperYaw", "0"),
        ("AircraftTenkeyless", "0"),
        ("SprintMode", "tap"),
    ] {
        let val = bindings_value(&ctrl_raw, ck).unwrap_or_else(|| def.to_string());
        options.insert(format!("ctrl_{ck}"), val);
    }
    for &(key, def) in BINDING_ACTIONS {
        let val = bindings_value(&ctrl_raw, key).unwrap_or_else(|| def.to_string());
        options.insert(format!("bnd_{key}"), val);
    }
    let larp_exe = resolve_larp_exe(root, &options);
    let larp_exe_ok = larp_exe.is_file();
    let data_dir = resolve_data_dir(root, &options);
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
        playtime_seconds: playtime::playtime_seconds(root),
        mods,
        runtimes,
        shader_files,
        shader_mb: shader_bytes as f64 / (1024.0 * 1024.0),
    }
}

fn send_js(proxy: &EventLoopProxy<UserEvent>, script: String) {
    let _ = proxy.send_event(UserEvent::EvalJs(script));
}

/// Waits for a launched game while checkpointing its playtime. The final
/// observation happens before the caller sends its post-game init payload.
fn wait_for_game(child: &mut std::process::Child, root: &Path, proxy: &EventLoopProxy<UserEvent>) {
    let mut session = playtime::Session::start(root, Instant::now());
    loop {
        match child.try_wait() {
            Ok(Some(_)) => break,
            Ok(None) => {}
            Err(_) => {
                let _ = child.wait();
                break;
            }
        }
        if let Some(session) = &mut session
            && let Some(total) = session.observe(Instant::now(), false)
        {
            send_js(proxy, format!("window.__onPlaytime({total})"));
        }
        thread::sleep(Duration::from_millis(250));
    }
    if let Some(session) = &mut session
        && let Some(total) = session.observe(Instant::now(), true)
    {
        send_js(proxy, format!("window.__onPlaytime({total})"));
    }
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
    let opts = read_options(&root.join("launcher.ini"));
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
    cmd.env("LARP_MNK_BINDINGS", launcher_bindings_path(root, &opts));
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

/// On a clean install only: choose and apply the launcher preset from the
/// detected GPU. Any existing preset, including `custom`, is left untouched.
fn apply_initial_preset(
    root: &Path,
    options: &mut HashMap<String, String>,
    gpu_name: &str,
    vram_gb: f64,
) -> Option<&'static str> {
    if options.contains_key("launcher_preset") {
        return None;
    }
    let profile = recommended_preset_for_hw(vram_gb);
    apply_preset_for_hw(root, profile, gpu_name, vram_gb);
    *options = read_options(&root.join("launcher.ini"));
    Some(profile)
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
    // PS5 Pro graphics upgrade: ultra reflections (full detail), high
    // volumetrics and streaming, ultra people/prop textures, high weapon
    // textures, no VRS.
    ("reflection_quality", "ultra"),
    ("full_reflections", "on"),
    ("mirror_quality", "high"),
    ("directional_shadow_quality", "high"),
    ("local_shadow_quality", "high"),
    ("shadow_soft_shadows", "high"),
    ("directional_screen_space_shadow_quality", "2"),
    ("lighting_quality", "high"),
    ("particle_quality", "high"),
    ("subsurface_scatter_quality", "high"),
    ("tessellation", "high"),
    ("volumetrics_quality", "high"),
    ("water_quality", "high"),
    ("async_compute_enabled", "on"),
    ("damage_models_enabled", "on"),
    ("decal_quality", "high"),
    ("decoration_resolution_shift", "0"),
    ("deepsurface_quality", "high"),
    ("fur_display_quality", "high"),
    ("hair_gpu_memory_budget", "high"),
    ("hair_simulation_quality", "high"),
    ("texture_streaming_quality", "high"),
    ("ped_max_texture_quality", "ultra"),
    ("ped_prop_max_texture_quality", "ultra"),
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
    let opts = read_options(&root.join("launcher.ini"));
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
            | "extra_mods_dir"
            | "runtime_dirs"
            | "update_repo"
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
        || k.starts_with("bnd_")
        || is_controller_setting(k)
}

/// The controller options and the stick response live in the canonical
/// `settings.ini` and are on this PC, like the controller settings.
fn is_controller_setting(k: &str) -> bool {
    k.starts_with("controller_")
        || matches!(
            k,
            "left_stick_sensitivity" | "left_stick_curve" | "right_stick_sensitivity" | "right_stick_curve"
        )
}

/// The bindings file the runtime reads. The runtime prefers
/// `LARP_MNK_BINDINGS`, then the package root and `bin\bindings.ini`.
fn launcher_bindings_path(root: &Path, opts: &HashMap<String, String>) -> PathBuf {
    if let Some(p) = opts.get("bindings_path").filter(|s| !s.trim().is_empty()) {
        return PathBuf::from(p);
    }
    let root_b = root.join("bindings.ini");
    if root_b.is_file() {
        return root_b;
    }
    let bin_b = root.join("bin").join("bindings.ini");
    if bin_b.is_file() {
        return bin_b;
    }
    root_b
}

fn bindings_value(map: &HashMap<String, String>, key: &str) -> Option<String> {
    map.iter()
        .find(|(k, _)| k.eq_ignore_ascii_case(key))
        .map(|(_, v)| v.clone())
}

/// The remappable gameplay actions and the runtime's default keys, as the
/// bindings editor expects them.
const BINDING_ACTIONS: &[(&str, &str)] = &[
    ("MoveUp", "W"),
    ("MoveDown", "S"),
    ("MoveLeft", "A"),
    ("MoveRight", "D"),
    ("Sprint", "none"),
    ("RT", "Mouse1"),
    ("LT", "Mouse2"),
    ("A", "Shift, Enter"),
    ("B", "R, Backspace"),
    ("X", "Space, X"),
    ("Y", "F"),
    ("LB", "Tab"),
    ("RB", "Q, Mouse5"),
    ("LS", "Ctrl"),
    ("RS", "C, Mouse3"),
    ("Focus", "CapsLock, Mouse4"),
    ("Menu", "Esc"),
    ("View", "V"),
    ("DpadUp", "Up"),
    ("DpadDown", "Down"),
    ("DpadLeft", "Left"),
    ("DpadRight", "E, Right"),
    ("Horn", "N"),
    ("Handbrake", "Space"),
    ("AircraftYawLeft", "Q"),
    ("AircraftYawRight", "E"),
    ("AircraftPitchForward", "Shift"),
    ("AircraftPitchBack", "Ctrl"),
    ("AircraftRollLeft", "none"),
    ("AircraftRollRight", "none"),
    ("AircraftFire", "none"),
    ("AircraftGear", "G"),
    ("Headlights", "H"),
    ("QuickThrow", "G"),
    ("SwitchShoulder", "X"),
    ("Dive", "Ctrl"),
    ("VehicleAim", "Mouse2"),
    ("RightStickMouse", "Alt"),
    ("LookUp", "I"),
    ("LookDown", "K"),
    ("LookLeft", "J"),
    ("LookRight", "L"),
];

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
    let opts_path = root.join("launcher.ini");
    let opts = read_options(&opts_path);
    let data_dir = resolve_data_dir(root, &opts);
    let game_settings_path = ensure_profile_dir(&data_dir).join("settings.ini");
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
        if is_non_preset_option_key(k) {
            continue;
        }
        if let Some(v) = game_settings.get(k) {
            saved_settings.insert(k.to_string(), v.clone());
        }
    }
    if !is_non_preset_option_key("upscaler")
        && let Some(v) = game_settings.get("upscaler")
    {
        saved_settings.insert("upscaler".to_string(), v.clone());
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
    let opts_path = root.join("launcher.ini");
    let current_opts = read_options(&opts_path);
    let data_dir = resolve_data_dir(root, &current_opts);
    let pdir = ensure_profile_dir(&data_dir);
    let game_settings_path = pdir.join("settings.ini");
    let style_path = pdir.join("menu_style.ini");

    // Reset all preset-managed settings so no stale overrides leak from previous presets.
    for (k, _) in &current_opts {
        if !is_non_preset_option_key(k) {
            let _ = write_option(&opts_path, k, "default");
        }
    }
    for &k in GAME_SETTINGS_KEYS {
        if !is_non_preset_option_key(k) {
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
            if STYLE_SYNC_KEYS.contains(&k.as_str()) {
                let _ = write_option(&style_path, k, v);
            } else if k == "perf_overlay" {
                let mapped = if v == "small" { "mini" } else { v.as_str() };
                let _ = write_option(&style_path, "perf_overlay", mapped);
            }
        }
    }
    for (k, v) in &preset.settings {
        if !is_non_preset_option_key(k)
            && (k == "upscaler" || GAME_SETTINGS_KEYS.contains(&k.as_str()))
        {
            let _ = write_option(&game_settings_path, k, v);
        }
    }
    // Ensure upscaler / upscaler_mode stay synced if present in options but missing in settings.
    if !preset.settings.contains_key("upscaler") {
        let up = preset.options.get("upscaler").map(String::as_str).unwrap_or("default");
        let rr = preset.options.get("ray_reconstruction").map(String::as_str).unwrap_or("off");
        let combined = if matches!(up, "dlss" | "default") && rr == "on" { "dlss-rr" } else { up };
        let _ = write_option(&game_settings_path, "upscaler", combined);
    }
    if !preset.settings.contains_key("upscaler_mode")
        && let Some(um) = preset.options.get("upscaler_mode")
    {
        let _ = write_option(&game_settings_path, "upscaler_mode", um);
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
    let opts_path = root.join("launcher.ini");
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
    let opts_path = root.join("launcher.ini");
    let current_opts = read_options(&opts_path);
    let was_pro = current_opts
        .get("console_profile")
        .is_some_and(|v| v == "ps5-pro")
        || current_opts
            .get("launcher_preset")
            .is_some_and(|v| v == "PS5 Pro");
    let data_dir = resolve_data_dir(root, &current_opts);
    let game_settings_path = ensure_profile_dir(&data_dir).join("settings.ini");

    let console_flag = if target == "series-s" { "s" } else { "x" };
    let _ = write_option(&opts_path, "_console", console_flag);
    let _ = write_option(&opts_path, "console_profile", target);

    let (gpu_name, _, _) = detect_gpu();
    let (is_nvidia, is_rtx, _) = nvidia_caps(&gpu_name);
    let cur_upscaler = current_opts
        .get("upscaler")
        .map(String::as_str)
        .unwrap_or("default");
    let dlss_active = is_nvidia && matches!(cur_upscaler, "default" | "dlss");

    if target == "ps5-pro" {
        for (k, v) in PS5_PRO_DETAIL {
            let _ = write_option(&game_settings_path, k, v);
            let _ = write_option(&opts_path, k, v);
        }
        let reflex_val = if is_nvidia { "boost" } else { "default" };
        let _ = write_option(&game_settings_path, "reflex", reflex_val);
        let _ = write_option(&opts_path, "reflex", reflex_val);
        if is_rtx {
            let _ = write_option(&opts_path, "ray_reconstruction", "on");
            if matches!(cur_upscaler, "default" | "dlss") {
                let _ = write_option(&game_settings_path, "upscaler", "dlss-rr");
            }
        } else {
            let _ = write_option(&opts_path, "ray_reconstruction", "off");
        }
    } else if was_pro {
        for (k, _) in PS5_PRO_DETAIL {
            let _ = write_option(&game_settings_path, k, "default");
            let _ = write_option(&opts_path, k, "default");
        }
        let _ = write_option(&opts_path, "max_tex_upgrades_per_frame", "default");
        let _ = write_option(&game_settings_path, "max_tex_upgrades_per_frame", "default");
        let reflex_val = if dlss_active { "on" } else { "default" };
        let _ = write_option(&game_settings_path, "reflex", reflex_val);
        let _ = write_option(&opts_path, "reflex", reflex_val);
        let _ = write_option(&opts_path, "ray_reconstruction", "off");
        if cur_upscaler == "dlss" || read_options_raw(&game_settings_path).get("upscaler").is_some_and(|v| v == "dlss-rr") {
            let _ = write_option(&game_settings_path, "upscaler", if is_rtx { "dlss" } else { cur_upscaler });
        }
    }
}

fn apply_preset(root: &Path, profile: &str) {
    let (gpu_name, vram_gb, _) = detect_gpu();
    apply_preset_for_hw(root, profile, &gpu_name, vram_gb);
}

fn apply_preset_for_hw(root: &Path, profile: &str, gpu_name: &str, vram_gb: f64) {
    let opts_path = root.join("launcher.ini");
    let current_opts = read_options(&opts_path);
    let data_dir = resolve_data_dir(root, &current_opts);
    let game_settings_path = ensure_profile_dir(&data_dir).join("settings.ini");
    let (is_nvidia, is_rtx, is_rtx_40_plus) = nvidia_caps(gpu_name);

    if profile == "custom" {
        let _ = write_option(&opts_path, "launcher_preset", "custom");
        return;
    }

    let preset_spec = match profile {
        "max-fps" => Some(("performance", "1 level down", "0.75", "40%", "40%", "low", "low", "stripped", "off", "off", "off", "cas", "on")),
        "performance" => Some(("balanced", "full", "0.85", "50%", "50%", "medium", "medium", "pairs", "on", "on", "on", "rcas", "on")),
        "balanced" => Some(("quality", "full", "1.00", "70%", "70%", "high", "high", "pairs", "on", "on", "on", "rcas", "on")),
        "quality" => Some(("quality", "full", "1.00", "100%", "100%", "ultra", "ultra", "all", "on", "on", "on", "rcas", "boost")),
        _ => None,
    };

    if let Some((up_mode, tex_detail, view_dist, crowd, traffic, imposter, refl, tiled_sh, hair_sh, aniso, mblur, sharp, reflex_nv)) = preset_spec {
        for &k in GAME_SETTINGS_KEYS {
            if !matches!(
                k,
                "first_person" | "language" | "rt_ultra"
                    | "upscaler" | "upscaler_mode" | "upscaler_sharpener"
                    | "texture_detail" | "lod_scale"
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
        let up_game = if matches!(up, "dlss" | "default") && rr_on { "dlss-rr" } else { up };
        let reflex_val = if is_nvidia { reflex_nv } else { "default" };
        for (k, v) in [
            ("upscaler", up),
            ("upscaler_mode", up_mode),
            ("upscaler_sharpener", sharp),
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
            ("upscaler_sharpener", sharp),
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
            "shadow_smoothing",
            "texture_detail",
            "aniso_16",
            "imposter_quality",
            "reflection_quality",
            "full_reflections",
            "crowd_density",
            "traffic_density",
            "motion_blur",
            "depth_of_field",
            "vignette",
            "aim_vignette",
            "dark_edges",
            "heat_haze",
            "first_person",
            "hud_placement",
            "hud_scale",
            "gamma",
            "exposure",
            "color_filter",
            "color_temperature",
            "skip_start",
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
        fn CloseHandle(handle: *mut c_void) -> i32;
        fn GetLastError() -> u32;
    }
    #[link(name = "user32")]
    unsafe extern "system" {
        fn FindWindowW(class_name: *const u16, window_name: *const u16) -> *mut c_void;
        fn ShowWindow(hwnd: *mut c_void, cmd_show: i32) -> i32;
        fn SetForegroundWindow(hwnd: *mut c_void) -> i32;
    }
    let post_update = std::env::args().any(|a| a == "--post-update");
    let attempts = if post_update { 30 } else { 1 };
    let name: Vec<u16> = "Local\\TachyonLauncherSingleInstance\0".encode_utf16().collect();
    unsafe {
        for attempt in 0..attempts {
            let handle = CreateMutexW(std::ptr::null(), 1, name.as_ptr());
            if !handle.is_null() && GetLastError() == ERROR_ALREADY_EXISTS {
                if attempt + 1 < attempts {
                    CloseHandle(handle);
                    std::thread::sleep(std::time::Duration::from_millis(100));
                    continue;
                }
                let title: Vec<u16> = "Tachyon Launcher\0".encode_utf16().collect();
                let hwnd = FindWindowW(std::ptr::null(), title.as_ptr());
                if !hwnd.is_null() {
                    ShowWindow(hwnd, SW_RESTORE);
                    SetForegroundWindow(hwnd);
                }
                CloseHandle(handle);
                return false;
            }
            let _ = handle;
            return true;
        }
        false
    }
}

fn main() -> anyhow::Result<()> {
    #[cfg(windows)]
    if !ensure_single_instance() {
        return Ok(());
    }
    native_launch::cleanup_old_exe();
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

    let init_opts = read_options(&root.join("launcher.ini"));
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
                    let value = if key == "upscaler_mode" && value == "ultra-performance" {
                        "ultra performance".to_string()
                    } else if key == "upscaler_mode" && value == "ultra-quality" {
                        "ultra quality".to_string()
                    } else {
                        value
                    };
                    let opts_path = root_ipc.join("launcher.ini");
                    if let Some(bind_key) = key.strip_prefix("bnd_") {
                        let cur = read_options(&opts_path);
                        let bindings_path = launcher_bindings_path(&root_ipc, &cur);
                        let value = value.trim();
                        let value = if value.is_empty() { "none" } else { value };
                        let _ = write_option(&bindings_path, bind_key, value);
                    } else if is_controller_setting(&key) {
                        let cur = read_options(&opts_path);
                        let data_dir = resolve_data_dir(&root_ipc, &cur);
                        let pdir = ensure_profile_dir(&data_dir);
                        let _ = write_option(&pdir.join("settings.ini"), &key, &value);
                    } else if let Some(ctrl_key) = key.strip_prefix("ctrl_") {
                        let cur = read_options(&opts_path);
                        let bindings_path = launcher_bindings_path(&root_ipc, &cur);
                        let _ = write_option(&bindings_path, ctrl_key, &value);
                    } else if key == "ultimate_edition" || key == "vice_city_pack" {
                        let _ = write_option(&opts_path, &key, &value);
                        if GAME_SETTINGS_KEYS.contains(&key.as_str())
                            || matches!(
                                key.as_str(),
                                "upscaler" | "ray_reconstruction" | "upscaler_sharpener" | "view_distance" | "rr_preset"
                            )
                        {
                            let _ = write_option(&opts_path, "launcher_preset", "custom");
                        }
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
                        if GAME_SETTINGS_KEYS.contains(&key.as_str())
                            || matches!(
                                key.as_str(),
                                "upscaler" | "ray_reconstruction" | "upscaler_sharpener" | "view_distance" | "rr_preset"
                            )
                        {
                            let _ = write_option(&opts_path, "launcher_preset", "custom");
                        }
                        let cur = read_options(&opts_path);
                        let data_dir = resolve_data_dir(&root_ipc, &cur);
                        let pdir = ensure_profile_dir(&data_dir);
                        if GAME_SETTINGS_KEYS.contains(&key.as_str()) {
                            let _ = write_option(&pdir.join("settings.ini"), &key, &value);
                        } else if key == "upscaler" || key == "ray_reconstruction" {
                            let up = if key == "upscaler" {
                                value.as_str()
                            } else {
                                cur.get("upscaler").map(String::as_str).unwrap_or("default")
                            };
                            let rr = if key == "ray_reconstruction" {
                                value.as_str()
                            } else {
                                cur.get("ray_reconstruction").map(String::as_str).unwrap_or("off")
                            };
                            let combined = if matches!(up, "dlss" | "default") && rr == "on" { "dlss-rr" } else { up };
                            let _ = write_option(&pdir.join("settings.ini"), "upscaler", combined);
                        }
                        if STYLE_SYNC_KEYS.contains(&key.as_str()) {
                            let _ = write_option(&pdir.join("menu_style.ini"), &key, &value);
                        } else if key == "perf_overlay" {
                            let mapped = if value == "small" { "mini" } else { value.as_str() };
                            let _ = write_option(&pdir.join("menu_style.ini"), "perf_overlay", mapped);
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
                            .set_title("Choose the game folder (game_scarlett_master.exe)")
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
                                .set_title("Choose the Tachyon core (tachyon.exe)")
                                .add_filter("Executable", &["exe"])
                                .pick_file(),
                            "data" => rfd::FileDialog::new()
                                .set_title("Choose the saves and data folder")
                                .pick_folder(),
                            "cache" => rfd::FileDialog::new()
                                .set_title("Choose the shader cache folder")
                                .pick_folder(),
                            "bindings" => rfd::FileDialog::new()
                                .set_title("Choose the bindings.ini file")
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
                                &root_pick.join("launcher.ini"),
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
                    let opts = read_options(&root_ipc.join("launcher.ini"));
                    let path = match target.as_str() {
                        "options" => root_ipc.join("launcher.ini"),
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
                IpcCmd::ClearLogs => {
                    let logs_dir = root_ipc.join("logs");
                    for name in ["play.log", "play.log.prev", "play.log.err", "play.err"] {
                        let p = logs_dir.join(name);
                        if p.is_file() {
                            let _ = fs::remove_file(&p);
                        }
                    }
                    send_js(&proxy_ipc, "window.__onLogs(\"\")".to_string());
                }
                IpcCmd::ResetPlaytime => {
                    let busy = *launching_ipc.lock().unwrap();
                    if busy {
                        send_js(&proxy_ipc, "window.__onPlaytimeError('busy')".to_string());
                    } else {
                        match playtime::reset(&root_ipc) {
                            Ok(()) => send_js(&proxy_ipc, "window.__onPlaytime(0)".to_string()),
                            Err(error) => {
                                let msg = format!("Could not reset playtime: {error}");
                                if let Ok(json) = serde_json::to_string(&msg) {
                                    send_js(&proxy_ipc, format!("window.__onPlaytimeError({json})"));
                                }
                            }
                        }
                    }
                }
                IpcCmd::BackupSaves => {
                    let secs = std::time::SystemTime::now()
                        .duration_since(std::time::UNIX_EPOCH)
                        .map_or(0, |d| d.as_secs());
                    let opts = read_options(&root_ipc.join("launcher.ini"));
                    let src = resolve_data_dir(&root_ipc, &opts);
                    let dst = root_ipc.join("saves-backup").join(format!("backup-{secs}"));
                    if src.is_dir()
                        && let Err(e) = copy_saves_only(&src, &dst)
                    {
                        let msg = format!("BackupSaves failed: {e}");
                        eprintln!("{msg}");
                        if let Ok(j) = serde_json::to_string(&msg) {
                            send_js(&proxy_ipc, format!("window.__onSavesError({j})"));
                        }
                    }
                    let saves = list_saves(&root_ipc);
                    if let Ok(json) = serde_json::to_string(&saves) {
                        send_js(&proxy_ipc, format!("window.__onSaves({json})"));
                    }
                }
                IpcCmd::RestoreBackup { name } => {
                    let valid = !name.is_empty()
                        && !name.contains(['/', '\\', ':', '\0'])
                        && name != "."
                        && name != ".."
                        && Path::new(&name).components().count() == 1;
                    if !valid {
                        if let Ok(j) = serde_json::to_string("Invalid backup name") {
                            send_js(&proxy_ipc, format!("window.__onSavesError({j})"));
                        }
                    } else {
                        let opts = read_options(&root_ipc.join("launcher.ini"));
                        let src = root_ipc.join("saves-backup").join(&name);
                        let dst = resolve_data_dir(&root_ipc, &opts);
                        if src.is_dir() {
                            let secs = std::time::SystemTime::now()
                                .duration_since(std::time::UNIX_EPOCH)
                                .map_or(0, |d| d.as_secs());
                            let auto_bak = root_ipc
                                .join("saves-backup")
                                .join(format!("auto-before-restore-{secs}"));
                            let bak_res = if dst.is_dir() {
                                copy_saves_only(&dst, &auto_bak)
                            } else {
                                Ok(())
                            };
                            match bak_res {
                                Err(e) => {
                                    let msg = format!("Auto-backup before RestoreBackup failed: {e}");
                                    eprintln!("{msg}");
                                    if let Ok(j) = serde_json::to_string(&msg) {
                                        send_js(&proxy_ipc, format!("window.__onSavesError({j})"));
                                    }
                                }
                                Ok(()) => {
                                    let restore_res = remove_saves_only(&dst)
                                        .and_then(|()| copy_saves_only(&src, &dst));
                                    if let Err(e) = restore_res {
                                        let _ = remove_saves_only(&dst);
                                        if auto_bak.is_dir() {
                                            let _ = copy_saves_only(&auto_bak, &dst);
                                        }
                                        let msg = format!("RestoreBackup failed (rolled back): {e}");
                                        eprintln!("{msg}");
                                        if let Ok(j) = serde_json::to_string(&msg) {
                                            send_js(&proxy_ipc, format!("window.__onSavesError({j})"));
                                        }
                                    }
                                }
                            }
                        }
                    }
                    let saves = list_saves(&root_ipc);
                    if let Ok(json) = serde_json::to_string(&saves) {
                        send_js(&proxy_ipc, format!("window.__onSaves({json})"));
                    }
                }
                IpcCmd::DeleteBackup { name } => {
                    let valid = !name.is_empty()
                        && !name.contains(['/', '\\', ':', '\0'])
                        && name != "."
                        && name != ".."
                        && Path::new(&name).components().count() == 1;
                    if valid {
                        let target = root_ipc.join("saves-backup").join(&name);
                        if target.is_dir()
                            && let Err(e) = fs::remove_dir_all(&target)
                        {
                            let msg = format!("DeleteBackup failed: {e}");
                            eprintln!("{msg}");
                            if let Ok(j) = serde_json::to_string(&msg) {
                                send_js(&proxy_ipc, format!("window.__onSavesError({j})"));
                            }
                        }
                    } else if let Ok(j) = serde_json::to_string("Invalid backup name") {
                        send_js(&proxy_ipc, format!("window.__onSavesError({j})"));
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
                        let _ = native_launch::create_desktop_shortcut_native(&tachyon_exe, &root_ipc);
                    }
                    send_js(&proxy_ipc, "window.__onSaved('')".to_string());
                }
                IpcCmd::ImportSaves => {
                    let root_imp = root_ipc.clone();
                    let proxy_imp = proxy_ipc.clone();
                    thread::spawn(move || {
                        if let Some(folder) = rfd::FileDialog::new()
                            .set_title("Choose the saves folder (data)")
                            .pick_folder()
                        {
                            let opts = read_options(&root_imp.join("launcher.ini"));
                            let dst = resolve_data_dir(&root_imp, &opts);
                            let secs = std::time::SystemTime::now()
                                .duration_since(std::time::UNIX_EPOCH)
                                .map_or(0, |d| d.as_secs());
                            let auto_bak = root_imp
                                .join("saves-backup")
                                .join(format!("auto-before-import-{secs}"));
                            let mut backup_ok = true;
                            if dst.is_dir()
                                && let Err(e) = copy_saves_only(&dst, &auto_bak)
                            {
                                let msg = format!("Auto-backup before ImportSaves failed: {e}");
                                eprintln!("{msg}");
                                if let Ok(j) = serde_json::to_string(&msg) {
                                    send_js(&proxy_imp, format!("window.__onSavesError({j})"));
                                }
                                backup_ok = false;
                            }
                            if backup_ok
                                && let Err(e) = copy_saves_only(&folder, &dst)
                            {
                                let _ = remove_saves_only(&dst);
                                if auto_bak.is_dir() {
                                    let _ = copy_saves_only(&auto_bak, &dst);
                                }
                                let msg = format!("ImportSaves failed (rolled back): {e}");
                                eprintln!("{msg}");
                                if let Ok(j) = serde_json::to_string(&msg) {
                                    send_js(&proxy_imp, format!("window.__onSavesError({j})"));
                                }
                            }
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
                            .set_title("Choose the mod file")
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
                        let _ = write_option(&root_ipc.join("launcher.ini"), "extra_mods_dir", "");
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
                                .set_title("Choose an additional mods folder")
                                .pick_folder()
                            {
                                let val = folder.display().to_string();
                                let _ = write_option(&root_em.join("launcher.ini"), "extra_mods_dir", &val);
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
                IpcCmd::PickRuntimeDir { title } => {
                    let title = title.filter(|t| !t.trim().is_empty()).unwrap_or_else(|| "Folder with all components".to_string());
                    if let Some(folder) = rfd::FileDialog::new().set_title(title).pick_folder() {
                        let picked = folder.display().to_string();
                        let opts_path = root_ipc.join("launcher.ini");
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
                    let opts_path = root_ipc.join("launcher.ini");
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
                    let cache_dir = resolve_cache_dir(&root_ipc, &read_options(&root_ipc.join("launcher.ini")));
                    let _ = fs::remove_dir_all(cache_dir.join("shaders"));
                    let _ = fs::remove_dir_all(cache_dir.join("dxcache"));
                    send_js(&proxy_ipc, "window.__onLaunchState('idle', 'Shader cache cleared')".to_string());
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
                IpcCmd::InstallUpdate { url, fallback_url, asset_name, checksums_url, fallback_checksums_url, sha256 } => {
                    spawn_install_update(&root_ipc, &proxy_ipc, url, fallback_url, asset_name, checksums_url, fallback_checksums_url, sha256);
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
                    let preset = read_options(&root_sh.join("launcher.ini"))
                        .get("launcher_preset")
                        .cloned();

                    send_js(
                        &proxy_sh,
                        "window.__onLaunchState('running', 'Preparing shaders...')".to_string(),
                    );

                    thread::spawn(move || {
                        let progress = std::env::temp_dir().join("tachyon-precompile-progress.txt");
                        let _ = fs::remove_file(&progress);
                        let opts = read_options(&root_sh.join("launcher.ini"));
                        let larp_exe = resolve_larp_exe(&root_sh, &opts);
                        let cache_dir = resolve_cache_dir(&root_sh, &opts);
                        let (game_dir, game_ok) = read_game_dir(&root_sh);
                        let ok = if !game_ok || game_dir.is_empty() {
                            if let Ok(js) = serde_json::to_string("Select the game folder first") {
                                send_js(&proxy_sh, format!("window.__onLaunchState('error', {js})"));
                            }
                            false
                        } else {
                            let _ = fs::create_dir_all(&cache_dir);
                            send_js(&proxy_sh, "window.__onLaunchState('running', 'Translating shaders...')".to_string());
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
                                                    send_js(&proxy_sh, "window.__onLaunchState('idle', 'Stopped')".to_string());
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
                                                    format!("Translate exited with code {code}")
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
                                    if let Ok(js) = serde_json::to_string(&format!("Translate failed: {e}")) {
                                        send_js(&proxy_sh, format!("window.__onLaunchState('error', {js})"));
                                    }
                                    false
                                }
                            }
                        };

                        if ok && play_after {
                            if let Some(p) = normalize_launch_profile(preset.as_deref()) {
                                apply_preset(&root_sh, &p);
                            }
                            let mut opts_sh = read_options(&root_sh.join("launcher.ini"));
                            let minimize_on_play = opts_sh.get("auto_minimize").is_some_and(|v| v == "on");
                            if minimize_on_play {
                                let _ = proxy_sh.send_event(UserEvent::Minimize);
                            }
                            send_js(&proxy_sh, "window.__onLaunchState('running', 'Starting game...')".to_string());
                            let data_dir_sh = resolve_data_dir(&root_sh, &opts_sh);
                            let pdir_sh_dir = find_profile_dir(&data_dir_sh);
                            let pre_settings_sh = pdir_sh_dir
                                .as_ref()
                                .map(|p| read_options_raw(&p.join("settings.ini")))
                                .unwrap_or_default();
                            let pre_style_sh = pdir_sh_dir
                                .as_ref()
                                .map(|p| read_options_raw(&p.join("menu_style.ini")))
                                .unwrap_or_default();
                            let pdir_sh = pdir_sh_dir.as_ref().map(|p| p.join("settings.ini"));
                            let exe_sh = resolve_larp_exe(&root_sh, &opts_sh);
                            let series_s = opts_sh.get("_console").is_some_and(|v| v == "s");
                            match native_launch::spawn_game_native(
                                &root_sh,
                                &opts_sh,
                                &data_dir_sh,
                                pdir_sh.as_deref(),
                                &exe_sh,
                                series_s,
                            ) {
                                Ok((mut child, log_p, err_p)) => {
                                    wait_for_game(&mut child, &root_sh, &proxy_sh);
                                    if let Ok(err_txt) = fs::read_to_string(&err_p)
                                        && !err_txt.is_empty()
                                    {
                                        use std::io::Write;
                                        if let Ok(mut f) = fs::OpenOptions::new().append(true).open(&log_p) {
                                            let _ = f.write_all(err_txt.as_bytes());
                                        }
                                    }
                                    let _ = fs::remove_file(&err_p);
                                    note_game_exit_changes(&root_sh, &data_dir_sh, &pre_settings_sh, &pre_style_sh);
                                    let payload = build_init_payload(&root_sh);
                                    if let Ok(json) = serde_json::to_string(&payload) {
                                        send_js(&proxy_sh, format!("window.__onInit({json})"));
                                    }
                                }
                                Err(e) => {
                                    if let Ok(js_msg) = serde_json::to_string(&format!("Launch failed: {e}")) {
                                        send_js(&proxy_sh, format!("window.__onLaunchState('error', {js_msg})"));
                                    }
                                }
                            }
                        }

                        *launching_done.lock().unwrap() = false;
                        if ok {
                            let (sf, sb) = dir_stats(&cache_dir.join("shaders"));
                            let smb = sb as f64 / (1024.0 * 1024.0);
                            send_js(&proxy_sh, format!("window.__onShadersDone({{\"shader_files\":{sf},\"shader_mb\":{smb:.2}}})"));
                            send_js(&proxy_sh, "window.__onLaunchState('idle', 'Shaders ready')".to_string());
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
                    send_js(&proxy_ipc, "window.__onLaunchState('idle', 'Stopped')".to_string());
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
                    let minimize_on_play = read_options(&root_play.join("launcher.ini"))
                        .get("auto_minimize")
                        .is_some_and(|v| v == "on");
                    send_js(
                        &proxy_play,
                        "window.__onLaunchState('checking', 'Checking files and shaders...')".to_string(),
                    );

                    thread::spawn(move || {
                        let opts_path = root_play.join("launcher.ini");
                        let mut pre_opts = read_options(&opts_path);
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
                        let series_s = pre_opts.get("_console").is_some_and(|v| v == "s");
                        let exe_play = resolve_larp_exe(&root_play, &pre_opts);
                        let settings_path_play = pdir_play.as_ref().map(|p| p.join("settings.ini"));
                        if minimize_on_play {
                            let _ = proxy_play.send_event(UserEvent::Minimize);
                        }

                        match native_launch::spawn_game_native(
                            &root_play,
                            &pre_opts,
                            &data_dir_play,
                            settings_path_play.as_deref(),
                            &exe_play,
                            series_s,
                        ) {
                            Ok((mut child, log_p, err_p)) => {
                                *pid_play.lock().unwrap() = Some(child.id());
                                send_js(&proxy_play, "window.__onLaunchState('running', 'Game launched')".to_string());
                                wait_for_game(&mut child, &root_play, &proxy_play);
                                if let Ok(err_txt) = fs::read_to_string(&err_p)
                                    && !err_txt.is_empty()
                                {
                                    use std::io::Write;
                                    if let Ok(mut f) = fs::OpenOptions::new().append(true).open(&log_p) {
                                        let _ = f.write_all(err_txt.as_bytes());
                                    }
                                }
                                let _ = fs::remove_file(&err_p);
                            }
                            Err(e) => {
                                if let Ok(js_msg) = serde_json::to_string(&format!("Launch failed: {e}")) {
                                    send_js(&proxy_play, format!("window.__onLaunchState('error', {js_msg})"));
                                }
                            }
                        }
                        *pid_play.lock().unwrap() = None;
                        *launching_done.lock().unwrap() = false;
                        note_game_exit_changes(&root_play, &data_dir_play, &pre_settings, &pre_style);
                        let payload = build_init_payload(&root_play);
                        if let Ok(json) = serde_json::to_string(&payload) {
                            send_js(&proxy_play, format!("window.__onInit({json})"));
                        }
                        send_js(&proxy_play, "window.__onLaunchState('idle', '')".to_string());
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
            Event::WindowEvent {
                event: WindowEvent::Focused(true),
                ..
            } => {
                // F10 edits settings.ini while the game runs, with the
                // launcher minimized. Rebuild from disk when it gets focus
                // again so the controls show what the game actually saved.
                let payload = build_init_payload(&root);
                if let Ok(json) = serde_json::to_string(&payload) {
                    let _ = webview.evaluate_script(&format!("window.__onInit({json})"));
                }
            }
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

#[cfg(test)]
mod saves_tests {
    use super::*;

    #[test]
    fn ps5_pro_detail_has_graphics_upgrade() {
        let value = |key: &str| PS5_PRO_DETAIL.iter().find(|(k, _)| *k == key).map(|(_, v)| *v);
        assert_eq!(value("reflection_quality"), Some("ultra"));
        assert_eq!(value("full_reflections"), Some("on"));
        assert_eq!(value("volumetrics_quality"), Some("high"));
        assert_eq!(value("texture_streaming_quality"), Some("high"));
        assert_eq!(value("ped_max_texture_quality"), Some("ultra"));
        assert_eq!(value("ped_prop_max_texture_quality"), Some("ultra"));
        assert_eq!(value("weapon_max_texture_quality"), Some("high"));
        assert_eq!(value("vrs_enabled"), Some("off"));
    }

    #[test]
    fn copy_saves_only_skips_configs_and_presets_and_copies_saves() {
        let base = std::env::temp_dir().join(format!("tachyon-saves-copy-{}", std::process::id()));
        let _ = fs::remove_dir_all(&base);
        let src = base.join("src");
        let dst = base.join("dst");
        fs::create_dir_all(src.join("Profile0").join("presets")).unwrap();
        fs::write(src.join("Profile0").join("settings.ini"), "gamma = 15\n").unwrap();
        fs::write(src.join("Profile0").join("menu_style.ini"), "vsync = on\n").unwrap();
        fs::write(src.join("Profile0").join("presets").join("p.json"), "{}").unwrap();
        fs::write(src.join("Profile0").join("SGTA60000"), "save-data").unwrap();

        copy_saves_only(&src, &dst).unwrap();

        assert_eq!(fs::read_to_string(dst.join("Profile0").join("SGTA60000")).unwrap(), "save-data");
        assert!(!dst.join("Profile0").join("settings.ini").exists());
        assert!(!dst.join("Profile0").join("menu_style.ini").exists());
        assert!(!dst.join("Profile0").join("presets").exists());
        let _ = fs::remove_dir_all(&base);
    }

    #[test]
    fn remove_saves_only_preserves_configs_and_presets() {
        let base = std::env::temp_dir().join(format!("tachyon-saves-rm-{}", std::process::id()));
        let _ = fs::remove_dir_all(&base);
        let dir = base.join("data");
        fs::create_dir_all(dir.join("Profile0").join("presets")).unwrap();
        fs::write(dir.join("Profile0").join("settings.ini"), "gamma = 15\n").unwrap();
        fs::write(dir.join("Profile0").join("presets").join("p.json"), "{}").unwrap();
        fs::write(dir.join("Profile0").join("SGTA60000"), "old-save").unwrap();

        remove_saves_only(&dir).unwrap();

        assert!(!dir.join("Profile0").join("SGTA60000").exists());
        assert!(dir.join("Profile0").join("settings.ini").is_file());
        assert!(dir.join("Profile0").join("presets").join("p.json").is_file());
        let _ = fs::remove_dir_all(&base);
    }

    #[test]
    fn parses_sha256sums_for_asset_matches_standard_and_star_lines() {
        let sums = "\
# comment
0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef  other.zip
fedcba9876543210fedcba9876543210fedcba9876543210fedcba9876543210 *dist/TachyonLauncher.zip
";
        assert_eq!(
            parse_sha256sums_for_asset(sums, "TachyonLauncher.zip").as_deref(),
            Some("fedcba9876543210fedcba9876543210fedcba9876543210fedcba9876543210")
        );
        assert_eq!(parse_sha256sums_for_asset(sums, "missing.zip"), None);
    }

    #[test]
    fn legacy_options_ini_is_migrated_and_removed() {
        let base = std::env::temp_dir().join(format!("tachyon-legacy-options-{}", std::process::id()));
        let _ = fs::remove_dir_all(&base);
        fs::create_dir_all(&base).unwrap();
        fs::write(
            base.join("options.ini"),
            "launcher_preset = custom\nextra_mods_dir = D:\\mods\nframe_rate = 60\ndisplay_mode = windowed\n",
        )
        .unwrap();

        migrate_legacy_game_options(&base);

        assert!(!base.join("options.ini").exists());
        let launcher = read_options_raw(&base.join("launcher.ini"));
        assert_eq!(launcher.get("launcher_preset").map(String::as_str), Some("custom"));
        assert_eq!(launcher.get("extra_mods_dir").map(String::as_str), Some("D:\\mods"));
        assert!(!launcher.contains_key("frame_rate"));
        assert!(!launcher.contains_key("display_mode"));
        let prof = base.join("data").join("7952987A");
        assert_eq!(
            read_options_raw(&prof.join("settings.ini")).get("frame_rate").map(String::as_str),
            Some("60")
        );
        assert_eq!(
            read_options_raw(&prof.join("settings.ini")).get("display_mode").map(String::as_str),
            Some("windowed")
        );
        let _ = fs::remove_dir_all(&base);
    }

    #[test]
    fn newer_legacy_options_are_preserved_over_older_canonical_files() {
        let base = std::env::temp_dir().join(format!("tachyon-legacy-newer-{}", std::process::id()));
        let _ = fs::remove_dir_all(&base);
        let prof = base.join("data").join("7952987A");
        fs::create_dir_all(&prof).unwrap();
        fs::write(prof.join("settings.ini"), "frame_rate = 30\n").unwrap();
        fs::write(prof.join("menu_style.ini"), "display_mode = windowed\n").unwrap();
        std::thread::sleep(std::time::Duration::from_millis(20));
        fs::write(
            base.join("options.ini"),
            "frame_rate = 60\ndisplay_mode = borderless\npanel_opacity = 40\nlauncher_preset = custom\n",
        )
        .unwrap();

        migrate_legacy_game_options(&base);

        assert!(!base.join("options.ini").exists());
        assert_eq!(
            read_options_raw(&prof.join("settings.ini")).get("frame_rate").map(String::as_str),
            Some("60")
        );
        let settings = read_options_raw(&prof.join("settings.ini"));
        assert_eq!(settings.get("display_mode").map(String::as_str), Some("borderless"));
        let style = read_options_raw(&prof.join("menu_style.ini"));
        assert_eq!(style.get("panel_opacity").map(String::as_str), Some("40"));
        assert_eq!(
            read_options_raw(&base.join("launcher.ini")).get("launcher_preset").map(String::as_str),
            Some("custom")
        );
        let _ = fs::remove_dir_all(&base);
    }

    #[test]
    fn canonical_game_settings_drive_launcher_options() {
        let base = std::env::temp_dir().join(format!("tachyon-sync-test-{}", std::process::id()));
        let _ = fs::remove_dir_all(&base);
        let data = base.join("data");
        let prof = data.join("7952987A");
        fs::create_dir_all(&prof).unwrap();
        fs::write(
            base.join("launcher.ini"),
            "\
display_mode = windowed
frame_rate = 30
upscaler = fsr
perf_overlay = off
resolution = 1080p
color_filter = 0%
frame_warp_reach = 1.0
dark_edges = off
heat_haze = off
hdr_tonemap = default
mfg_unlocker = off
prompts = xbox
stream_budget = 2048
card_budget = 4096
",
        )
        .unwrap();
        std::thread::sleep(std::time::Duration::from_millis(20));
        fs::write(
            prof.join("settings.ini"),
            "\
frame_rate = 60
upscaler = dlss-rr
hdr_peak_nits = 1000
resolution = 1440p
color_filter = 50%
frame_warp_reach = 2.0
crowd_density = 100%
traffic_density = 100%
",
        )
        .unwrap();
        fs::write(data.join("settings.ini"), "crowd_density = 0%\ntraffic_density = 0%\n").unwrap();
        fs::write(
            prof.join("menu_style.ini"),
            "\
display_mode = borderless
perf_overlay = mini
hide_pipeline_banner = on
dark_edges = on
heat_haze = on
hdr_tonemap = renodrt
mfg_unlocker = on
prompts = keys
stream_budget = 4096
card_budget = 8192
",
        )
        .unwrap();

        migrate_legacy_game_options(&base);
        let raw = read_options_raw(&base.join("launcher.ini"));
        assert!(!raw.contains_key("frame_rate"), "game key left in launcher.ini");
        assert!(!raw.contains_key("display_mode"), "game key left in launcher.ini");
        let opts = read_options(&base.join("launcher.ini"));

        for (k, expected) in [
            ("display_mode", "borderless"),
            ("frame_rate", "60"),
            ("upscaler", "dlss"),
            ("ray_reconstruction", "on"),
            ("perf_overlay", "small"),
            ("hide_pipeline_banner", "on"),
            ("resolution", "1440p"),
            ("color_filter", "50%"),
            ("frame_warp_reach", "2.0"),
            ("dark_edges", "on"),
            ("heat_haze", "on"),
            ("hdr_tonemap", "renodrt"),
            ("mfg_unlocker", "on"),
            ("prompts", "keys"),
            ("stream_budget", "4096"),
            ("card_budget", "8192"),
            ("crowd_density", "100%"),
            ("traffic_density", "100%"),
        ] {
            assert_eq!(opts.get(k).map(String::as_str), Some(expected), "opts[{k}]");
        }

        let saved = read_options(&base.join("launcher.ini"));
        for (k, expected) in [
            ("display_mode", "borderless"),
            ("frame_rate", "60"),
            ("dark_edges", "on"),
            ("heat_haze", "on"),
            ("hdr_tonemap", "renodrt"),
            ("mfg_unlocker", "on"),
            ("prompts", "keys"),
            ("stream_budget", "4096"),
            ("card_budget", "8192"),
            ("resolution", "1440p"),
            ("color_filter", "50%"),
            ("frame_warp_reach", "2.0"),
            ("crowd_density", "100%"),
            ("traffic_density", "100%"),
        ] {
            assert_eq!(saved.get(k).map(String::as_str), Some(expected), "saved[{k}]");
        }

        // Once settings.ini owns Window mode, a stale legacy launcher.ini
        // choice does not override the canonical setting.
        let _ = fs::remove_file(prof.join("menu_style.ini"));
        fs::write(base.join("launcher.ini"), "display_mode = windowed\n").unwrap();
        migrate_legacy_game_options(&base);
        let opts_mig = read_options(&base.join("launcher.ini"));
        let migrated_settings = read_options_raw(&prof.join("settings.ini"));
        assert_eq!(migrated_settings.get("display_mode").map(String::as_str), Some("borderless"));
        assert_eq!(opts_mig.get("display_mode").map(String::as_str), Some("borderless"));

        // Clean profile (no data/<id> directory yet) also migrates display_mode = windowed.
        let clean_base = std::env::temp_dir().join(format!("tachyon-sync-clean-{}", std::process::id()));
        let _ = fs::remove_dir_all(&clean_base);
        fs::create_dir_all(&clean_base).unwrap();
        fs::write(clean_base.join("launcher.ini"), "display_mode = windowed\n").unwrap();
        migrate_legacy_game_options(&clean_base);
        let _opts_clean = read_options(&clean_base.join("launcher.ini"));
        let clean_settings = read_options_raw(&clean_base.join("data").join("7952987A").join("settings.ini"));
        assert_eq!(clean_settings.get("display_mode").map(String::as_str), Some("windowed"));
        let _ = fs::remove_dir_all(&clean_base);

        // Reset in F10 (key removed from newer menu_style.ini) resets launcher.ini to default,
        // while ds_triggers and monitor mirror back from F10.
        std::thread::sleep(std::time::Duration::from_millis(20));
        fs::write(
            prof.join("menu_style.ini"),
            "perf_overlay = full\nds_triggers = 0\nmonitor = 2\n",
        )
        .unwrap();
        let settings_reset = read_options_raw(&prof.join("settings.ini"));
        let settings_reset = settings_reset
            .iter()
            .filter(|(k, _)| k.as_str() != "display_mode")
            .map(|(k, v)| format!("{k} = {v}\n"))
            .collect::<String>();
        fs::write(prof.join("settings.ini"), settings_reset).unwrap();
        let opts_rst = read_options(&base.join("launcher.ini"));
        assert_eq!(opts_rst.get("display_mode"), None);
        assert_eq!(opts_rst.get("perf_overlay").map(String::as_str), Some("full"));
        assert_eq!(opts_rst.get("ds_triggers").map(String::as_str), Some("0"));
        assert_eq!(opts_rst.get("monitor").map(String::as_str), Some("2"));

        let _ = fs::remove_dir_all(&base);
    }

    #[test]
    fn game_settings_are_written_to_canonical_files_not_options_ini() {
        let base = std::env::temp_dir().join(format!("tachyon-canonical-write-{}", std::process::id()));
        let _ = fs::remove_dir_all(&base);
        fs::create_dir_all(&base).unwrap();
        let options = base.join("launcher.ini");
        fs::write(&options, "launcher_preset = custom\n").unwrap();

        write_option(&options, "frame_rate", "60").unwrap();
        write_option(&options, "display_mode", "windowed").unwrap();
        write_option(&options, "view_distance", "0.75").unwrap();

        let raw = read_options_raw(&options);
        assert_eq!(raw.get("launcher_preset").map(String::as_str), Some("custom"));
        assert!(!raw.contains_key("frame_rate"));
        assert!(!raw.contains_key("display_mode"));
        assert!(!raw.contains_key("view_distance"));
        let prof = base.join("data").join("7952987A");
        let settings = read_options_raw(&prof.join("settings.ini"));
        assert_eq!(settings.get("frame_rate").map(String::as_str), Some("60"));
        assert_eq!(settings.get("lod_scale").map(String::as_str), Some("0.75"));
        let settings = read_options_raw(&prof.join("settings.ini"));
        assert_eq!(settings.get("display_mode").map(String::as_str), Some("windowed"));
        let effective = read_options(&options);
        assert_eq!(effective.get("view_distance").map(String::as_str), Some("0.75"));
        assert_eq!(effective.get("display_mode").map(String::as_str), Some("windowed"));
        let _ = fs::remove_dir_all(&base);
    }

    #[test]
    fn every_game_and_style_key_reads_the_canonical_profile_value() {
        let base = std::env::temp_dir().join(format!("tachyon-all-read-sync-{}", std::process::id()));
        let _ = fs::remove_dir_all(&base);
        let data = base.join("data");
        let prof = data.join("7952987A");
        fs::create_dir_all(&prof).unwrap();

        let mut stale = String::from("launcher_preset = custom\n");
        for &k in GAME_SETTINGS_KEYS.iter().chain(STYLE_SYNC_KEYS) {
            stale.push_str(&format!("{k} = stale-{k}\n"));
        }
        fs::write(base.join("launcher.ini"), stale).unwrap();
        let legacy: String = GAME_SETTINGS_KEYS.iter().map(|k| format!("{k} = legacy-{k}\n")).collect();
        fs::write(data.join("settings.ini"), legacy).unwrap();
        let game: String = GAME_SETTINGS_KEYS.iter().map(|k| format!("{k} = game-{k}\n")).collect();
        fs::write(prof.join("settings.ini"), game).unwrap();
        let style: String = STYLE_SYNC_KEYS.iter().map(|k| format!("{k} = style-{k}\n")).collect();
        fs::write(prof.join("menu_style.ini"), style).unwrap();

        let options = read_options(&base.join("launcher.ini"));
        for &k in GAME_SETTINGS_KEYS {
            if STYLE_SYNC_KEYS.contains(&k) {
                continue;
            }
            let want = format!("game-{k}");
            assert_eq!(options.get(k).map(String::as_str), Some(want.as_str()), "game key {k}");
        }
        for &k in STYLE_SYNC_KEYS {
            let want = format!("style-{k}");
            assert_eq!(options.get(k).map(String::as_str), Some(want.as_str()), "style key {k}");
        }
        let _ = fs::remove_dir_all(&base);
    }

    #[test]
    fn every_game_and_style_key_writes_to_its_canonical_profile_file() {
        let base = std::env::temp_dir().join(format!("tachyon-all-write-sync-{}", std::process::id()));
        let _ = fs::remove_dir_all(&base);
        fs::create_dir_all(&base).unwrap();
        let options = base.join("launcher.ini");
        fs::write(&options, "launcher_preset = custom\n").unwrap();

        for &k in GAME_SETTINGS_KEYS {
            write_option(&options, k, &format!("game-{k}")).unwrap();
        }
        for &k in STYLE_SYNC_KEYS {
            write_option(&options, k, &format!("style-{k}")).unwrap();
        }
        let raw = read_options_raw(&options);
        for &k in GAME_SETTINGS_KEYS.iter().chain(STYLE_SYNC_KEYS) {
            assert!(!raw.contains_key(k), "{k} leaked into launcher.ini");
        }
        assert_eq!(raw.get("launcher_preset").map(String::as_str), Some("custom"));

        let prof = base.join("data").join("7952987A");
        let settings = read_options_raw(&prof.join("settings.ini"));
        let style = read_options_raw(&prof.join("menu_style.ini"));
        for &k in GAME_SETTINGS_KEYS {
            let want = if STYLE_SYNC_KEYS.contains(&k) {
                format!("style-{k}")
            } else {
                format!("game-{k}")
            };
            assert_eq!(settings.get(k).map(String::as_str), Some(want.as_str()), "settings key {k}");
        }
        for &k in STYLE_SYNC_KEYS {
            let want = format!("style-{k}");
            assert_eq!(style.get(k).map(String::as_str), Some(want.as_str()), "style key {k}");
        }
        let effective = read_options(&options);
        for &k in GAME_SETTINGS_KEYS.iter().chain(STYLE_SYNC_KEYS) {
            let want = if STYLE_SYNC_KEYS.contains(&k) {
                format!("style-{k}")
            } else {
                format!("game-{k}")
            };
            assert_eq!(effective.get(k).map(String::as_str), Some(want.as_str()), "effective key {k}");
        }
        let _ = fs::remove_dir_all(&base);
    }

    #[test]
    fn legacy_movie_modes_collapse_to_one_on_off_setting() {
        for (stored, expected) in [
            ("on", Some("on")),
            ("ON", Some("on")),
            ("once", Some("on")),
            ("intro", Some("on")),
            ("all", Some("on")),
            ("off", Some("off")),
            ("unknown-mode", None),
        ] {
            assert_eq!(normalized_movies(stored), expected, "{stored}");
        }
        let base = std::env::temp_dir().join(format!("tachyon-movies-read-{}", std::process::id()));
        let _ = fs::remove_dir_all(&base);
        fs::create_dir_all(&base).unwrap();
        let path = base.join("launcher.ini");
        for (stored, expected) in [("once", "on"), ("intro", "on"), ("all", "on"), ("off", "off"), ("on", "on")] {
            fs::write(&path, format!("movies = {stored}\n")).unwrap();
            assert_eq!(read_options(&path).get("movies").map(String::as_str), Some(expected), "{stored}");
        }
        let _ = fs::remove_dir_all(&base);
    }

    #[test]
    fn hardware_preset_thresholds_follow_vram_and_unknown_is_balanced() {
        for (vram, expected) in [
            (0.0, "balanced"),
            (-1.0, "balanced"),
            (f64::NAN, "balanced"),
            (0.5, "max-fps"),
            (6.99, "max-fps"),
            (7.0, "performance"),
            (10.99, "performance"),
            (11.0, "balanced"),
            (14.99, "balanced"),
            (15.0, "quality"),
            (24.0, "quality"),
        ] {
            assert_eq!(recommended_preset_for_hw(vram), expected, "{vram}");
        }
    }

    #[test]
    fn a_clean_install_applies_its_hardware_preset_to_the_canonical_profile() {
        let base = std::env::temp_dir().join(format!("tachyon-first-run-preset-{}", std::process::id()));
        let _ = fs::remove_dir_all(&base);
        fs::create_dir_all(&base).unwrap();
        let mut opts = read_options(&base.join("launcher.ini"));
        let chosen = apply_initial_preset(
            &base,
            &mut opts,
            "NVIDIA GeForce RTX 4090",
            24.0,
        );
        assert_eq!(chosen, Some("quality"));
        assert_eq!(opts.get("launcher_preset").map(String::as_str), Some("quality"));
        assert_eq!(opts.get("console_profile").map(String::as_str), Some("series-x"));
        assert_eq!(opts.get("upscaler").map(String::as_str), Some("dlss"));
        assert_eq!(opts.get("upscaler_mode").map(String::as_str), Some("quality"));
        assert_eq!(opts.get("texture_detail").map(String::as_str), Some("full"));
        assert_eq!(opts.get("view_distance").map(String::as_str), Some("1.00"));
        assert_eq!(opts.get("crowd_density").map(String::as_str), Some("100%"));
        assert_eq!(opts.get("frame_generation").map(String::as_str), Some("2x"));
        let profile = base.join("data").join("7952987A").join("settings.ini");
        let saved = read_options_raw(&profile);
        assert_eq!(saved.get("upscaler_mode").map(String::as_str), Some("quality"));
        assert_eq!(saved.get("crowd_density").map(String::as_str), Some("100%"));
        assert!(!base.join("data").join("settings.ini").exists(), "no legacy root settings file");
        let _ = fs::remove_dir_all(&base);
    }

    #[test]
    fn hardware_preset_chooses_fsr_on_amd_and_never_overrides_custom() {
        let amd = std::env::temp_dir().join(format!("tachyon-first-run-amd-{}", std::process::id()));
        let _ = fs::remove_dir_all(&amd);
        fs::create_dir_all(&amd).unwrap();
        let mut opts = read_options(&amd.join("launcher.ini"));
        assert_eq!(
            apply_initial_preset(&amd, &mut opts, "AMD Radeon RX 7900 XTX", 24.0),
            Some("quality")
        );
        assert_eq!(opts.get("upscaler").map(String::as_str), Some("fsr"));
        assert_eq!(opts.get("frame_generator").map(String::as_str), Some("fsr"));
        let _ = fs::remove_dir_all(&amd);

        let base = std::env::temp_dir().join(format!("tachyon-first-run-custom-{}", std::process::id()));
        let _ = fs::remove_dir_all(&base);
        let profile = base.join("data").join("7952987A");
        fs::create_dir_all(&profile).unwrap();
        fs::write(
            base.join("launcher.ini"),
            "launcher_preset = custom\nconsole_profile = series-s\n_console = s\n",
        )
        .unwrap();
        fs::write(
            profile.join("settings.ini"),
            "upscaler = fsr\nupscaler_mode = performance\ncrowd_density = 25%\n",
        )
        .unwrap();
        let before = fs::read_to_string(profile.join("settings.ini")).unwrap();
        let mut opts = read_options(&base.join("launcher.ini"));
        assert_eq!(apply_initial_preset(&base, &mut opts, "NVIDIA GeForce RTX 4090", 24.0), None);
        assert_eq!(opts.get("launcher_preset").map(String::as_str), Some("custom"));
        assert_eq!(opts.get("console_profile").map(String::as_str), Some("series-s"));
        assert_eq!(opts.get("upscaler").map(String::as_str), Some("fsr"));
        assert_eq!(opts.get("upscaler_mode").map(String::as_str), Some("performance"));
        assert_eq!(opts.get("crowd_density").map(String::as_str), Some("25%"));
        assert_eq!(fs::read_to_string(profile.join("settings.ini")).unwrap(), before);
        assert_eq!(
            read_options_raw(&base.join("launcher.ini")).get("launcher_preset").map(String::as_str),
            Some("custom")
        );
        let _ = fs::remove_dir_all(&base);
    }

    #[test]
    fn user_presets_round_trip_every_managed_setting_and_keep_personal_ones() {
        let base = std::env::temp_dir().join(format!("tachyon-user-preset-roundtrip-{}", std::process::id()));
        let _ = fs::remove_dir_all(&base);
        let profile = base.join("data").join("7952987A");
        fs::create_dir_all(&profile).unwrap();
        let opts_path = base.join("launcher.ini");
        let settings_path = profile.join("settings.ini");
        let style_path = profile.join("menu_style.ini");

        fs::write(
            &opts_path,
            "launcher_preset = custom\nconsole_profile = series-s\n_console = s\ncpu_cores = fast\ncompile_threads = 7\ndlss_int8 = int8\nresolution = 1440p\ndisplay_mode = windowed\nperf_overlay = small\nlauncher_language = ru\nauto_minimize = off\n",
        )
        .unwrap();
        let mut settings = String::new();
        for &k in GAME_SETTINGS_KEYS {
            let value = match k {
                "language" => "ru".to_string(),
                "first_person" => "on".to_string(),
                _ => format!("preset-{k}"),
            };
            settings.push_str(&format!("{k} = {value}\n"));
        }
        settings.push_str("upscaler = preset-upscaler\n");
        fs::write(&settings_path, settings).unwrap();
        let mut style = String::new();
        for &k in STYLE_SYNC_KEYS {
            let value = if is_non_preset_option_key(k) {
                format!("user-style-{k}")
            } else {
                format!("style-{k}")
            };
            style.push_str(&format!("{k} = {value}\n"));
        }
        style.push_str("perf_overlay = mini\n");
        fs::write(&style_path, style).unwrap();

        let expected = read_options(&opts_path);
        let saved_game = read_options_raw(&settings_path);
        let id = save_user_preset(&base, "Every managed setting", None).expect("preset saved");
        let preset: UserPresetFile = serde_json::from_str(
            &fs::read_to_string(user_presets_dir(&base).join(format!("{id}.json"))).unwrap(),
        )
        .unwrap();
        assert_eq!(preset.console_profile, "series-s");
        for &k in GAME_SETTINGS_KEYS {
            if is_non_preset_option_key(k) {
                assert!(!preset.settings.contains_key(k), "personal setting {k} saved in preset");
            } else {
                assert_eq!(
                    preset.settings.get(k).map(String::as_str),
                    saved_game.get(k).map(String::as_str),
                    "preset setting {k}"
                );
            }
        }
        assert_eq!(
            preset.settings.get("upscaler").map(String::as_str),
            Some("preset-upscaler")
        );
        for &k in STYLE_SYNC_KEYS {
            if is_non_preset_option_key(k) {
                assert!(!preset.options.contains_key(k), "personal option {k} saved in preset");
            } else {
                assert_eq!(
                    preset.options.get(k).map(String::as_str),
                    expected.get(k).map(String::as_str),
                    "preset option {k}"
                );
            }
        }
        for &(k, want) in &[
            ("cpu_cores", "fast"),
            ("compile_threads", "7"),
            ("dlss_int8", "int8"),
            ("resolution", "preset-resolution"),
            ("display_mode", "preset-display_mode"),
            ("perf_overlay", "small"),
            ("rr_mode", "preset-rr_mode"),
            ("hdr_vignette", "preset-hdr_vignette"),
            ("shadow_smoothing", "preset-shadow_smoothing"),
        ] {
            assert_eq!(preset.options.get(k).map(String::as_str), Some(want), "launcher key {k}");
        }
        // An older preset can carry personal keys that new saves omit. Applying
        // it must not overwrite the current user's language, first person or movies.
        let preset_path = user_presets_dir(&base).join(format!("{id}.json"));
        let mut legacy = preset;
        legacy.settings.insert("language".into(), "ru".into());
        legacy.settings.insert("first_person".into(), "on".into());
        legacy.options.insert("movies".into(), "off".into());
        legacy.options.insert("launcher_language".into(), "ru".into());
        fs::write(&preset_path, serde_json::to_string(&legacy).unwrap()).unwrap();

        let mut mutated = String::new();
        for &k in GAME_SETTINGS_KEYS {
            let value = match k {
                "language" => "en".to_string(),
                "first_person" => "off".to_string(),
                _ => format!("mutated-{k}"),
            };
            mutated.push_str(&format!("{k} = {value}\n"));
        }
        mutated.push_str("upscaler = mutated-upscaler\n");
        fs::write(&settings_path, mutated).unwrap();
        let mut mutated_style: String =
            STYLE_SYNC_KEYS.iter().map(|k| format!("{k} = mutated-style-{k}\n")).collect();
        mutated_style.push_str("perf_overlay = full\n");
        fs::write(&style_path, mutated_style).unwrap();
        fs::write(
            &opts_path,
            "launcher_preset = custom\nconsole_profile = series-x\n_console = x\ncpu_cores = slow\ncompile_threads = 1\ndlss_int8 = off\nresolution = 1080p\ndisplay_mode = fullscreen\nperf_overlay = off\nlauncher_language = en\nauto_minimize = on\n",
        )
        .unwrap();

        apply_user_preset(&base, &id);
        let after = read_options(&opts_path);
        for &k in GAME_SETTINGS_KEYS {
            if is_non_preset_option_key(k) {
                let want = if k == "language" { "en" } else { "off" };
                assert_eq!(after.get(k).map(String::as_str), Some(want), "personal key {k} changed");
            } else {
                assert_eq!(after.get(k).map(String::as_str), expected.get(k).map(String::as_str), "restored key {k}");
            }
        }
        for &k in STYLE_SYNC_KEYS {
            if is_non_preset_option_key(k) {
                let want = format!("mutated-style-{k}");
                assert_eq!(
                    after.get(k).map(String::as_str),
                    Some(want.as_str()),
                    "personal style key {k} changed"
                );
            } else {
                assert_eq!(after.get(k).map(String::as_str), expected.get(k).map(String::as_str), "restored style key {k}");
            }
        }
        assert_eq!(
            after.get("launcher_preset").map(String::as_str),
            Some(format!("user:{id}").as_str())
        );
        for &(k, want) in &[
            ("console_profile", "series-s"),
            ("cpu_cores", "fast"),
            ("compile_threads", "7"),
            ("dlss_int8", "int8"),
            ("resolution", "preset-resolution"),
            ("display_mode", "preset-display_mode"),
            ("perf_overlay", "small"),
            ("launcher_language", "en"),
            ("auto_minimize", "on"),
            ("rr_mode", "preset-rr_mode"),
            ("hdr_vignette", "preset-hdr_vignette"),
            ("shadow_smoothing", "preset-shadow_smoothing"),
        ] {
            assert_eq!(after.get(k).map(String::as_str), Some(want), "restored launcher key {k}");
        }
        let _ = fs::remove_dir_all(&base);
    }

    #[test]
    fn native_launch_keys_are_all_accounted_for_in_canonical_settings() {
        let src = include_str!("native_launch.rs");
        let start = src.find("pub(crate) fn build_launch_plan(").unwrap();
        let end = src[start..].find("\n#[cfg(test)]").map(|i| start + i).unwrap_or(src.len());
        let body = &src[start..end];

        const LAUNCHER_ONLY_KEYS: &[&str] = &[
            "low_memory",
            "pipeline_hold",
            "shader_replace",
            "dlss_int8",
            "allow_tearing",
            "rr_rt_blend",
            "streamline",
            "frame_generator",
            "cpu_cores",
            "hdr_auto",
            "hdr_max_nits",
            "cull_first",
            "opt_fast_heap_tables",
            "opt_copy_batch",
            "opt_view_mirror",
            "opt_list_reuse",
            "opt_release_held",
            "owned_addons",
            "fg_target",
            "fg_min_fps",
            "kept_textures",
            "native_mods",
            "extra_mods_dir",
            "bindings_path",
            "gpu_debug",
            "pipeline_wait",
            "compile_threads",
            "shader_loop_limit",
            "amd_leave_out",
            "no_live_quads",
            "heap_first_lane",
            "byte_views",
            "stream_pool_12g",
            "kbm_controls",
            "background_fps",
            "movies",
            "launcher_language",
            "ui_half",
            "weather_fix",
            "upscaler",
            "ray_reconstruction",
            "view_distance",
        ];

        let mut rest = body;
        while let Some(pos) = rest.find("opts.get(\"") {
            let after = &rest[pos + "opts.get(\"".len()..];
            let key = after.split('"').next().unwrap();
            assert!(
                GAME_SETTINGS_KEYS.contains(&key)
                    || STYLE_SYNC_KEYS.contains(&key)
                    || LAUNCHER_ONLY_KEYS.contains(&key),
                "native_launch::build_launch_plan reads opts.get(\"{key}\") which is missing from the canonical settings lists"
            );
            rest = after;
        }
    }

    #[test]
    fn resolve_larp_exe_prefers_root_tachyon_exe_over_legacy_bin() {
        let root = std::env::temp_dir().join(format!("tachyon-launcher-exe-{}", std::process::id()));
        let _ = fs::remove_dir_all(&root);
        fs::create_dir_all(root.join("bin")).unwrap();
        let empty = HashMap::new();

        // Neither exists: defaults to root Tachyon.exe.
        assert_eq!(resolve_larp_exe(&root, &empty), root.join("Tachyon.exe"));

        // Only legacy bin\tachyon.exe exists: falls back to legacy.
        let legacy = root.join("bin").join("tachyon.exe");
        fs::write(&legacy, b"").unwrap();
        assert_eq!(resolve_larp_exe(&root, &empty), legacy);

        // Both exist: prefers root Tachyon.exe.
        let side_by_side = root.join("Tachyon.exe");
        fs::write(&side_by_side, b"").unwrap();
        assert_eq!(resolve_larp_exe(&root, &empty), side_by_side);

        // Explicit override wins over both.
        let custom = root.join("custom.exe");
        let mut opts = HashMap::new();
        opts.insert("larp_exe_path".to_string(), custom.to_string_lossy().into_owned());
        assert_eq!(resolve_larp_exe(&root, &opts), custom);

        let _ = fs::remove_dir_all(&root);
    }

    #[test]
    fn update_checks_gtahub_first_then_github() {
        let endpoints = update_api_endpoints("owner/repo");
        assert_eq!(endpoints[0], "https://git.gtahub.st/api/v1/repos/owner/repo/releases/latest");
        assert_eq!(endpoints[1], "https://api.github.com/repos/owner/repo/releases/latest");
    }

    #[test]
    fn update_accepts_gtahub_per_asset_checksum_file() {
        assert!(is_checksum_asset("tachyon-v26.2.0-win64.zip.sha256"));
        assert!(is_checksum_asset("SHA256SUMS.txt"));
        assert!(!is_checksum_asset("tachyon-v26.2.0-win64.zip"));
    }
}
