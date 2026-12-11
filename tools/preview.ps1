param([switch]$NoBrowser, [switch]$Stop)
$ErrorActionPreference = 'Stop'
$projectRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..')).TrimEnd('\', '/')
$serverScript = Join-Path $PSScriptRoot 'dev.mjs'
$port = 4174
if ($env:ANGULOS_DE_VUELO_PORT -and (
    ![int]::TryParse($env:ANGULOS_DE_VUELO_PORT, [ref]$port) -or $port -lt 1024 -or $port -gt 65535
)) {
    throw 'ANGULOS_DE_VUELO_PORT debe ser un puerto entre 1024 y 65535.'
}
$previewUrl = "http://127.0.0.1:$port/"
$statusUrl = "${previewUrl}__dev/status"
function Read-Status {
    try { Invoke-RestMethod -Uri $statusUrl -TimeoutSec 2 } catch { $null }
}
function Is-OurServer($status) {
    $status -and $status.app -eq 'angulos-de-vuelo-dev' -and $status.root.TrimEnd('\', '/') -eq $projectRoot
}
$status = Read-Status
if ($Stop) {
    if (!(Is-OurServer $status)) { Write-Output 'La vista previa de este proyecto ya esta detenida.'; exit 0 }
    $serverProcess = Get-CimInstance Win32_Process -Filter "ProcessId = $($status.pid)"
    if (!$serverProcess -or $serverProcess.Name -ne 'node.exe' -or !$serverProcess.CommandLine.Contains($serverScript)) {
        throw 'El proceso no coincide con el servidor de Ángulos de vuelo. No se ha detenido.'
    }
    Stop-Process -Id $status.pid
    Write-Output 'Vista previa detenida.'
    exit 0
}
if ($status -and !(Is-OurServer $status)) { throw "El puerto $port pertenece a otra vista previa." }
if (!(Is-OurServer $status)) {
    $nodeCommand = Get-Command node.exe -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
    if (!$nodeCommand) { throw 'Instala Node.js 20 o posterior y comprueba que node.exe este en el PATH.' }
    $nodeVersion = & $nodeCommand.Source --version
    if ($LASTEXITCODE -ne 0 -or $nodeVersion -notmatch '^v(\d+)\.' -or [int]$Matches[1] -lt 20) {
        throw 'La vista previa de desarrollo requiere Node.js 20 o posterior.'
    }
    $logRoot = Join-Path $projectRoot '.dev'
    New-Item -ItemType Directory -Path $logRoot -Force | Out-Null
    $process = Start-Process -FilePath $nodeCommand.Source -ArgumentList @(('"' + $serverScript + '"')) -WorkingDirectory $projectRoot -WindowStyle Hidden -PassThru -RedirectStandardOutput (Join-Path $logRoot 'server.log') -RedirectStandardError (Join-Path $logRoot 'server-error.log')
    for ($attempt = 0; $attempt -lt 40; $attempt++) {
        Start-Sleep -Milliseconds 150
        $status = Read-Status
        if (Is-OurServer $status) { break }
        $process.Refresh()
        if ($process.HasExited) { break }
    }
    if (!(Is-OurServer $status)) {
        $failure = Get-Content -LiteralPath (Join-Path $logRoot 'server-error.log') -Tail 8 -ErrorAction SilentlyContinue
        throw "No se pudo iniciar Ángulos de vuelo. $failure"
    }
}
Write-Output "Ángulos de vuelo: $previewUrl"
if (!$NoBrowser) { Start-Process $previewUrl }
