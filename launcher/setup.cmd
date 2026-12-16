@echo off
setlocal DisableDelayedExpansion
node.exe "%~dp0cli.mjs" setup "%~1"
set "RESULT=%ERRORLEVEL%"
pause
exit /b %RESULT%
