use anyhow::{Context, Result, ensure};
use serde::Serialize;
use sha2::{Digest, Sha256};
use std::fs::{self, File};
use std::io::{Cursor, Read};
use std::path::Path;
use std::time::{Duration, Instant};
use zip::ZipArchive;

struct Member {
    name: &'static str,
    in_archive: &'static str,
    sha256: &'static str,
}

impl Member {
    const fn new(name: &'static str, in_archive: &'static str, sha256: &'static str) -> Self {
        Self {
            name,
            in_archive,
            sha256,
        }
    }
}

enum Source {
    Archive {
        url: &'static str,
        pin: Option<&'static str>,
    },
    Files {
        base: &'static str,
    },
}

struct Package {
    id: &'static str,
    title: &'static str,
    detail: &'static str,
    folder: &'static str,
    source: Source,
    members: &'static [Member],
}

const PACKAGES: &[Package] = &[
    Package {
        id: "agility",
        title: "Direct3D 12 Agility SDK 1.620.2",
        detail: "Среда выполнения Direct3D 12.",
        folder: "D3D12",
        source: Source::Archive {
            url: "https://api.nuget.org/v3-flatcontainer/microsoft.direct3d.d3d12/1.620.2/microsoft.direct3d.d3d12.1.620.2.nupkg",
            pin: None,
        },
        members: &[
            Member::new(
                "D3D12Core.dll",
                "build/native/bin/x64/D3D12Core.dll",
                "70A6D47D335B4A15180544C01A35B84474522A369DC582D85FE057313A3AEAA0",
            ),
            Member::new(
                "LICENSE.txt",
                "LICENSE.txt",
                "c30b054818f141f016901bbb6260069bed3bdb0ee30bbad52f389258ec1a50af",
            ),
        ],
    },
    Package {
        id: "sdl",
        title: "SDL3 3.4.20",
        detail: "Окно, ввод и поддержка контроллеров.",
        folder: "",
        source: Source::Archive {
            url: "https://github.com/libsdl-org/SDL/releases/download/release-3.4.20/SDL3-3.4.20-win32-x64.zip",
            pin: None,
        },
        members: &[
            Member::new(
                "SDL3.dll",
                "SDL3.dll",
                "66844F10251CC1C10619ED5D8E4E3224F564900EE6D69BA87D63DE782ADDAE40",
            ),
        ],
    },
    Package {
        id: "dlss",
        title: "NVIDIA DLSS 310.9.16",
        detail: "DLSS масштабирование для GeForce RTX.",
        folder: "dlss",
        source: Source::Files {
            base: "https://github.com/NVIDIA/DLSS/raw/9981c6350dc58c0ce21f024fd65e31e851c31689/lib/Windows_x86_64/rel",
        },
        members: &[Member::new(
            "nvngx_dlss.dll",
            "",
            "d00b5b0ab29c3ca101b70c3a5ecb3a01b7ef33766a3383a28a18623083e6123e",
        )],
    },
    Package {
        id: "dlss-rr",
        title: "NVIDIA DLSS Ray Reconstruction 310.9.16",
        detail: "Снижает шум отражений и освещения на RTX.",
        folder: "dlss",
        source: Source::Files {
            base: "https://github.com/NVIDIA/DLSS/raw/9981c6350dc58c0ce21f024fd65e31e851c31689/lib/Windows_x86_64/rel",
        },
        members: &[Member::new(
            "nvngx_dlssd.dll",
            "",
            "b49435ae346f227feafe7bbe937d88277ea0ee7323975ec06488f377fdb46cee",
        )],
    },
    Package {
        id: "dlss-latewarp",
        title: "NVIDIA Reflex 2 Frame Warp 310.7",
        detail: "Снижает задержку камеры на картах RTX.",
        folder: "dlss",
        source: Source::Files {
            base: "https://github.com/skuza-oss/vodka-runtimes/releases/download/latewarp-310.7",
        },
        members: &[Member::new(
            "nvngx_latewarp.dll",
            "",
            "4cd075c1602458f731480db39c8c84965fb15c36e77c5ecc3304a6c199a893d2",
        )],
    },
    Package {
        id: "dlss-nr",
        title: "DLSS 5 Neural Rendering 310.9.16 (RTX 50, NVIDIA-signed)",
        detail: "Экспериментально · RTX 50",
        folder: "dlss",
        source: Source::Archive {
            url: "https://github.com/ShyVortex/dlss-unlocked/releases/download/NR-v0.10.11/dlss-unlocked-standalone-NR-v0.10.11.zip",
            pin: None,
        },
        members: &[Member::new(
            "nvngx_dlssnr.dll",
            "OptiScaler/streamline/nvngx_dlssnr.dll",
            "2bc19bc09a7b89dd44f73e2ac0108fcc586e2154bdd0830f242f4f040e28789f",
        )],
    },
    Package {
        id: "dlss-nr-compat",
        title: "DLSS 5 Neural Rendering 310.9.16 (RTX 20/30/40, openNR)",
        detail: "Экспериментально · RTX 20/30/40",
        folder: "dlss-nr-compat",
        source: Source::Archive {
            url: "https://github.com/ShyVortex/dlss-unlocked/releases/download/NR-v0.10.11/dlss-unlocked-standalone-NR-v0.10.11.zip",
            pin: None,
        },
        members: &[Member::new(
            "nvngx_dlssnr.dll",
            "nvngx_dlssnr.dll",
            "cdfa6c1ec784867182164c7836f324f087b5c9f374d0c9fe46f54999feabf3ed",
        )],
    },
    Package {
        id: "dlss-int8",
        title: "DLSS INT8 Accelerator 0.4.3-bugfix2",
        detail: "Ускоряет DLSS на RTX 20 и 30 серии.",
        folder: "dlss-int8",
        source: Source::Archive {
            url: "https://github.com/sdli1995/dlssg_for_sm86/releases/download/0.4.3-bugfix2/dlssg-release-0.4.3-bugfix2-x64.zip",
            pin: Some("032735c063d372d52961ca4583d449fa2f800be74d5d6373da3ee9b574bc0860"),
        },
        members: &[
            Member::new(
                "dlssg_sm86.dll",
                "version.dll",
                "898190fe1521027cd6b3a2a881a2558a993be7dbf9c94ec90c6128e36f634a56",
            ),
            Member::new(
                "dlssg_sm86/backend/sm86_backend.dll",
                "dlssg_sm86/backend/sm86_backend.dll",
                "2e73ff16db16cf75bd9aecfdbe918520c112db4595572602bab0be311e472fdb",
            ),
            Member::new(
                "dlssg_sm86/kernels/fg_kernels.dll",
                "dlssg_sm86/kernels/fg_kernels.dll",
                "1b98a185873edefbfac0fbc2874b1da85289b84c963d340f87c7cc5e7eaff7b3",
            ),
            Member::new(
                "dlssg_sm86/runtime/nvngx_dlssg.dll",
                "dlssg_sm86/runtime/nvngx_dlssg.dll",
                "cadee1aa6db3907babdc3285da2aebc4553d92b89c38ba3eae8abd8bba1bea72",
            ),
            Member::new(
                "dlssg_sm86/sr/nvngx_dlss.dll",
                "dlssg_sm86/sr/nvngx_dlss.dll",
                "858ccff96360c3098db9264cd6f13d04a027e09b6ce7ad5bbc297570e824b4f2",
            ),
            Member::new(
                "dlssg_sm86/sr/sr_kernels.dll",
                "dlssg_sm86/sr/sr_kernels.dll",
                "da77fb2ee39137145545511b68a179c85942b32615ddc615dcc4807a9c48801c",
            ),
            Member::new(
                "dlssg_sm86/rr/nvngx_dlssd.dll",
                "dlssg_sm86/rr/nvngx_dlssd.dll",
                "8be37e0da7a04852a84e45315f7d231ca59a3c3c71f6b4ea9680e883966b3cbf",
            ),
            Member::new(
                "dlssg_sm86/rr/rr_kernels.dll",
                "dlssg_sm86/rr/rr_kernels.dll",
                "66450c1e516c8341323adb95eb4b872b8165ee6bec0edc0c7919368c94d4cc7a",
            ),
        ],
    },
    Package {
        id: "fsr",
        title: "AMD FidelityFX 2.4.0",
        detail: "FSR масштабирование и 2× генерация кадров.",
        folder: "fsr",
        source: Source::Files {
            base: "https://github.com/GPUOpen-LibrariesAndSDKs/FidelityFX-SDK/raw/7539ae8b6568ad29ed78a753404351daf3b5cca7/Kits/FidelityFX/signedbin",
        },
        members: &[
            Member::new(
                "amd_fidelityfx_loader_dx12.dll",
                "",
                "e2191d3c0828be45eb8affd4e3ec0378f2293adc345b772a7170edcf3b021ecb",
            ),
            Member::new(
                "amd_fidelityfx_upscaler_dx12.dll",
                "",
                "aad4fccccb29084a655f9a4f9f613bd22c8c03fb4a0f8840148cc6543b4ccace",
            ),
            Member::new(
                "amd_fidelityfx_framegeneration_dx12.dll",
                "",
                "e6843252f58b0341a0d80f6a20bc0d840643ee95bc48c22cac08745344577bb6",
            ),
        ],
    },
    Package {
        id: "xess",
        title: "Intel XeSS 3.0.2",
        detail: "XeSS масштабирование и генерация кадров.",
        folder: "xess",
        source: Source::Archive {
            url: "https://github.com/intel/xess/releases/download/v3.0.2/XeSS_SDK_3.0.2.zip",
            pin: Some("88b8a373f30e33f3558a77a93e634f11b8132fc3047ea1a8edeead32b8471990"),
        },
        members: &[
            Member::new(
                "libxess.dll",
                "bin/libxess.dll",
                "251659dd84a3e84de67c886a4186e01f3eca49b00641906fe38bb6b807e5d5b7",
            ),
            Member::new(
                "libxess_fg.dll",
                "bin/libxess_fg.dll",
                "ec5e0c65e075570c6ede72618bb666d0be0c2e10b2ea9762c0fe8cb8e375ab27",
            ),
            Member::new(
                "libxell.dll",
                "bin/libxell.dll",
                "d2030dcd694fda8f2ec7e044b13e6db8f0b56d4ba9113a5efad334e3f3ded8c7",
            ),
        ],
    },
    Package {
        id: "dittosr",
        title: "DittoSR 0.7.1",
        detail: "Лёгкий темпоральный апскейлер для слабых и портативных ПК.",
        folder: "dittosr",
        source: Source::Archive {
            url: "https://github.com/Vancete/DittoSR/releases/download/v0.7.1/DittoSR.zip",
            pin: None,
        },
        members: &[
            Member::new(
                "amd_fidelityfx_dx12.dll",
                "DittoSR/build/amd_fidelityfx_dx12.dll",
                "9D422A80EAC355E638AD35A0D8FD499B590D1BF05D6190ED8FFCFDFE415489A2",
            ),
            Member::new(
                "dittosr.ini",
                "DittoSR/dittosr.ini",
                "538C87ACE4079B18CB2C8E8FD6C33C8F4E1FF88BAB93CD1A54677241FB2C49B6",
            ),
        ],
    },
    Package {
        id: "streamline",
        title: "NVIDIA Streamline 2.14.16",
        detail: "DLSS Frame Generation и NVIDIA Reflex.",
        folder: "streamline",
        source: Source::Archive {
            url: "https://github.com/NVIDIA-RTX/Streamline/releases/download/v2.14.16/streamline-sdk-v2.14.16.zip",
            pin: Some("32041e51db0cab709a271b72a352281b690c2abbd669a827809401a5dd23956b"),
        },
        members: &[
            Member::new(
                "sl.interposer.dll",
                "bin/x64/sl.interposer.dll",
                "b1d7395aebd7b9722841d64dcf7433680020b6a8e421f851c16d5ba0c2182edf",
            ),
            Member::new(
                "sl.common.dll",
                "bin/x64/sl.common.dll",
                "38eea3b4209afc455636ea372b5933d65fcc13becec6c84d101dcfc4d8648f75",
            ),
            Member::new(
                "sl.dlss_g.dll",
                "bin/x64/sl.dlss_g.dll",
                "3ed9538df724993bea8a050195a6a78b9c8c8a566d5b05ade477aab3c390e90f",
            ),
            Member::new(
                "sl.reflex.dll",
                "bin/x64/sl.reflex.dll",
                "443577e869352436ff7ec8f4d9c90418d3e95368436ce219261e0f4f07a38122",
            ),
            Member::new(
                "sl.pcl.dll",
                "bin/x64/sl.pcl.dll",
                "5698c38e722318681f215c9fe68e45b9bedd51378acc699d8eee26e961e57770",
            ),
            Member::new(
                "nvngx_dlssg.dll",
                "bin/x64/nvngx_dlssg.dll",
                "8d59d49b36410dd6b62fef2503a5871d347415bd85d943fa0848563a95dd50c7",
            ),
        ],
    },
    Package {
        id: "mfg",
        title: "Universal MFG-Unlocker 1.7.3",
        detail: "Включает генерацию кадров DLSS на RTX 20, 30 и 40.",
        folder: "mfg",
        source: Source::Archive {
            url: "https://github.com/dashdogy/MFG-Unlocker/releases/download/v1.7.3/MFGUnlocker-v1.7.3.zip",
            pin: Some("004a22747fd00aa0ea906b5d9a6f2f7ef35578631b7f3849da73cba811cd1222"),
        },
        members: &[Member::new(
            "MFGUnlocker.dll",
            "MFGUnlocker.dll",
            "ae31d1d40ad47c017e7a61c94b40ee828475ebc544bf4a84711c70b7fa46db7c",
        )],
    },
];

