@echo off
chcp 65001 >nul
cd /d "%~dp0"
set "EDGE="
for %%P in ("%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe") do if exist %%P set "EDGE=%%~P"
if not defined EDGE (echo Microsoft Edge nao encontrado. Abra o arquivo index.html no navegador. & pause & exit /b)
powershell -NoProfile -ExecutionPolicy Bypass -Command "$s=(New-Object -ComObject WScript.Shell).CreateShortcut([Environment]::GetFolderPath(Desktop)+\INVICTO.lnk); $s.TargetPath=$env:EDGE; $s.Arguments=--app=\"file:///+(Get-Location).Path.Replace(\,/)+/index.html\"; $s.IconLocation=(Get-Location).Path+\icon.ico; $s.WorkingDirectory=(Get-Location).Path; $s.Save()"
echo.
echo Pronto! O atalho INVICTO foi criado na Area de Trabalho.
echo (Nao apague esta pasta: o atalho abre o app daqui.)
pause
