@echo off
setlocal
cargo build --manifest-path "%~dp0Cargo.toml" --profile dist -p larp
if errorlevel 1 exit /b %errorlevel%
copy /y "%~dp0target\dist\larp.exe" "%~dp0..\runtime-test\bin\larp.exe" >nul
echo Built final dist larp.exe and copied to runtime-test\bin\larp.exe