#[derive(Debug, Serialize)]
pub struct RuntimeStatus {
    pub id: String,
    pub title: String,
    pub detail: String,
    pub folder: String,
    pub status: String,
    pub missing: Vec<String>,
    pub mismatched: Vec<String>,
}

fn sha256_hex(bytes: &[u8]) -> String {
    let digest = Sha256::digest(bytes);
    let mut s = String::with_capacity(64);
    for b in digest {
        use std::fmt::Write;
        let _ = write!(&mut s, "{b:02x}");
    }
    s
}

fn file_sha256_hex(path: &Path) -> Option<String> {
    let mut f = File::open(path).ok()?;
    let mut hasher = Sha256::new();
    let mut buf = [0u8; 65536];
    loop {
        let n = f.read(&mut buf).ok()?;
        if n == 0 {
            break;
        }
        hasher.update(&buf[..n]);
    }
    let digest = hasher.finalize();
    let mut s = String::with_capacity(64);
    for b in digest {
        use std::fmt::Write;
        let _ = write!(&mut s, "{b:02x}");
    }
    Some(s)
}

fn package_dir(root: &Path, pkg: &Package) -> std::path::PathBuf {
    let bin = root.join("bin");
    if pkg.folder.is_empty() {
        bin
    } else {
        bin.join(pkg.folder)
    }
}

