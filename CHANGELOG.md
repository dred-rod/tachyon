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
