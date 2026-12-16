@echo off
setlocal DisableDelayedExpansion
set "RUNTIME=node.exe"
if exist "%~dp0runtime\node.exe" set "RUNTIME=%~dp0runtime\node.exe"
"%RUNTIME%" "%~dp0cli.mjs" setup "%~1"
set "RESULT=%ERRORLEVEL%"
pause
exit /b %RESULT%