pub fn read_runtime_dirs(root: &Path) -> Vec<std::path::PathBuf> {
    let Ok(text) = fs::read_to_string(root.join("launcher.ini"))
        .or_else(|_| fs::read_to_string(root.join("options.ini")))
    else {
        return Vec::new();
    };
    for line in text.lines() {
        let t = line.trim();
        if let Some(rest) = t.strip_prefix("runtime_dirs") {
            let rest = rest.trim_start();
            if let Some(val) = rest.strip_prefix('=') {
                return val
                    .trim()
                    .split(';')
                    .map(|s| s.trim())
                    .filter(|s| !s.is_empty())
                    .map(std::path::PathBuf::from)
                    .collect();
            }
        }
    }
    Vec::new()
}

fn find_in_subdirs(dir: &Path, leaf: &std::ffi::OsStr, sha256: &str, depth: usize) -> Option<std::path::PathBuf> {
    if depth == 0 {
        return None;
    }
    let entries = fs::read_dir(dir).ok()?;
    for entry in entries.flatten() {
        let p = entry.path();
        if p.is_file() {
            if p.file_name() == Some(leaf)
                && file_sha256_hex(&p).is_some_and(|h| h.eq_ignore_ascii_case(sha256))
            {
                return Some(p);
            }
        } else if p.is_dir() {
            let skip = p
                .file_name()
                .and_then(|n| n.to_str())
                .is_some_and(|n| matches!(n, ".git" | "target" | "node_modules" | "cache" | "logs"));
            if !skip {
                if let Some(found) = find_in_subdirs(&p, leaf, sha256, depth - 1) {
                    return Some(found);
                }
            }
        }
    }
    None
}

