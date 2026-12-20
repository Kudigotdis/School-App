@echo off
setlocal
cd /d "%~dp0"
set PORT=8080

echo.
echo   School Hub - local server
echo   URL: http://localhost:%PORT%/index.html
echo   Press Ctrl+C in this window to stop the server.
echo.

where py >nul 2>&1
if not errorlevel 1 (
    start "" "http://localhost:%PORT%/index.html"
    py "%~dp0serve.py" %PORT%
    if errorlevel 1 pause
    goto :done
)

where python >nul 2>&1
if not errorlevel 1 (
    start "" "http://localhost:%PORT%/index.html"
    python "%~dp0serve.py" %PORT%
    if errorlevel 1 pause
    goto :done
)

where npx >nul 2>&1
if not errorlevel 1 (
    start "" "http://localhost:%PORT%/index.html"
    npx --yes serve -l %PORT% .
    goto :done
)

echo.
echo   WARNING: Python and Node.js were not found on PATH.
echo.
echo   Falling back to file:// mode.
echo   In file:// mode, Chrome treats every HTML file as a separate
echo   origin, so IndexedDB data will NOT be shared between the
echo   portal and the games. Games will run on built-in seed data only.
echo.
echo   Install Python 3 (https://python.org) or Node.js (https://nodejs.org)
echo   and re-run start.bat for the full experience.
echo.
start "" "index.html"
pause

:done
endlocal