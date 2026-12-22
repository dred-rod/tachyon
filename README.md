# Tachyon

Windows x64 compatibility and translation runtime + Desktop Launcher (`TachyonLauncher.exe`) for Xbox Series (GDK) titles.

[Releases (gtahub.st)](https://git.gtahub.st/dred-rod/tachyon/releases) | [Releases (GitHub mirror)](https://github.com/dred-rod/tachyon/releases) | [Source (gtahub.st)](https://git.gtahub.st/dred-rod/tachyon) | [Source (GitHub)](https://github.com/dred-rod/tachyon)

> **No proprietary title files or copyrighted game assets are included.** You must supply your own legally owned Xbox Series (GDK) title directory.

## Key Features

- **Desktop Launcher (`TachyonLauncher.exe`):**
  - Clean 10-language UI (`ru`, `en`, `de`, `es`, `fr`, `pl`, `pt-BR`, `tr`, `zh-CN`, `zh-TW`) with instant startup.
  - Hardware & console profiles (**PS5 Pro**, **Xbox Series X**, **Xbox Series S**, **High End PC**, **Low-End**, **Max FPS**) that preserve your chosen display resolution.
  - Built-in **Auto-Updater** (click the version badge in the bottom-left sidebar) with release changelog preview, progress bar, and automatic restart — checks `git.gtahub.st/dred-rod/tachyon` with `github.com/dred-rod/tachyon` fallback.
  - Saves backup/restore, Mods manager, Runtimes verification, Benchmark runner, and live `play.log` viewer.
- **In-Game F10 Menu & Controls:**
  - Modern **F10** settings overlay with **Display**, **Graphics**, **Controls**, **Key bindings** (live rebinding to `bindings.ini` across On foot, Combat, Vehicles, Aircraft, Phone & menus, and Minigames), **Advanced**, and **Interface** tabs.
  - Full mouse & keyboard + controller support (including DualSense triggers/haptics and magnetic keyboard curves).
- **Performance Overlay (`F9`):**
  - Cycles through **Small** → **Medium** → **Full** → **Off** with FPS, frame-time graph, 1% / 0.01% lows, CPU/GPU telemetry, VRAM breakdown, pipeline status, and bottleneck **LIMIT** indicator.
- **Frame Warp & Rendering:**
  - Native shader translation, DLSS Super Resolution / Ray Reconstruction / Frame Generation, and Frame Warp (mouse + gamepad right-stick prediction with edge inpainting).

## Quick Start

1. Extract Tachyon into a folder (e.g. `C:\Games\Tachyon`) and run `TachyonLauncher.exe`.
2. Select your legally owned title directory (`game_scarlett_master.exe` / `MicrosoftGame.config`).
3. Choose a preset or console profile, adjust your resolution and settings, and click **Play**.
4. In-game hotkeys:
   - **F10** — Open/close settings menu (`Shift+F10` for classic view).
   - **F9** — Cycle performance overlay.
   - **F5** — Toggle Force On-Foot mode.
   - **F6** — Toggle cursor lock.
   - **F8** — Cycle vehicle camera auto-center.

## Building from Source

- **Runtime (`tachyon.exe`):**
  ```powershell
  cargo build --release -p larp
  ```
- **Launcher (`TachyonLauncher.exe`):**
  ```powershell
  cargo build --manifest-path launcher\Cargo.toml -p tachyon-launcher
  ```

Engine source lives at the repository root (`Cargo.toml`, `crates/`, `apps/`); the Desktop Launcher lives in [`launcher/`](launcher/).

## License & Credits

Licensed under **GPL-3.0-or-later**. See [LICENSE](LICENSE) for full terms.
Built upon the open-source `larp` / `larp-more-better` and `VODKA` compatibility runtime work and its upstream contributors.