fn find_matching_member(extra_dirs: &[std::path::PathBuf], folder: &str, m: &Member) -> Option<std::path::PathBuf> {
    let leaf = Path::new(m.name).file_name();
    for dir in extra_dirs {
        if !dir.is_dir() {
            continue;
        }
        let mut candidates = vec![
            dir.join(m.name),
            dir.join("bin").join(m.name),
        ];
        if !folder.is_empty() {
            candidates.push(dir.join(folder).join(m.name));
            candidates.push(dir.join("bin").join(folder).join(m.name));
        }
        if let Some(l) = leaf {
            candidates.push(dir.join(l));
        }
        for cand in candidates {
            if cand.is_file() {
                if let Some(h) = file_sha256_hex(&cand) {
                    if h.eq_ignore_ascii_case(m.sha256) {
                        return Some(cand);
                    }
                }
            }
        }
        if let Some(l) = leaf {
            if let Some(found) = find_in_subdirs(dir, l, m.sha256, 6) {
                return Some(found);
            }
        }
    }
    None
}

fn link_from_extra_dirs(root: &Path, extra_dirs: &[std::path::PathBuf]) {
    if extra_dirs.is_empty() {
        return;
    }
    for pkg in PACKAGES {
        let dir = package_dir(root, pkg);
        for m in pkg.members {
            let dst = dir.join(m.name);
            let valid = dst.is_file()
                && file_sha256_hex(&dst).is_some_and(|h| h.eq_ignore_ascii_case(m.sha256));
            if valid {
                continue;
            }
            if let Some(src) = find_matching_member(extra_dirs, pkg.folder, m) {
                if let Some(parent) = dst.parent() {
                    let _ = fs::create_dir_all(parent);
                }
                if dst.exists() {
                    let _ = fs::remove_file(&dst);
                }
                if fs::hard_link(&src, &dst).is_err() {
                    let _ = fs::copy(&src, &dst);
                }
            }
        }
    }
}

