## v26.2.0 (2026-12-27)

First release with the year-based version scheme (`YY.MAJOR.PATCH`):
**26** = 2026, **2** = the year's second major release line, **0** = patch level.
Small follow-up releases use the last number (`26.2.1`, `26.2.2`, ...); a new
major line increments the middle number (`26.3.0`, ...).


A broad performance, rendering, input and launcher release. The main work is a lower-overhead GPU submission path, steadier ray-traced lighting and shadows, more accurate DLSS/Frame Warp control, better gamepad feedback, and a faster first-run launcher flow.

### Performance and memory

- Reworked the deferred GPU-submission path: thinner translated lists, prepared-submission planning, cheaper coalescing and write tracking, and fewer per-frame locks. This cuts CPU overhead and frame-time spikes while preserving hazard checks.
- Fixed several late-write/coalescing hazards that could corrupt water and reflection output; the more conservative checks keep existing rendering correct while retaining the faster path.
- Reduced allocator and residency overhead with fast idle paths, lighter resource bookkeeping, and better reuse of scratch buffers.
- Enabled profile-guided optimization for the portable x86-64-v3 build; the training profile now covers startup, driving, F10 and statistics use.
- Ray tracing: enabled fast-trace TLAS builds by default and skip unnecessary BLAS compaction on GPUs with 19.5 GiB or more dedicated VRAM.
- Added detection for discrete AMD RDNA 2 (RX 6000) GPUs so hardware-specific behavior is selected correctly.
- GPU readbacks now wait for shader writes, and Neural Rendering retries longer under VRAM pressure.
- Added an optional direct-output path that can skip the full-frame copy after a safe upscaler-output rebind; it falls back automatically when rebinding is unavailable.

### Rendering, upscaling and image stability

- DLSS: added front-end preset selection from A to F and Ray Reconstruction Auto preset D.
- Auto upscaler mode now follows the console profile: Series S uses Quality and Series X / PS5 Pro use Performance. F10 shows the effective mode and the launcher preview uses the runtime's exact render-size grid.
- Added the missing **Native / DLAA** and **Ultra quality** launcher choices; Native DLAA now writes a real setting and uses the exact output rectangle instead of the inherited performance scale.
- Sharpeners: Luma now preserves hue and applies an HDR-safe correction bounded by perceptual luminance; RCAS damps flat gradients. Color temperature is applied before frame generation so it does not smear in motion.
- GI: added four independent probe samples and bent-normal filtering (3x3 and stride-2 d16 paths) plus a character-only trail cut, reducing grain and ghosting in moving light.
- Lamp shadows: added denser-stride smoothing for the main lamp-shadow path and more stable temporal history.
- Added a live **Shadow smoothing** slider (0–10, default 0) in F10 and the launcher.
- Improved temporal and distant-shadow reconstruction with bounded neighborhood clamps, NaN-safe spatial fallback, a shorter HQ history and blue-noise contact-shadow sampling.
- Made specular/meta probe outputs deterministic so lighting does not flicker between equivalent paths.
- Frame Warp: simplified pairing with DLSS Frame Generation, added mirrored border handling, seam fade, slow-fade and stick-curve behavior, and reset handling for lock/missed-present cases.
- Fixed fade-in geometry (NPCs and similar effects) briefly disappearing while a quad-mask pipeline was compiling.
- Removed known-bad shader replacements from the active set; the title's original translations are used where those replacements caused bright light-fog blocks.

### Input and DualSense

- Gamepad vibration now follows the Vibration Strength setting for both XInput and SDL controllers, including Xbox impulse triggers.
- Rumble, triggers and haptics are muted while keyboard and mouse are active, so a resting controller no longer produces unintended feedback.
- Added the **Skip start screen** option, including when the game window is unfocused.
- F10 and the launcher now draw real controller-button pictures for remaps, trigger rows, touchpad rows and swipe directions; the launcher has a separate DualSense category with its own outline icon.
- Removed the legacy mouse-sensitivity multiplier and duplicate input wrappers. Mouse aim sensitivity, weapon-wheel sensitivity, Invert Y, scroll-wheel switching and vehicle auto-center now use the native settings shared by F10 and the launcher.
- Fixed the custom `bindings.ini` selected in the launcher: the chosen file is now passed to the runtime as `LARP_MNK_BINDINGS`, so its key and mouse mappings actually apply. Existing `LARP_BINDINGS_INI`/`LARP_BINDINGS` configurations remain supported.

