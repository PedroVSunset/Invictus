@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ============================================
echo   Gerando o instalador do INVICTO
echo ============================================
where node >nul 2>nul
if errorlevel 1 goto semnode
echo.
echo [1/2] Instalando dependencias (pode demorar)...
call npm install
if errorlevel 1 goto erro
echo.
echo [2/2] Criando o instalador...
call npm run dist
if errorlevel 1 goto erro
echo.
echo PRONTO! Abra o arquivo "INVICTO Setup" na pasta "dist" para instalar.
start "" "%~dp0dist"
pause
exit /b
:semnode
echo.
echo Node.js nao encontrado. Instale a versao LTS em https://nodejs.org,
echo feche esta janela e de dois cliques neste arquivo de novo.
pause
exit /b
:erro
echo.
echo Algo deu errado. Tire um print desta janela e me envie.
echo Dica: clique com o botao direito neste arquivo e escolha
echo "Executar como administrador", depois tente de novo.
pause
