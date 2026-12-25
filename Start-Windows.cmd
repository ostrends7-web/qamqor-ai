@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
 echo Please install Node.js 22 or newer from https://nodejs.org/ then run this file again.
 pause
 exit /b
)
node preview.mjs --open
pause
