<#
.SYNOPSIS
Smoke-checks an unpacked Tachyon release directory before publishing.
Verifies root layout, D3D12 Agility SDK, bin\ runtime folders, absence of stale
backup files/folders, CLI startup (`Tachyon.exe --help`), and optional log health.
#>
[CmdletBinding()]
param(
    [string]$ReleaseDir = 'C:\Games\Tachyon',
    [string]$LogPath = '',
    [switch]$CheckPackClean
)

$ErrorActionPreference = 'Stop'
$failures = New-Object System.Collections.Generic.List[string]
$warnings = New-Object System.Collections.Generic.List[string]

function Check-Item([bool]$ok, [string]$label, [string]$detail = '') {
    if ($ok) {
        Write-Host "[OK]   $label" -ForegroundColor Green
    } else {
        $msg = if ($detail) { "$label ($detail)" } else { $label }
        Write-Host "[FAIL] $msg" -ForegroundColor Red
        $failures.Add($msg)
    }
}

Write-Host "=== Tachyon release smoke check: $ReleaseDir ==="
Check-Item (Test-Path -LiteralPath $ReleaseDir -PathType Container) 'Release directory exists' $ReleaseDir

foreach ($rel in @(
    'Tachyon.exe',
    'TachyonLauncher.exe',
    'CHANGELOG.md',
    'D3D12\D3D12Core.dll'
)) {
    $full = Join-Path $ReleaseDir $rel
    Check-Item (Test-Path -LiteralPath $full -PathType Leaf) "File: $rel" $full
}

$bin = Join-Path $ReleaseDir 'bin'
Check-Item (Test-Path -LiteralPath $bin -PathType Container) 'Directory: bin\' $bin

foreach ($sub in @(
    'shader-replace',
    'dlss',
    'dlss-int8',
    'dlss-nr-compat',
    'streamline',
    'xess',
    'fsr',
    'dittosr',
    'mfg',
    'lang',
    'presets'
)) {
    $dir = Join-Path $bin $sub
    $exists = Test-Path -LiteralPath $dir -PathType Container
    $nonEmpty = $exists -and @(Get-ChildItem -LiteralPath $dir -Force -ErrorAction SilentlyContinue).Count -gt 0
    Check-Item $nonEmpty "Runtime dir: bin\$sub" $(if (-not $exists) { 'missing' } else { 'empty' })
}

# Stale backup directories/files that bloat releases or trigger startup warnings.
$staleDirs = @()
if (Test-Path -LiteralPath $bin) {
    $staleDirs += @(Get-ChildItem -LiteralPath $bin -Directory -ErrorAction SilentlyContinue |
        Where-Object { $_.Name -match '^(shader-replace\.|.*(old|disabled|bak|full-vodka))' } |
        ForEach-Object { "bin\$($_.Name)" })
}
if (Test-Path -LiteralPath (Join-Path $ReleaseDir 'ab-test')) {
    $staleDirs += 'ab-test'
}
Check-Item ($staleDirs.Count -eq 0) 'No stale backup folders' ($staleDirs -join ', ')

$sr = Join-Path $bin 'shader-replace'
$staleSr = @()
if (Test-Path -LiteralPath $sr) {
    $staleSr = @(Get-ChildItem -LiteralPath $sr -File -ErrorAction SilentlyContinue |
        Where-Object { $_.Name -match '\.(bak|orig|disabled)' } |
        ForEach-Object { $_.Name })
}
Check-Item ($staleSr.Count -eq 0) 'No refused backup files in bin\shader-replace' ($staleSr -join ', ')

if ($CheckPackClean) {
    $userItems = @(
        'data', 'logs', 'cache', 'saves-backup',
        'game-dir.txt', 'bindings.ini', 'controls.ini', 'launcher.ini'
    ) | Where-Object { Test-Path -LiteralPath (Join-Path $ReleaseDir $_) }
    Check-Item ($userItems.Count -eq 0) 'Clean archive (no user data/cache/logs)' ($userItems -join ', ')
}

# Verify Tachyon.exe starts and prints CLI help cleanly.
$exe = Join-Path $ReleaseDir 'Tachyon.exe'
if (Test-Path -LiteralPath $exe -PathType Leaf) {
    $prevEap = $ErrorActionPreference
    $ErrorActionPreference = 'Continue'
    $helpOut = (& $exe --help 2>&1 | Out-String)
    $helpCode = $LASTEXITCODE
    $ErrorActionPreference = $prevEap
    Check-Item ($helpCode -eq 0 -and $helpOut -match 'Run an Xbox Series title') 'Tachyon.exe --help runs cleanly' "exit=$helpCode"
}

# Optional log scan for runtime warnings/errors.
if ($LogPath -and (Test-Path -LiteralPath $LogPath -PathType Leaf)) {
    Write-Host "=== Log health scan: $LogPath ==="
    $patterns = @(
        @{ Name = 'Shader replacement refused'; Regex = 'shader replacement refused' },
        @{ Name = 'Unknown settings key';       Regex = 'unknown key `[^`]+`, ignored' },
        @{ Name = 'DLSS 5 NR missing';          Regex = 'Install DLSS 5 NR via Get Runtimes' },
        @{ Name = 'GPU device hang/removed';    Regex = 'DXGI_ERROR_DEVICE_(HUNG|REMOVED)|device removed' },
        @{ Name = 'Rust panic';                 Regex = 'panicked at ' }
    )
    foreach ($p in $patterns) {
        $hits = @(Select-String -LiteralPath $LogPath -Pattern $p.Regex -CaseSensitive:$false)
        if ($hits.Count -gt 0) {
            $msg = "$($p.Name): $($hits.Count) hit(s)"
            Write-Host "[WARN] $msg" -ForegroundColor Yellow
            $warnings.Add($msg)
        } else {
            Write-Host "[OK]   No $($p.Name)" -ForegroundColor Green
        }
    }
}

Write-Host ''
if ($failures.Count -gt 0) {
    Write-Host "Smoke check FAILED: $($failures.Count) failure(s), $($warnings.Count) warning(s)." -ForegroundColor Red
    exit 1
}
Write-Host "Smoke check PASSED ($($warnings.Count) warning(s))." -ForegroundColor Green
