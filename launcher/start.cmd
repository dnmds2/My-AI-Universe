@echo off
setlocal DisableDelayedExpansion
node.exe "%~dp0cli.mjs" start
set "RESULT=%ERRORLEVEL%"
if not "%RESULT%"=="0" pause
exit /b %RESULT%