### F9 and F10

- F9: consistent version placement and typography across the small, medium and full cards; CPU/GPU temperatures use one quiet fixed color; 1% / 0.1% lows and longest-frame statistics reset when the overlay is reopened.
- F10: numeric ranges are sliders and list fields open centered choice panels; the Interface tab, menu size/opacity, export/import and restart are restored.
- Fixed F10's Window mode being changed when the menu closed and prevented a held mouse button from activating a control.
- Key rebinding now ignores the click that opened the row and waits for the opening key and mouse buttons to be released.
- Mouse-wheel scrolling works on the settings list without changing the selected row.
- Replaced the four-mode intro choice with a single **Skip intro movies** toggle, on by default like VODKA's skip-intro option; older saved movie modes remain compatible. Added **Acquired content** (Ultimate Edition and Vice City Pack) and synchronized those start options with the launcher.
- Added vector keyboard and mouse prompt pictures: mouse buttons with pressed-state highlighting, movement arrows, arrow keys, Space, Shift, Enter, Backspace and key clusters.
- F10 header FPS now samples title frame starts on demand; F9 frame-generation rate correctly reports presented and real FPS while Frame Generation is running or paused.
- Removed the non-functional `texture_quality` option; the working Texture quality (`texture_detail`) and Texture crispness (`texture_bias`) controls remain.
- Russian UI text is fully covered, with consistent capitalization matching the launcher.

### Launcher and startup

