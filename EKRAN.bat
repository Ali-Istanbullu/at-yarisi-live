@echo off
rem Oyun acilsin diye biraz bekler, sonra paneli ve yayin penceresini acar.
timeout /t 4 /nobreak >nul
start "" http://127.0.0.1:5190/panel
rem Pencerenin ustu kapaninca Chrome animasyonu durdurmasin (LIVE Studio donuk goruntu almasin).
start "" chrome --app=http://127.0.0.1:5190 --user-data-dir="%LOCALAPPDATA%\AtYarisiEkran" --window-size=540,960 --disable-features=CalculateNativeWinOcclusion --disable-backgrounding-occluded-windows --disable-renderer-backgrounding --disable-background-timer-throttling
