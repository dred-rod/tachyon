# TachyonLauncher

Desktop launcher for **Tachyon** (`TachyonLauncher.exe`), built in Rust with `tao` + `wry` (WebView2).

- **Repositories:** [git.gtahub.st/dred-rod/tachyon](https://git.gtahub.st/dred-rod/tachyon) · [github.com/dred-rod/tachyon](https://github.com/dred-rod/tachyon)

## Features

- **10-language UI** (`ru`, `en`, `de`, `es`, `fr`, `pl`, `pt-BR`, `tr`, `zh-CN`, `zh-TW`) with instant startup initialization (`__INIT_OPTIONS`).
- **Settings sync:** reads and writes `options.ini`, `data/<TitleId>/settings.ini`, `data/<TitleId>/menu_style.ini`, and `controls.ini`.
- **Console & hardware profiles:** `PS5 Pro`, `XSX`, `Series S`, `High End PC`, `Max FPS`, `Low-End (6 GB)` (applying quality/upscaler settings without overwriting your selected resolution).
- **Auto-updater:** queries `https://git.gtahub.st/api/v1/repos/dred-rod/tachyon/releases/latest` (with `https://api.github.com/repos/dred-rod/tachyon/releases/latest` fallback), displays the release changelog, downloads `.zip`/`.exe` assets with progress, and applies updates cleanly via a hidden helper script while preserving `options.ini`, `controls.ini`, and `bindings.ini`.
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
