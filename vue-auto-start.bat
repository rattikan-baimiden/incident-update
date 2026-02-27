@echo off
cd /d %~dp0
cmd /k "npm install -g pm2 && npm install -g pm2-windows-startup && pm2 start cmd --name incident-config -- /c npm run serve -- --port 8080 && pm2 save && pm2-startup install"