- **First run:** pressing **Play** before setup no longer opens a dead-end message box. The launcher opens the setup assistant and pulses its outline twice on the unfinished step; the game starts only once the required folder and components are ready. Each step and the missing `Tachyon.exe` case are localized in all ten launcher languages.
- Choosing local components now explains that the user must select one common folder containing **all** components (`dlss`, `fsr`, `xess`, `streamline`, `D3D12` and others), not the folder of a single component. The folder picker has a matching localized title, and the download action is clearly labelled **Download missing components** — not "Install".
- Starting `Tachyon.exe` directly without a configured game folder now shows a localized window asking to finish setup in `TachyonLauncher.exe` instead of silently failing.
- Clicking the version badge shows a brief checking state and checks for updates without opening a window. If a new version exists, the window opens with release notes and a SHA-256-verified **Update and restart** action; the same window opens automatically after the startup check when an update is available. If the installed version is current, a small blue **This is the current version** toast pops up under the version for a few seconds and fades away. For a real mouse click the version pill is excluded from the window-drag handler, so the click is no longer swallowed and does not move the window.
- Update checks prefer the GTAHub mirror and fall back to GitHub. GTAHub's per-asset `.sha256` files are supported, and if the GTAHub download or checksum is unavailable the launcher retries GitHub with the same SHA-256 verification.
- On a clean install, the launcher automatically picks and applies the **Max FPS / Performance / Balanced / Quality** preset from the detected VRAM; an existing preset or `custom` choice is never overwritten.
- Main tabs, settings subtabs and F10 sidebar use the new outline category icons. Tabs/subtabs animate in the direction of movement with Chromium View Transitions and respect reduced-motion preferences.
- Launcher text and changelog no longer mention external projects or describe features as ports.
- `Tachyon.exe` can now be launched directly beside `TachyonLauncher.exe` with the same runtime-file paths and environment handled for it; the console window no longer flashes.
- Added total playtime to the main System card and Saves tab: time in games started from the launcher is counted across menus and pauses, checkpointed every minute across restarts, and can be reset without affecting saves. Time is shown in hours and minutes once it reaches an hour. Returning to the launcher now reloads settings changed with F10 while the game was running, so options such as crowd and traffic density no longer stay stale.
- Runtime logs now default to detailed `info` diagnostics with ANSI colours disabled; `env.ini` can still override both. While the game is running, the launcher's Logs page combines `play.log` with the live detailed `play.log.err`, so shader/pipeline work is visible immediately instead of only after exit.
- F9 statistics now show the real GPU busy percentage instead of a dash. The launcher enables the queue busy-time measurement by default (`LARP_CARD_CLOCK=1`); `env.ini` can set it back to `0`.
- F10 menu size now stays at the geometry where the drag started while the slider is held, so the overlay no longer resizes under the pointer or loses slider focus; the new scale is applied once on mouse release.
- F9 statistics now start at **80%** and can be set from 50% to 120%; the F10 menu now starts at **80%** and can be set from 80% to 100%. Reset in F10 returns both to their new defaults.
- Release builds now remap the builder's home and checkout paths, so shipped executables do not contain the machine's user or source-directory names in diagnostic strings.
- Launcher localization is now English-first: launcher source strings and all translation-table keys use English as the base language, while Russian and the other nine languages are ordinary translations. Preset labels and runtime-package descriptions follow the same English-base convention.
- User presets now save and restore every managed graphics option, including Ray Reconstruction mode and the advanced HDR controls, while personal language, first-person, movies and controller settings stay out of presets.
- Added **Ray Reconstruction mode** and detailed HDR controls to the launcher: vignette, black floor, exposure, highlights, shadows, contrast, saturation, blowout and hue correction, grade strength, plus the RenoDX white clip, gamma, hue processor, per-channel tone mapping, restoration and dither options.
- Added fallbacks that locate `shader-replace`, DLSS, XeSS, FSR, Streamline and related support folders under `bin\` when launching from the root executable.
- Documentation was rewritten for the current Tachyon package, profiles (Series S, Series X and PS5 Pro), current launcher flow and environment-variable reference.
- Removed the old magic-keyboard code and settings, the classic F10 renderer and obsolete F9 statistics remnants.
- Removed dead code and obsolete settings, switched documentation and helper files to current names, and dropped the retired legacy batch templates and launcher aliases.

## v0.2.0 (2026-12-23)

Major release focused on **frame pacing, Ray Tracing & shader performance, PGO optimization, and launcher/F10 parity**.

- **Portable PGO-optimized runtime (`tachyon.exe`)** - compiled with Profile-Guided Optimization (`-Cprofile-use`) for lower CPU overhead and smoother frame pacing across all modern x86-64 CPUs.
- **Smoother Frame Generation & Reflex pacing** - `SlSleep::Auto` (`LARP_SL_REFLEX_SLEEP`) skips blocking `slReflexSleep` when non-native DLSS-G / INT8 FG proxies own presentation, cutting frame-to-frame jitter and eliminating tick stalls; `LARP_FG_BACKEND=native` is now respected when explicitly configured.
- **Ray Tracing & Wide-Tile shader upgrades** - enabled `PREFER_FAST_TRACE` for TLAS by default, added `wide_tiles` 9-bit tile coordinates in `larp-shader`, and bundled the full 183-file `shader-replace` set.
- **Post-FX, sharpness & upscaler polish** - added halo-free `Luma` sharpener, `texture_bias` (`crisp` / `balanced` / `soft`), `color_filter`, `dark_edges`, `heat_haze`, DittoSR integration, and cleaned up duplicate CPU `PC %` readout in the F9 performance overlay.
- **Launcher & F10 UI parity** - custom file-backed user presets, full 10-language localization, PS5 Pro console profile parity, and direct in-launcher updates.

### Checksum (`SHA-256`)
- `tachyon-v0.2.0-win64.zip`:
  `8cc734ea4d8d112257fc8cd9357fe0f9182bcca9dc4874452d6a08bd9e2cc2f3`

## v0.1.1 (2026-12-22)

Focused stability, shader preparation, and rendering fixes.

- **Reliable shader preparation** - removed driver-side PSO hang during offline shader translation and switched offline translation to a single shared host device with capped worker threads.
- **Night reflection & glass flicker fix** - synchronized reflection lighting passes to eliminate night window and headlight flicker.
- **Input resilience** - an unreadable line in `bindings.ini` at startup no longer disables keyboard and mouse input.

### Checksum (`SHA-256`)
- `tachyon-v0.1.1-win64.zip`:
  `723361044d175507749a007f58846a4b9b639004318e33bf0d181ac4f40dece7`

## v0.1.0 (2026-12-22)

This release is focused on **stability, fast startup, and consistent high performance**.

- **PGO-optimized runtime (`tachyon.exe`)** - built with Profile-Guided Optimization for lower CPU overhead and smoother frame pacing.
- **Stability & memory management** - tuned VRAM handling, shader/pipeline caching, and clean fallback paths.
- **Low-latency input & frame pacing** - responsive controls with NVIDIA Reflex, Frame Warp (Experimental), and frame generation support.

### Checksum (`SHA-256`)
- `tachyon-v0.1.0-win64.zip`: `1a27ddb3bdd16074d4c73d7b06c570f2ce58b48524941487e7df1aa27c91f16c`
