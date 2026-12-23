@echo off
chcp 65001 >nul
cd /d "%~dp0"
title At Yarisi TEST
if not exist node_modules (
  echo Once KUR.bat calistir.
  pause
  exit /b 1
)
start "" /min cmd /c "%~dp0EKRAN.bat"
node src/main.js --test
pause
