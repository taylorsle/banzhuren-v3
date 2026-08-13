@echo off
chcp 65001 >nul 2>&1
cd /d "%~dp0"
echo ========================================
echo   班主任模拟器 - 开发测试模式
echo   改代码后浏览器自动刷新
echo ========================================
echo.
echo 正在启动开发服务器...
echo 启动后会自动在浏览器中打开游戏。
echo 关闭此窗口即可停止。
echo.
start "" "http://localhost:3000"
npx vite --host
pause
