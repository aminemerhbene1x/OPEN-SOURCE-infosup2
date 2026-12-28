@echo off
title Open source showcase - local server
rem Serves this folder at http://localhost so the PhotoCraft WebAssembly demo can run.
rem Double-click to start; close the window to stop. Nothing is installed.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0launcher\serve.ps1"
if errorlevel 1 pause
