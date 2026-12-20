@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
 if exist "%CODEX_TASK_WORKSPACE_NODE%" (
 start "" "http://127.0.0.1:3030"
 "%CODEX_TASK_WORKSPACE_NODE%" server.js
 ) else (
 echo Install Node.js LTS from https://nodejs.org/
 pause
 )
 exit /b
)
start "" "http://127.0.0.1:3030"
node server.js
pause
