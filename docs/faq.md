# Frequently Asked Questions (Community Q&A)

Answers to the most common questions from Reddit and GitHub Issues.

---

### 1. Why is Tachyon's RAM usage (~10 GB) and FPS so much better than earlier builds? How does it handle UMA?
Console titles expect a 16 GB **Unified Memory Architecture (UMA)** where CPU and GPU share the same physical RAM. Earlier layers spent heavy CPU/PCIe time comparing, guarding, and mirroring memory pages every frame. Tachyon avoids that overhead in four ways:
1. **Direct Graphics Heap Feed (`heapfeed.rs`):** Feeds the title's graphics heap (`0x10340000+0xae00000`) into a single GPU buffer over the async copy queue at title announcements — no page guards, no byte-by-byte CPU diffing, and no readbacks.
2. **D3D12 Tiled / Reserved Resources (`sparse.rs`):** Ray-tracing acceleration structures (BVH), triangle position pools, and streamed geometry use hardware tiled resources (`Tier 2+`), mapping physical VRAM tiles only where used.
3. **Pooled Placed Textures (`texheap.rs`):** Cuts textures from 64 MB `D3D12MemAlloc` heaps within your GPU's VRAM budget.
4. **Disk-Backed PSO Release + Hot Drawn-Pipeline Residency (`pipeline/make.rs`):** Unasked graphics pipelines are compiled once to disk blobs and immediately freed from host RAM — saving **~11.7 GB of system RAM** compared to keeping all ~95,000 PSOs resident. Current builds record only the graphics pipelines actual draws use (`drawn-pipelines.txt`) and keep that hot subset resident from your 2nd launch onward (with an automatic 4 GiB Windows commit-headroom guard for 16–32 GB PCs; opt-out via `LARP_KEEP_DRAWN_PIPELINES=0`).

---

### 2. Is Ray Tracing on by default? What resolutions do the Series S, Series X and PS5 Pro profiles run at?
- **Ray Tracing:** **Yes!** Hardware Ray Tracing (DXR `Tier 1.1+` via `bvh.rs` / `rt.rs`) is **enabled automatically** for both the Series S and Series X console profiles whenever your GPU supports hardware ray tracing.
- **Resolution:**
  - **Series S profile** in `TachyonLauncher.exe` outputs a `1920x1080` picture (upscaled via DLSS or FSR from internal render scale, e.g. 720p at Quality or 540p at Performance).
  - **Series X profile** in `TachyonLauncher.exe` defaults to `3840x2160` (4K) output (upscaled via DLSS or FSR from internal render scale, e.g. 1440p at Quality or 1080p at Performance).
  - **PS5 Pro profile** in `TachyonLauncher.exe` starts with the monitor's native resolution and uncapped FPS (with Balanced DLSS Ray Reconstruction). Output resolution and upscaling can still be changed in `F10` → Display.
  - **Playing Series X below 4K (to reduce VRAM usage):** You can set output resolution to `2560x1440` (`1440p`), `1920x1080` (`1080p`), `1664x936` (`936p`), or `1280x720` (`720p`) via **`F10` → Display → `Resolution`** (requires restart), `settings.ini` (`resolution = 1440p`), or `$env:LARP_RESOLUTION = '1440p'`. The retail UI pool (`+0x247AD4A`) is patched automatically so HUD/menus stay scaled properly while render-target/G-buffer VRAM drops substantially. Combine with **`--card-budget <MB>`** / **`--stream-budget <MB>`** or **`Texture detail`** in `F10` if needed.
  - When you press **`Alt + Enter`** for Borderless Fullscreen, the window stretches cleanly to fill your monitor.

---

### 3. How do I go Fullscreen?
- Press **`Alt + Enter`** at any time in-game to toggle Borderless Fullscreen.
- Or, in Tachyon, set `LARP_DISPLAY_MODE=borderless` in `env.ini` to start in Borderless Fullscreen automatically every time.

---

### 4. Where are the launchers?

Download and extract the current Tachyon release from [Releases](releases.md). Open `TachyonLauncher.exe`; it includes the runtime, the shader-replace files and the `bin\*.ps1` scripts. Select the title folder and the console profile in the launcher.

---

