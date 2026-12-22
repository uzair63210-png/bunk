@echo off
cd /d "%~dp0"
powershell.exe -NoProfile -Command "if(!$env:GEMINI_API_KEY){$secret=Read-Host 'Gemini API key (hidden)' -AsSecureString; $env:GEMINI_API_KEY=[Net.NetworkCredential]::new('', $secret).Password}; node .\teacher.cjs"
if errorlevel 1 pause
