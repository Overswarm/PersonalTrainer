@echo off
setlocal
cd /d "%~dp0"

REM ---------------------------------------------------------------------------
REM  PersonalTrainer launcher.
REM  Double-click this file to build (if needed) and open the app in your
REM  default browser. Keep the black window open while you use the app --
REM  closing it stops the program. Close the browser tab and this window
REM  when you're done.
REM ---------------------------------------------------------------------------

where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo  Node.js is required to run PersonalTrainer.
  echo  Install it once from https://nodejs.org  ^(pick the "LTS" button^),
  echo  then double-click RUN.bat again.
  echo.
  pause
  exit /b 1
)

if not exist node_modules (
  echo First-time setup -- installing components. This happens only once and may take a minute...
  call npm install
  if errorlevel 1 (
    echo.
    echo  Setup failed. Please check your internet connection and try again.
    pause
    exit /b 1
  )
)

echo Building the latest version...
call npm run build
if errorlevel 1 (
  echo.
  echo  Build failed. Please send this window's text to whoever set this up.
  pause
  exit /b 1
)

echo.
echo  Opening PersonalTrainer in your browser...
echo  Leave this window open while you use the app.
echo.
call npm run preview -- --open --port 4173
