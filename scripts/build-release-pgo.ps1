<#
.SYNOPSIS
Reproducible PGO + ISA release build script for Tachyon.
Supports portable (x86-64-v3), znver5 (-C target-cpu=znver5), and alderlake (-C target-cpu=alderlake)
with separate PGO profile directories and SHA-256 manifest output.
#>
[CmdletBinding()]
param(
    [ValidateSet('portable', 'znver5', 'alderlake')]
    [string]$Isa = 'portable',
    [ValidateSet('generate', 'use', 'plain')]
    [string]$PgoMode = 'use',
    [string]$ProfileDir = '',
    [string]$TrainCommand = '',
    [string]$TrainScenario = 'manual',
    [string]$OutDir = 'dist',
    [string]$Toolchain = ''
)

$ErrorActionPreference = 'Stop'
$RepoRoot = Split-Path -Parent $PSScriptRoot
Push-Location $RepoRoot
try {
    if (-not $Toolchain) {
        $Toolchain = (rustc --version).Trim()
    }
    Write-Host "Toolchain: $Toolchain"
    Write-Host "ISA: $Isa | PGO Mode: $PgoMode"

    if (-not $ProfileDir) {
        $ProfileDir = Join-Path $RepoRoot "target\pgo-$Isa"
    }
    $MergedProf = Join-Path $ProfileDir "merged.profdata"

    $isaFlags = switch ($Isa) {
        'portable'  { '-C target-cpu=x86-64-v3' }
        'znver5'    { '-C target-cpu=znver5' }
        'alderlake' { '-C target-cpu=alderlake' }
    }

    # Do not bake the builder's home path or checkout path into panic strings.
    $privacyFlags = "--remap-path-prefix=$($env:USERPROFILE)=.home --remap-path-prefix=$RepoRoot=."
    if ($env:CARGO_HOME) {
        $privacyFlags += " --remap-path-prefix=$($env:CARGO_HOME)=.cargo-home"
    }

    if ($PgoMode -eq 'generate') {
        New-Item -ItemType Directory -Force -Path $ProfileDir | Out-Null
        $env:RUSTFLAGS = "$isaFlags $privacyFlags -Cprofile-generate=$ProfileDir".Trim()
    } elseif ($PgoMode -eq 'use') {
        if (-not (Test-Path -LiteralPath $MergedProf)) {
            $rawFiles = Get-ChildItem -Path $ProfileDir -Filter '*.profraw' -ErrorAction SilentlyContinue
            if (-not $rawFiles) {
                throw "No merged.profdata or *.profraw found in $ProfileDir. Run with -PgoMode generate first."
            }
            $llvmProfdata = Get-Command llvm-profdata -ErrorAction SilentlyContinue
            $llvmProfdataPath = if ($llvmProfdata) {
                $llvmProfdata.Source
            } else {
                $sysroot = (rustc --print sysroot).Trim()
                (Get-ChildItem -Path $sysroot -Recurse -Filter 'llvm-profdata.exe' -ErrorAction SilentlyContinue | Select-Object -First 1).FullName
            }
            if (-not $llvmProfdataPath) {
                throw "llvm-profdata.exe not found (install llvm-tools-preview via rustup component add llvm-tools)"
            }
            & $llvmProfdataPath merge -o $MergedProf @($rawFiles.FullName)
            if ($LASTEXITCODE -ne 0) { throw "llvm-profdata merge failed" }
        }
        $env:RUSTFLAGS = "$isaFlags $privacyFlags -Cprofile-use=$MergedProf -Cllvm-args=-pgo-warn-missing-function=false".Trim()
    } else {
        $env:RUSTFLAGS = "$isaFlags $privacyFlags".Trim()
    }

    $cargoProfile = if ($Isa -eq 'znver5') { 'release-znver5' } else { 'release' }
    cargo build --profile $cargoProfile -p larp
    if ($LASTEXITCODE -ne 0) { throw "cargo build -p larp failed" }

    cargo build --manifest-path (Join-Path $RepoRoot 'launcher\Cargo.toml') --release -p tachyon-launcher
    if ($LASTEXITCODE -ne 0) { throw "cargo build -p tachyon-launcher failed" }

    $targetSub = if ($cargoProfile -eq 'release') { 'release' } else { $cargoProfile }
    $larpExe = Join-Path $RepoRoot "target\$targetSub\larp.exe"
    $launcherExe = Join-Path $RepoRoot "launcher\target\release\tachyon-launcher.exe"

    $destDir = Join-Path $RepoRoot "$OutDir\$Isa-$PgoMode"
    New-Item -ItemType Directory -Force -Path $destDir | Out-Null
    $outTachyon = Join-Path $destDir 'Tachyon.exe'
    $outLauncher = Join-Path $destDir 'TachyonLauncher.exe'
    Copy-Item -Force $larpExe $outTachyon
    Copy-Item -Force $launcherExe $outLauncher

    $shaLines = @(
        "toolchain=$Toolchain"
        "isa=$Isa"
        "pgo_mode=$PgoMode"
        "train_scenario=$TrainScenario"
        "$((Get-FileHash $outTachyon -Algorithm SHA256).Hash.ToLower())  Tachyon.exe"
        "$((Get-FileHash $outLauncher -Algorithm SHA256).Hash.ToLower())  TachyonLauncher.exe"
    )
    $shaPath = Join-Path $destDir 'SHA256SUMS.txt'
    $shaLines | Set-Content -Encoding UTF8 $shaPath

    if ($PgoMode -eq 'generate' -and $TrainCommand) {
        Write-Host "Running PGO training scenario ($TrainScenario): $TrainCommand"
        Invoke-Expression $TrainCommand
        if ($LASTEXITCODE -ne 0) { throw "PGO training command failed with exit code $LASTEXITCODE" }
        $rawFiles = Get-ChildItem -Path $ProfileDir -Filter '*.profraw' -ErrorAction SilentlyContinue
        if (-not $rawFiles) { throw "Training produced no *.profraw files in $ProfileDir" }
        $llvmProfdata = Get-Command llvm-profdata -ErrorAction SilentlyContinue
        $llvmProfdataPath = if ($llvmProfdata) {
            $llvmProfdata.Source
        } else {
            $sysroot = (rustc --print sysroot).Trim()
            (Get-ChildItem -Path $sysroot -Recurse -Filter 'llvm-profdata.exe' -ErrorAction SilentlyContinue | Select-Object -First 1).FullName
        }
        if (-not $llvmProfdataPath) { throw "llvm-profdata.exe not found" }
        & $llvmProfdataPath merge -o $MergedProf @($rawFiles.FullName)
        if ($LASTEXITCODE -ne 0) { throw "llvm-profdata merge failed" }
        Write-Host "Merged $($rawFiles.Count) profraw file(s) into $MergedProf"
    }

    $gitCommit = (git rev-parse --short HEAD 2>$null)
    $profCount = @(Get-ChildItem -Path $ProfileDir -Filter '*.profraw' -ErrorAction SilentlyContinue).Count
    $profSha = if (Test-Path -LiteralPath $MergedProf) {
        (Get-FileHash $MergedProf -Algorithm SHA256).Hash.ToLower()
    } else {
        ''
    }
    @{
        toolchain      = $Toolchain
        git_commit     = "$gitCommit".Trim()
        isa            = $Isa
        pgo_mode       = $PgoMode
        train_scenario = $TrainScenario
        profile_path   = $MergedProf
        profile_sha256 = $profSha
        profraw_count  = $profCount
    } | ConvertTo-Json | Set-Content -Encoding UTF8 (Join-Path $destDir 'build_manifest.json')
    Write-Host "Artifacts written to $destDir"
    $shaLines | ForEach-Object { Write-Host "  $_" }
} finally {
    Pop-Location
}
