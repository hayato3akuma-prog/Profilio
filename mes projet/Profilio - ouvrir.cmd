@echo off
cd /d "%~dp0"
where.exe node >nul 2>nul
if errorlevel 1 (
  echo Node.js est necessaire pour ouvrir Profilio.
  pause
  exit /b 1
)
where.exe git >nul 2>nul
if errorlevel 1 (
  echo Git est necessaire pour publier sur GitHub.
  pause
  exit /b 1
)
node server.js --publish --open
if errorlevel 1 pause
