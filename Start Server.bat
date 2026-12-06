@echo off
title IoT Smart Home Company - Server

echo.
echo ============================================
echo   IoT Smart Home Company Website
echo ============================================
echo.

REM Change to the script's directory so it works no matter where you run it from
cd /d "%~dp0"

REM Check if Python is available
python --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python is not installed or not in your PATH.
    echo Please install Python from https://python.org and try again.
    echo.
    pause
    exit /b 1
)

REM Start the server
echo Starting server...
echo.
python run.py

REM Keep window open if server crashes or is stopped
echo.
echo Server stopped.
pause
