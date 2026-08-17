@echo off
title Capacity Master - Portable Desktop App
color 0A
cls

echo ======================================================================
echo           CAPACITY MASTER - GESTION DE SATURACION PORTATIL
echo ======================================================================
echo.
echo Iniciando aplicacion de escritorio sin instalacion...
echo.

set APP_PATH=%~dp0index.html

:: Try launching Microsoft Edge in standalone App Window Mode
start msedge --app="file:///%APP_PATH%" --window-size=1400,900 --start-maximized 2>nul

if errorlevel 1 (
    :: Fallback to Chrome in App Mode
    start chrome --app="file:///%APP_PATH%" 2>nul
)

if errorlevel 1 (
    :: Fallback to default system browser
    start "" "%APP_PATH%"
)

echo Aplicacion iniciada correctamente. Puedes cerrar esta ventana.
timeout /t 3 >nul
exit
