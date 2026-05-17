@echo off
title 无畏契约陪练 获客系统

echo ========================================
echo   无畏契约手游陪练 · 获客系统
echo ========================================
echo.
echo ⚠️ 请先打开电脑微信并登录
echo.

echo [1/4] 启动服务器...
start "Svr" cmd /k "cd /d C:\Users\Jue\Desktop\俱乐部\server && set NODE_ENV=production && echo 服务器启动中... && node app.js"
timeout /t 3 >nul

echo [2/4] 启动微信桥接...
start "Wx" cmd /k "cd /d C:\Users\Jue\Desktop\俱乐部\server\bot && echo 微信桥接启动中... && python wcferry_bridge.py"
timeout /t 3 >nul

echo [3/4] 启动消息处理...
start "Msg" cmd /k "cd /d C:\Users\Jue\Desktop\俱乐部\server\bot && echo 消息处理启动中... && node connect_wechat.js"
timeout /t 2 >nul

echo [4/4] 启动公网隧道...
start "Tun" cmd /k ""C:\Program Files (x86)\cloudflared\cloudflared.exe" tunnel --url http://localhost:3001"
timeout /t 5 >nul

echo.
echo ✅ 全部启动
echo.
echo http://localhost:3001 - H5页面
echo http://localhost:3001/admin - 管理后台 (密码 admin123)
echo.
echo 4个窗口正在运行中，不要关
echo.

start "" "http://localhost:3001"
start "" "http://localhost:3001/admin"

pause
