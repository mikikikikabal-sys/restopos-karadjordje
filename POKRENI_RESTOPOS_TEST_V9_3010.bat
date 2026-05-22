@echo off
cd /d "%~dp0"
echo.
echo Pokrecem RestoPOS TEST V9 na localhost:3010...
echo.
if not exist node_modules (
  echo Prvi put pokretanja: instaliram pakete...
  npm install
)
start "" http://localhost:3010
npm run dev -- --host 0.0.0.0 --port 3010
pause