pub fn check_all(root: &Path) -> Vec<RuntimeStatus> {
    let extra_dirs = read_runtime_dirs(root);
    link_from_extra_dirs(root, &extra_dirs);
    PACKAGES
        .iter()
        .map(|pkg| {
            let dir = package_dir(root, pkg);
            let mut missing = Vec::new();
            let mut mismatched = Vec::new();
            for m in pkg.members {
                let p = dir.join(m.name);
                if !p.is_file() {
                    missing.push(m.name.to_string());
                } else if let Some(h) = file_sha256_hex(&p) {
                    if !h.eq_ignore_ascii_case(m.sha256) {
                        mismatched.push(m.name.to_string());
                    }
                } else {
                    missing.push(m.name.to_string());
                }
            }
            let status = if missing.is_empty() && mismatched.is_empty() {
                "Verified"
            } else if missing.is_empty() {
                "Installed"
            } else {
                "Missing"
            };
            RuntimeStatus {
                id: pkg.id.to_string(),
                title: pkg.title.to_string(),
                detail: pkg.detail.to_string(),
                folder: dir.display().to_string(),
                status: status.to_string(),
                missing,
                mismatched,
            }
        })
        .collect()
}

fn download_bytes(url: &str, label: &str, on_progress: &mut dyn FnMut(u64, u64, &str)) -> Result<Vec<u8>> {
    let agent = ureq::AgentBuilder::new()
        .timeout_connect(Duration::from_secs(15))
        .timeout_read(Duration::from_secs(60))
        .build();
    let mut buf = Vec::new();
    let mut total = 0u64;
    let mut chunk = [0u8; 65536];
    let mut last_emit = Instant::now() - Duration::from_secs(1);

    for attempt in 0..4 {
        let mut req = agent.get(url).set("User-Agent", "TachyonLauncher/1.0");
        if !buf.is_empty() {
            req = req.set("Range", &format!("bytes={}-", buf.len()));
        }
        let resp = match req.call() {
            Ok(r) => r,
            Err(e) if attempt < 3 => {
                std::thread::sleep(Duration::from_secs(1));
                continue;
            }
            Err(e) => return Err(anyhow::Error::new(e)).with_context(|| format!("Ошибка загрузки {url}")),
        };
        if buf.is_empty() {
            total = resp
                .header("Content-Length")
                .and_then(|s| s.parse::<u64>().ok())
                .unwrap_or(0);
            if total > 0 {
                buf.reserve(total as usize);
            }
        } else if resp.status() == 200 {
            // Server ignored Range header; restart buffer cleanly.
            buf.clear();
            total = resp
                .header("Content-Length")
                .and_then(|s| s.parse::<u64>().ok())
                .unwrap_or(0);
        }
        let mut reader = resp.into_reader();
        let mut failed = false;
        loop {
            match reader.read(&mut chunk) {
                Ok(0) => break,
                Ok(n) => {
                    buf.extend_from_slice(&chunk[..n]);
                    if last_emit.elapsed() >= Duration::from_millis(180) {
                        last_emit = Instant::now();
                        on_progress(buf.len() as u64, total, label);
                    }
                }
                Err(e) if attempt < 3 => {
                    let _ = e;
                    failed = true;
                    break;
                }
                Err(e) => return Err(e).with_context(|| format!("Обрыв загрузки {url}")),
            }
        }
        if !failed && (total == 0 || buf.len() as u64 >= total) {
            on_progress(buf.len() as u64, total.max(buf.len() as u64), label);
            return Ok(buf);
        }
        std::thread::sleep(Duration::from_secs(1));
    }
    anyhow::bail!("Не удалось завершить загрузку {url}");
}

