@echo off
echo Starting MyHub Dashboard server...
echo.
echo Once started, open this in your browser:
echo   http://localhost:8765/dashboard.html
echo.
echo Press Ctrl+C to stop the server.
echo.
cd /d "%~dp0"
python -m http.server 8765
pause
