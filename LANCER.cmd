@echo off
setlocal
cd /d "%~dp0"
where node.exe >nul 2>&1
if errorlevel 1 (
  echo Installez Node.js LTS depuis https://nodejs.org/ puis relancez ce fichier.
  pause
  exit /b 1
)
set PORT=4011
node.exe serveur.js --ouvrir
if errorlevel 1 pause