### 5. Do I still need NVIDIA Profile Inspector? Why did Profile Inspector not stop my crashes?
- **With Tachyon:** **No** — just run `& "C:\path\to\Tachyon\bin\tachyon.exe" nv-profile --mb 2048` (or `1024` on 8 GB GPUs) once from an **Administrator PowerShell**.
- **Why manual Profile Inspector failed for many people:** Early guides sometimes referenced older executable names instead of **`tachyon.exe`**. Adding the wrong executable name leaves `tachyon.exe` at the default 512 MiB heap (our startup `[advisor]` warns you if `tachyon.exe` is still at 512 MiB).
- **Manual NVIDIA Profile Inspector steps (if using stock `tachyon.exe`):**
  1. Open `nvidiaProfileInspector.exe`, click **Create new profile** (sun/star icon), name it `Tachyon`.
  2. Enable the **Show unknown settings** filter icon (top bar) so hidden driver hex keys appear.
  3. Find **`0x001ABC0F`** and set it to **`0x80000000`** (2 GB, for 12 GB+ GPUs) or **`0x40000000`** (1 GB, for 8–10 GB GPUs).
  4. Click **Add application to current profile** and select **`Tachyon\bin\tachyon.exe`** *(ensure you pick `tachyon.exe`)*.
  5. Click **Apply changes** (top right).
- **If an NVIDIA device-removal crash persists after correcting the shader heap:** follow the [D3D12 device-removal diagnostics](troubleshooting-and-crashes.md#2-detailed-fixes-for-common-errors). `LARP_D3D12_DRED=1` records the command list and faulting GPU address. In older logs, `no breadcrumbs (0x887A0004)` means DRED data was unavailable; it is not necessarily the device-removal reason.

---

### 6. Why does my game crash after 5–10 minutes on an 8 GB GPU (e.g., RTX 3070 Laptop / 4060), or have random frame drops while driving?
- **Crashes after 5–10 minutes:**
  1. Verify the NVIDIA shader heap (`0x001ABC0F`) is actually applied to **`tachyon.exe`** (`& "C:\path\to\Tachyon\bin\tachyon.exe" nv-profile` should say `1024 MiB` or `2048 MiB`, not `512 MiB`).
  2. In `Tachyon\data\<title_id>\menu_style.ini`, set **`stream_budget = 2000`** (or `2200`) so streamed textures don't exceed 8 GB VRAM as you drive across the map.
  3. Press **`F10`** in-game and set **Texture detail** to **`1 level down`** if VRAM still hits 100%.
  4. On 16 GB RAM PCs, make sure your Windows **Pagefile (Virtual Memory)** is enabled on an SSD (System Managed or 16–32 GB).
- **Stutters / frame drops in new areas:**
   - Keep the runtime and `cache\` on an SSD. Leave cache directories from another installation behind when upgrading; they are rebuilt for the current runtime.
  - Under **Performance → Memory mode** in the desktop launcher, **Auto** uses full prewarming and tiers memory use. **Low RAM** warms essential pipelines and trims caches when system RAM is tight.
  - To test `LARP_PIPELINE_WAIT_MS=8` or `LARP_KEPT_MIPS_MB=512`, add the variable to `env.ini` and restart.

---

### 7. How do I switch between Gamepad and Keyboard/Mouse?
- **Auto** uses `mixed_input = on` by default, so a mouse, keyboard and controller can be used together. Button icons follow the last device used. To give pad input priority until it has been idle for 300 ms, set `mixed_input = off`.
- Open **`F10` → Controls** to select an input mode or a fixed button icon style. You can also set `LARP_CONTROLS=pad` or `LARP_CONTROLS=mnk` in `env.ini` before launching.

---

### 8. Copying saves crashed Tachyon or started a new game from scratch!
- **Started from scratch:** You must copy **both** `saves\` **and** `storage\` into `Tachyon\data\<title_id>\` (so you have `Tachyon\data\<title_id>\saves\` and `Tachyon\data\<title_id>\storage\`), with no extra nested folder.
- **Crashed on launch after copying:** Do **NOT** copy `settings.ini` or `temp\` from another runtime installation — only copy the **`saves`** and **`storage`** folders! Delete `Tachyon\data\<title_id>\settings.ini` if you accidentally copied another port's settings file.

---

### 9. Where did the source code come from, and what if I don't trust prebuilt `.exe` files?
- All source code in this repository is licensed under `GPL-3.0-or-later`.
- Every line in the Tachyon source is public and auditable via GitHub commit diffs. If you never run prebuilt `.exe` binaries from the internet (good security practice!), simply install Rust + Visual Studio C++ Build Tools + Windows SDK and run `cargo build --release -p larp` yourself.

---

### 10. Can I disable lens flares or the vignette effect?

Set `vignette = off` and `depth_of_field = off` in `Tachyon\data\<title_id>\settings.ini`. The corresponding `env.ini` overrides are `LARP_VIGNETTE=0` and `LARP_DOF=0`. `aim_vignette = off` is also a `settings.ini` setting; `lens_flare = off` is accepted as a compatibility setting. Their effect depends on the title and launcher path.
