# Tachyon

**[Releases (GitHub)](https://github.com/dred-rod/tachyon/releases)** · **[Mirror (git.gtahub.st)](https://git.gtahub.st/dred-rod/tachyon/releases)**

> [!CAUTION]
> **Official downloads only.** Download **Tachyon** only from **[github.com/dred-rod/tachyon](https://github.com/dred-rod/tachyon)** or the official mirror **[git.gtahub.st/dred-rod/tachyon](https://git.gtahub.st/dred-rod/tachyon)**.

**Tachyon** is a high-performance standalone Windows x64 compatibility and translation runtime (`tachyon.exe`) paired with a native desktop launcher (`TachyonLauncher.exe`). It runs the title from a copy you supply and focuses on higher frame rates, VRAM stability, low-latency input, and effortless PC setup.

**This repository and its release packages contain no original game files, game code, game assets, saves, caches, or proprietary SDK binaries.** Supply your own legally owned copy of the title. The project is independent of the title's developer and publisher.

## Mirrors & Updates

- Primary repository & releases: [github.com/dred-rod/tachyon](https://github.com/dred-rod/tachyon)
- Official mirror (code and fallback update source): [git.gtahub.st/dred-rod/tachyon](https://git.gtahub.st/dred-rod/tachyon)

## Requirements

- **OS:** Windows 10 or Windows 11 x64 with an x86-64-v3 CPU (AVX2).
- **GPU:** **NVIDIA RTX** or **AMD Radeon RX 6000+ (RDNA 2+)** with **8 GB or more of VRAM**, supporting Direct3D 12 Enhanced Barriers, Shader Model 6.6, Resource Binding Tier 3, and 32-lane waves. Hardware ray tracing requires DXR.
- **Runtimes:** Microsoft Edge WebView2 Runtime (for `TachyonLauncher.exe`) and Direct3D 12 Agility SDK beside the executable. Optional components (DLSS, FidelityFX, Streamline, SDL3) can be managed from **System → Runtimes** in the launcher.

## Quick Start

1. Extract the release archive into a dedicated writable folder outside your game directory (e.g. `C:\Games\Tachyon`).
2. Run **`TachyonLauncher.exe`**.
3. Open **Settings → Folders** (or the setup prompt) and select your legally owned title directory.
4. Pick a quality preset, set your display resolution, HDR, and frame rate preferences, and click **Play**.

New installations automatically match your Windows display language (**10 languages supported:** `ru`, `en`, `de`, `es`, `fr`, `pl`, `pt-BR`, `tr`, `zh-CN`, `zh-TW`). You can switch the launcher language anytime under **Settings → Interface**.

## Desktop Launcher (`TachyonLauncher.exe`)

- **Settings & Profiles:** Syncs `options.ini`, `settings.ini`, `menu_style.ini`, and `controls.ini`. Built-in hardware/quality profiles apply graphics tuning without overwriting your chosen resolution.
- **Auto-Updater:** Click the version badge in the bottom-left sidebar to check for updates, preview the release changelog, download the new package with live progress, and restart cleanly while preserving your `options.ini`, `controls.ini`, and `bindings.ini`.
- **Saves & Mods:** Built-in save backup/restore manager, `mods/` folder manager, shader cache preparation/cleanup, benchmark runner, and a live `play.log` console.

## In-Game Overlay & Controls (`F9` / `F10`)

- **`F9` — Performance Overlay:** Cycles through **Small** → **Medium** → **Full** → **Off**. Displays FPS, frame-time graph, 1% / 0.01% lows, CPU & GPU telemetry, VRAM pool breakdown, shader/pipeline readiness, and the **LIMIT** bottleneck indicator.
- **`F10` — Settings Menu:** Opens **Display**, **Graphics**, **Controls**, **Key bindings**, **Advanced**, and **Interface** (`Shift+F10` switches to the classic panel).
  - **Key bindings:** Live click-to-rebind directly in-game (`bindings.ini`) across *On foot*, *Combat*, *Vehicles*, *Aircraft*, *Phone and menus*, and *Minigames* (`Esc` cancels, `Del` clears, `X` resets to default).
  - **Input:** Supports mouse & keyboard, mixed input, gamepads (including adaptive triggers/haptics), and magnetic/analog keyboard curves.
- **Other Hotkeys:**
  - **`F5`** — Toggle Force On-Foot mode.
  - **`F6`** — Toggle cursor lock.
  - **`F7`** — Toggle first-person view.
  - **`F8`** — Cycle camera auto-center mode.

## Frame Warp & HDR

- **Frame Warp:** Low-latency camera reprojection using mouse and gamepad right-stick prediction with edge inpainting to eliminate border smearing.
- **HDR:** Enable HDR in Windows and **Display → Brightness and HDR** (in the launcher or `F10`) to tune peak brightness, black level, overall picture brightness, and HUD paper-white nits live.

## Building from Source

- **Runtime (`tachyon.exe`):**
  ```powershell
  cargo build --release -p larp
  ```
- **Launcher (`TachyonLauncher.exe`):**
  ```powershell
  cargo build --manifest-path launcher\Cargo.toml -p tachyon-launcher
  ```

The runtime source is at the repository root (`Cargo.toml`, `crates/`, `apps/`), and the launcher source is in [`launcher/`](launcher/).

## Support

If **Tachyon** helped you, you can support ongoing development and future updates:

- **TON (`TON / USDT (TON)`):** `UQAHjdacLns_MZCfCz038NxPrmDQLApS8ujhbSA6mqpIKvHz`
- **Ethereum (`ETH / USDT (ERC20)`):** `0x8e7E9244209e3B78Cfd401A29a0AB7d95adA1b26`
- **TRON (`TRX / USDT (TRC20)`):** `TVLgCdx8WFNntgcHZJvVeF6atj1aocAWTy`
- **Bitcoin (`BTC`):** `bc1qpclczwtwv7kjjte7h32xjfkn0h32aj9s9vkym3`

## License & Credits

Licensed under **GPL-3.0-or-later**. See [LICENSE](LICENSE) for full terms.
Built upon open-source compatibility layer work and its upstream contributors.