fn write_member(dest_dir: &Path, member: &Member, data: &[u8]) -> Result<()> {
    let got = sha256_hex(data);
    ensure!(
        got.eq_ignore_ascii_case(member.sha256),
        "SHA-256 не совпадает для {}: получено {}, ожидалось {}",
        member.name,
        got,
        member.sha256
    );
    let target = dest_dir.join(member.name);
    if let Some(parent) = target.parent() {
        fs::create_dir_all(parent)?;
    }
    fs::write(&target, data)?;
    Ok(())
}

pub fn install_one(root: &Path, id: &str, mut on_progress: impl FnMut(&str, u64, u64, &str)) -> Result<()> {
    let pkg = PACKAGES
        .iter()
        .find(|p| p.id == id)
        .with_context(|| format!("Неизвестный компонент: {id}"))?;
    let dest = package_dir(root, pkg);
    fs::create_dir_all(&dest)?;
    on_progress(pkg.id, 0, 0, &format!("Подключение: {}...", pkg.title));

    match pkg.source {
        Source::Files { base } => {
            for m in pkg.members {
                let url = format!("{base}/{}", m.name);
                let label = format!("Скачивание {} ({})", pkg.title, m.name);
                let data = download_bytes(&url, &label, &mut |d, t, l| on_progress(pkg.id, d, t, l))?;
                write_member(&dest, m, &data)?;
            }
        }
        Source::Archive { url, pin } => {
            let label = format!("Скачивание {}", pkg.title);
            let data = download_bytes(url, &label, &mut |d, t, l| on_progress(pkg.id, d, t, l))?;
            if let Some(expected) = pin {
                let got = sha256_hex(&data);
                ensure!(
                    got.eq_ignore_ascii_case(expected),
                    "SHA-256 архива не совпадает для {}",
                    pkg.title
                );
            }
            on_progress(pkg.id, 1, 1, &format!("Распаковка {}...", pkg.title));
            let mut archive = ZipArchive::new(Cursor::new(data))?;
            for m in pkg.members {
                let mut entry = archive
                    .by_name(m.in_archive)
                    .with_context(|| format!("В архиве нет файла {}", m.in_archive))?;
                let mut buf = Vec::with_capacity(entry.size() as usize);
                entry.read_to_end(&mut buf)?;
                write_member(&dest, m, &buf)?;
            }
        }
    }
    Ok(())
}

