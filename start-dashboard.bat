@echo off
title MyHub Dashboard Launcher
cd /d "%~dp0"

echo ======================================================
echo          Starting MyHub Dashboard Server...
echo ======================================================
echo.

:: 1. Check for Node.js (Installed & fast)
where node >nul 2>nul
if %errorlevel% == 0 (
    echo [OK] Launching with Node.js...
    node server.js
    goto end
)

:: 2. Check for Python Launcher (py)
where py >nul 2>nul
if %errorlevel% == 0 (
    echo [OK] Launching with Python (py)...
    start "" http://localhost:8765/dashboard.html
    py -m http.server 8765
    goto end
)

:: 3. Check for standard Python (python)
where python >nul 2>nul
if %errorlevel% == 0 (
    echo [OK] Launching with Python...
    start "" http://localhost:8765/dashboard.html
    python -m http.server 8765
    goto end
)

:: 4. Direct Browser Fallback
echo [INFO] No server runtime detected. Opening directly in browser...
start "" "%~dp0dashboard.html"

:end
pause
