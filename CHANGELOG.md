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
