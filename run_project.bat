@echo off
echo ========================================================
echo  Starting Smart PDS (FlowSlot)
echo ========================================================
echo.

echo Starting Backend Server & Web Portals (Port 5000)...
start "Smart PDS - Web Server" cmd /k "npm run dev"

echo Waiting for server to start...
timeout /t 3 /nobreak >nul

echo Opening Browser...
start http://localhost:5000/
