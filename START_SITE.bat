@echo off
title Vaagai Dry Fruits and Nuts - Local Server (Port 5173)
cd /d "%~dp0"
echo ============================================
echo   Vaagai Dry Fruits and Nuts
echo ============================================
echo   Customer site : http://localhost:5173/
echo   Products page : http://localhost:5173/products
echo   Admin panel   : http://localhost:5173/admin
echo ============================================
echo Keep this window open while using the site.
echo.
start "" http://localhost:5173/
npm run dev -- --port 5173 --strictPort --host
pause
