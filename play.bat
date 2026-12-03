@echo off
chcp 65001 >nul
title DC BON 全明星戰棋 V5 3D 啟動器
cd /d "%~dp0"

echo 正在啟動《DC BON 全明星戰棋》V5 3D 本地伺服器...
start "" "http://localhost:5173"

where python >nul 2>nul
if %errorlevel%==0 (
    python -m http.server 5173
    goto :eof
)

where py >nul 2>nul
if %errorlevel%==0 (
    py -m http.server 5173
    goto :eof
)

where npx >nul 2>nul
if %errorlevel%==0 (
    npx --yes serve -l 5173 .
    goto :eof
)

echo [錯誤] 找不到 Python 或 Node.js，請先安裝 Python 或 Node.js，或直接在 GitHub 專案 Settings -^> Pages 開啟線上遊玩！
pause
