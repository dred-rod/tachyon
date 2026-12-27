@echo off
setlocal
cargo build --manifest-path "%~dp0Cargo.toml" --profile test-fast -p larp
if errorlevel 1 exit /b %errorlevel%
copy /y "%~dp0target\test-fast\larp.exe" "%~dp0..\runtime-test\bin\larp.exe" >nul
echo Built test-fast larp.exe and copied to runtime-test\bin\larp.exe
