# Downloads and upgrades

Download the current Tachyon release from [Releases](https://github.com/dred-rod/tachyon/releases). The Windows x64 package includes the desktop launcher, the runtime and its libraries, and the bundled replacement shaders. It requires a legally obtained Xbox Series (GDK) title directory.

## Upgrading from an older release

Extract the new package into a fresh folder. Copy `data\`, `game-dir.txt`, `launcher.ini`, `bindings.ini`, `controls.ini` and `env.ini` from the old install. Start `TachyonLauncher.exe`.

The first launch after an engine update rebuilds any stale shader/pipeline entries under `cache\`. Do not copy cache directories from another installation: compiled pipeline entries are scoped to the adapter and driver.

## Verifying a download

Run `Get-FileHash .\<downloaded-archive> -Algorithm SHA256` and compare the result with the published checksums. The package also carries its license and third-party notices; source builds reproduce the runtime from the repository.
