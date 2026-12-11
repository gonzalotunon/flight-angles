param([switch]$NoBrowser, [switch]$Stop)
$ErrorActionPreference = 'Stop'
$projectRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..')).TrimEnd('\', '/')
$serverScript = Join-Path $PSScriptRoot 'dev.mjs'
$previewUrl = 'http://127.0.0.1:4174/'
$statusUrl = 'http://127.0.0.1:4174/__dev/status'
function Read-Status {
    try { Invoke-RestMethod -Uri $statusUrl -TimeoutSec 2 } catch { $null }
}
function Is-OurServer($status) {
    $status -and $status.app -eq 'astroview-visor-dev' -and $status.root.TrimEnd('\', '/') -eq $projectRoot
}
$status = Read-Status
if ($Stop) {
    if (!(Is-OurServer $status)) { Write-Output 'La vista previa de este proyecto ya esta detenida.'; exit 0 }
    $serverProcess = Get-CimInstance Win32_Process -Filter "ProcessId = $($status.pid)"
    if (!$serverProcess -or $serverProcess.Name -ne 'node.exe' -or !$serverProcess.CommandLine.Contains($serverScript)) {
        throw 'El proceso no coincide con el servidor de Astroview Visor. No se ha detenido.'
    }
    Stop-Process -Id $status.pid
    Write-Output 'Vista previa detenida.'
    exit 0
}
if ($status -and !(Is-OurServer $status)) { throw 'El puerto 4173 esta ocupado por otro proyecto.' }
if (!(Is-OurServer $status)) {
    $nodeCommand = Get-Command node -ErrorAction SilentlyContinue
    $nodePath = if ($nodeCommand) { $nodeCommand.Source } else {
        Join-Path $env:USERPROFILE '.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe'
    }
    if (!(Test-Path -LiteralPath $nodePath)) { throw 'No se encuentra Node.js (20 o posterior). Revisa README.md.' }
    $logRoot = Join-Path $projectRoot '.dev'
    New-Item -ItemType Directory -Path $logRoot -Force | Out-Null
    $process = Start-Process -FilePath $nodePath -ArgumentList @(('"' + $serverScript + '"')) -WorkingDirectory $projectRoot -WindowStyle Hidden -PassThru -RedirectStandardOutput (Join-Path $logRoot 'server.log') -RedirectStandardError (Join-Path $logRoot 'server-error.log')
    for ($attempt = 0; $attempt -lt 40; $attempt++) {
        Start-Sleep -Milliseconds 150
        $status = Read-Status
        if (Is-OurServer $status) { break }
        $process.Refresh()
        if ($process.HasExited) { break }
    }
    if (!(Is-OurServer $status)) {
        $failure = Get-Content -LiteralPath (Join-Path $logRoot 'server-error.log') -Tail 8 -ErrorAction SilentlyContinue
        throw "No se pudo iniciar Astroview Visor. $failure"
    }
}
Write-Output "Astroview Visor: $previewUrl"
if (!$NoBrowser) { Start-Process $previewUrl }
