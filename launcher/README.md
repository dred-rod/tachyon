# TachyonLauncher

Desktop launcher for **Tachyon** (`TachyonLauncher.exe`), built in Rust with `tao` + `wry` (WebView2).

- **Repositories:** [github.com/dred-rod/tachyon](https://github.com/dred-rod/tachyon) · [git.gtahub.st/dred-rod/tachyon](https://git.gtahub.st/dred-rod/tachyon) (mirror)

## Features

- **10-language UI** (`ru`, `en`, `de`, `es`, `fr`, `pl`, `pt-BR`, `tr`, `zh-CN`, `zh-TW`) with instant startup initialization (`__INIT_OPTIONS`).
- **Settings sync:** reads and writes `options.ini`, `data/<TitleId>/settings.ini`, `data/<TitleId>/menu_style.ini`, and `controls.ini`.
- **Hardware & quality presets:** built-in quality/upscaler profiles (`High End PC`, `Max FPS`, `Low-End (6 GB)`, etc.) applied without overwriting your selected resolution.
- **Auto-updater:** queries `https://api.github.com/repos/dred-rod/tachyon/releases/latest` (with `https://git.gtahub.st/api/v1/repos/dred-rod/tachyon/releases/latest` mirror fallback), displays the release changelog, downloads `.zip`/`.exe` assets with progress, and applies updates cleanly via a hidden helper script while preserving `options.ini`, `controls.ini`, and `bindings.ini`.
- **Tools:** Saves backup/restore, Mods folder manager, Runtime verification, Shader cache prebuild/clear, Benchmark runner, and live `play.log` console.

## Build

Run from `launcher/`:

```powershell
cargo build -p tachyon-launcher
```

Or release:

```powershell
cargo build --release -p tachyon-launcher
```
