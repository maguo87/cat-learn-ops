@echo off
chcp 65001 >nul
echo =============================
echo   Cat Learn Ops Server
echo =============================
echo.

set SERVER_DIR=%~dp0server

if not exist "%SERVER_DIR%\node_modules\" (
    echo [1/2] Installing dependencies...
    cd /d "%SERVER_DIR%"
    call npm install
) else (
    echo [1/2] Dependencies ready.
)

echo [2/2] Starting server...
cd /d "%SERVER_DIR%"
node index.js

pause
