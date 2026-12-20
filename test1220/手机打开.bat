@echo off
title Couple Meal Server
chcp 65001 >nul
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js not found. Please install from https://nodejs.org
  echo.
  pause
  exit /b 1
)

echo.
echo  Starting server...
echo  Open the http:// address below on your phone (same WiFi).
echo  Press Ctrl+C to stop.
echo.
node server.js
echo.
echo  Server stopped.
pause
