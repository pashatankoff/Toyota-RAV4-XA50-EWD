@echo off
chcp 65001 >nul
title Toyota-RAV4-XA50 EWD - local server
cd /d "%~dp0pub\intro"

where py >nul 2>nul
if %errorlevel%==0 (
  set "PY=py -3"
) else (
  set "PY=python"
)
%PY% --version >nul 2>nul
if %errorlevel% neq 0 (
  echo [ERROR] Python не найден. Установите python.org или откройте START_HERE.html без сервера.
  pause
  exit /b 1
)

echo ============================================================
echo  Toyota-RAV4-XA50 EWD (Electrical Wiring Diagram) - локальный сервер
echo  Сайт:  http://127.0.0.1:8731/ewd.html
echo  Остановка: закройте окно "EWD Server"
echo ============================================================
start "EWD Server" /min cmd /c "%PY% -m http.server 8731 --bind 127.0.0.1"
ping -n 3 127.0.0.1 >nul
start "" "http://127.0.0.1:8731/ewd.html"
echo Сервер запущен в отдельном окне (свернутом).
pause
