# Windows launcher

Use `TachyonLauncher.exe` from the current Tachyon package. Select the title folder and a console profile (Series S, Series X, or PS5 Pro) in the launcher. **Performance → Memory mode** offers Auto and Low RAM. The launcher runs the universal x86-64-v3 `bin\tachyon.exe` build.

The first start builds `cache\`. **F10** opens the settings menu. Auto input accepts keyboard, mouse and controller together and updates the on-screen icons as you switch devices (#66).

The old `.bat` launcher templates were removed. Use the desktop launcher or the current `bin\*.ps1` scripts; input-device choices and icon styles are configured by the launcher and `F10` instead.

For NVIDIA shader heap setup, see the [quick-start guide](../setup-and-quickstart.md#step-2--apply-the-nvidia-shader-heap-fix-nvidia-gpus-only).

## Optional: External MFG Unlocker (RTX 20/30)

RTX 40 (Ada) GPUs use Tachyon's built-in 3x–6x DLSS Multi Frame Generation unlocker by default (#101) (`LARP_MFG_UNLOCKER` unset or `auto`); `LARP_MFG_UNLOCKER=0` or `F10` -> **MFG Unlocker** -> off turns it off. RTX 50 (Blackwell) supports up to `6x` natively, and under `auto` the launcher does not load an unlocker DLL found on disk there. Neither needs an external DLL.

If you use a third-party `MFGUnlocker.dll` or `winmm.dll` (for example on RTX 20/30 alongside NVIDIA Streamline DLLs in `bin\streamline\`):

1. **Auto-discovery (recommended):** Place `MFGUnlocker.dll` or `winmm.dll` in `Tachyon\mfg\`, `Tachyon\bin\mfg\`, or `%LOCALAPPDATA%\larp\mfg-unlocker\`, and enable `LARP_MFG_UNLOCKER=1` (or `F10` -> **MFG Unlocker**).
2. **Custom DLL path.** In `env.ini`, set `LARP_MFG_UNLOCKER=1` and `LARP_MFG_UNLOCKER_DLL` to the full path of the DLL.

> [!NOTE]
> On RTX 20/30, an external unlocker's NGX detours can break DLSS SuperSampling (`0xBAD00004`, `#818`/`#1080`) while Streamline Frame Generation continues to work; see [docs/environment-variables.md](../environment-variables.md) for details.
