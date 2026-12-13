$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $projectRoot

if (-not (Get-Command node -ErrorAction SilentlyContinue) -or -not (Get-Command npm -ErrorAction SilentlyContinue)) {
    Write-Error "Node.js LTS nao foi encontrado. Instale em https://nodejs.org e abra um novo terminal."
    exit 1
}

Write-Host "Instalando dependencias..." -ForegroundColor Cyan
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Error "Falha ao instalar dependencias (npm install)."
    exit $LASTEXITCODE
}

Write-Host "Gerando o instalador do INVICTO..." -ForegroundColor Cyan
npm run dist
if ($LASTEXITCODE -ne 0) {
    Write-Error "Falha ao gerar o instalador (npm run dist)."
    exit $LASTEXITCODE
}

$distPath = Join-Path $projectRoot "dist"
$installer = Get-ChildItem -Path $distPath -Filter "INVICTO Setup*.exe" -File | Select-Object -First 1
if (-not $installer) {
    throw "A compilacao terminou, mas nenhum instalador INVICTO Setup*.exe foi encontrado em $distPath"
}

Write-Host "Instalador criado: $($installer.FullName)" -ForegroundColor Green
Start-Process explorer.exe -ArgumentList $distPath
