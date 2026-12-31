@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul || (echo Falta Node.js 24 o posterior: https://nodejs.org & pause & exit /b 1)
if not exist datos mkdir datos
if "%PORT%"=="" set PORT=4800
if "%1"=="" start "" /b cmd /c "timeout /t 4 /nobreak >nul & start http://127.0.0.1:%PORT%"
echo Deja abierta esta ventana. Cierrala para apagar la aplicacion.
node servidor.mjs
if "%1"=="" pause
