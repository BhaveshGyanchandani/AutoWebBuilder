@echo off
rem One-click launcher for Windows: sets everything up and runs the whole platform.
rem Double-click this file (or run it from a terminal). Press Ctrl+C to stop.
cd /d "%~dp0"
title Website Platform

rem pnpm lives in the npm global folder, which is often missing from PATH
set "PATH=%PATH%;%APPDATA%\npm"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js was not found. Install Node 20 or newer from https://nodejs.org and run this again.
  pause
  exit /b 1
)

where pnpm >nul 2>nul
if errorlevel 1 (
  echo pnpm was not found - installing it once...
  call npm install -g pnpm@9.12.0
)

call pnpm start:all -- --open
echo.
echo The platform has stopped.
pause
