@echo off
chcp 65001 >nul 2>&1
cd /d "%~dp0"
echo ========================================
echo   班主任模拟器 - 正式版
echo ========================================
echo.
echo 正在构建最新版本...
npx vite build
echo.
echo 启动游戏...
start "" ".\node_modules\electron\dist\electron.exe" .
exit
