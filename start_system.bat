@echo off
title Smart PDS System Launcher
echo ========================================================
echo  Starting Automated Time Slot Booking System (FlowSlot)
echo ========================================================
echo.

echo [1/3] Starting ML Prediction API (Port 5001)...
if exist ".venv\Scripts\python.exe" (
    start "Smart PDS - ML Service" cmd /k ".venv\Scripts\python.exe ml_api.py"
) else (
    start "Smart PDS - ML Service" cmd /k "python ml_api.py"
)

timeout /t 2 /nobreak >nul

echo [2/3] Starting Backend Server & Web Portals (Port 5000)...
start "Smart PDS - Web Server" cmd /k "npm run dev"

timeout /t 2 /nobreak >nul

echo [3/3] Opening Smart PDS Portal in your default browser...
start http://localhost:5000/

echo.
echo ========================================================
echo  System Started Successfully!
echo  Main App:      http://localhost:5000/
echo  Admin Portal:  http://localhost:5000/admin.html
echo  Customer App:  http://localhost:5000/customer-login.html
echo  Gov Portal:    http://localhost:5000/gov.html
echo  Tokens Screen: http://localhost:5000/tokens.html
echo  ML Model API:  http://127.0.0.1:5001/predict
echo ========================================================
pause
