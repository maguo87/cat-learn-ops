@echo off
chcp 65001 >nul
echo 🐱 小猫学运营 - 启动服务
echo =============================
echo.
cd /d "%~dp0server"

:: 检查 node_modules 是否存在，不存在才安装
if not exist "node_modules\" (
    echo 📦 首次启动，安装依赖中...
    call npm install
    echo.
) else (
    echo ✅ 依赖已安装，跳过 npm install
    echo.
)

echo 🚀 启动服务器...
node index.js
echo.
pause
