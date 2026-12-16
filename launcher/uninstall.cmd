@echo off
setlocal DisableDelayedExpansion
node.exe "%~dp0cli.mjs" uninstall
set "RESULT=%ERRORLEVEL%"
pause
exit /b %RESULT%