pub fn is_required_for_gpu(id: &str, gpu_name: &str) -> bool {
    if id == "dlss-nr" || id == "dlss-nr-compat" {
        return false;
    }
    let g: String = gpu_name
        .chars()
        .filter(|c| !c.is_whitespace())
        .flat_map(|c| c.to_lowercase())
        .collect();
    let is_nvidia = g.contains("nvidia")
        || g.contains("geforce")
        || g.contains("rtx")
        || g.contains("gtx")
        || g.contains("quadro")
        || g.contains("titan");
    let rtx_20_30 = (g.contains("rtx20") && !g.contains("ada"))
        || g.contains("rtx30")
        || g.contains("titanrtx");
    let rtx_40 = g.contains("rtx40") || g.contains("ada");
    match id {
        "dlss" | "dlss-rr" | "dlss-latewarp" | "streamline" => is_nvidia,
        "dlss-int8" => rtx_20_30,
        "mfg" => rtx_20_30 || rtx_40,
        _ => true,
    }
}

pub fn install_missing(root: &Path, gpu_name: &str, mut on_progress: impl FnMut(&str, u64, u64, &str)) -> Result<()> {
    let statuses = check_all(root);
    for st in statuses {
        if st.status != "Verified" && is_required_for_gpu(&st.id, gpu_name) {
            install_one(root, &st.id, &mut on_progress)?;
        }
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::read_runtime_dirs;
    use std::fs;
    use std::path::{Path, PathBuf};

    struct Scratch(PathBuf);

    impl Scratch {
        fn new(tag: &str) -> Self {
            let path = std::env::temp_dir().join(format!(
                "tachyon-launcher-runtime-dirs-{}-{tag}",
                std::process::id()
            ));
            let _ = fs::remove_dir_all(&path);
            fs::create_dir_all(&path).unwrap();
            Self(path)
        }

        fn path(&self) -> &Path {
            &self.0
        }
    }

    impl Drop for Scratch {
        fn drop(&mut self) {
            let _ = fs::remove_dir_all(&self.0);
        }
    }

    fn dirs(values: &[PathBuf]) -> String {
        values.iter().map(|p| p.display().to_string()).collect::<Vec<_>>().join("; ")
    }

    #[test]
    fn launcher_ini_runtime_dirs_take_precedence_over_legacy_options() {
        let scratch = Scratch::new("precedence");
        let root = scratch.path();
        let current = [root.join("current one"), root.join("current-two")];
        let legacy = [root.join("legacy")];
        fs::write(root.join("options.ini"), format!("runtime_dirs = {}\n", dirs(&legacy))).unwrap();
        fs::write(root.join("launcher.ini"), format!("runtime_dirs = {}\n", dirs(&current))).unwrap();
        assert_eq!(read_runtime_dirs(root), current);
    }

    #[test]
    fn legacy_options_ini_is_the_fallback_and_blank_segments_are_dropped() {
        let scratch = Scratch::new("legacy");
        let root = scratch.path();
        let a = root.join("alpha");
        let b = root.join("beta");
        fs::write(
            root.join("options.ini"),
            format!("unrelated = yes\n  runtime_dirs =  {a} ;; {b} ;  \nother = no\n", a = a.display(), b = b.display()),
        )
        .unwrap();
        assert_eq!(read_runtime_dirs(root), [a, b]);
    }

    #[test]
    fn an_existing_launcher_ini_without_the_key_does_not_use_legacy_options() {
        let scratch = Scratch::new("present");
        let root = scratch.path();
        fs::write(root.join("options.ini"), format!("runtime_dirs = {}\n", root.join("legacy").display())).unwrap();
        fs::write(root.join("launcher.ini"), "unrelated = yes\n").unwrap();
        assert!(read_runtime_dirs(root).is_empty());
        let missing = Scratch::new("missing");
        assert!(read_runtime_dirs(missing.path()).is_empty());
    }

    #[test]
    fn dlss_nr_packages_are_always_optional() {
        for gpu in ["NVIDIA GeForce RTX 3090", "NVIDIA GeForce RTX 4090", "AMD Radeon RX 7900 XTX"] {
            assert!(!super::is_required_for_gpu("dlss-nr", gpu));
            assert!(!super::is_required_for_gpu("dlss-nr-compat", gpu));
        }
    }
}
