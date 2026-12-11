param([switch]$NoBrowser, [switch]$Stop)
$ErrorActionPreference = 'Stop'
$projectRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..')).TrimEnd('\', '/')
$serverScript = Join-Path $PSScriptRoot 'dev.mjs'
$port = 4174
if ($env:FLIGHT_ANGLES_PORT -and (
    ![int]::TryParse($env:FLIGHT_ANGLES_PORT, [ref]$port) -or $port -lt 1024 -or $port -gt 65535
)) {
    throw 'FLIGHT_ANGLES_PORT must be a port number between 1024 and 65535.'
}
$previewUrl = "http://127.0.0.1:$port/"
$statusUrl = "${previewUrl}__dev/status"
function Read-Status {
    try { Invoke-RestMethod -Uri $statusUrl -TimeoutSec 2 } catch { $null }
}
function Is-OurServer($status) {
    $status -and $status.app -eq 'flight-angles-dev' -and $status.root.TrimEnd('\', '/') -eq $projectRoot
}
$status = Read-Status
if ($Stop) {
    if (!(Is-OurServer $status)) { Write-Output 'The preview server is already stopped.'; exit 0 }
    $serverProcess = Get-CimInstance Win32_Process -Filter "ProcessId = $($status.pid)"
    if (!$serverProcess -or $serverProcess.Name -ne 'node.exe' -or !$serverProcess.CommandLine.Contains($serverScript)) {
        throw 'The process does not belong to the Flight Angles preview server. It is still running.'
    }
    Stop-Process -Id $status.pid
    Write-Output 'Preview server stopped.'
    exit 0
}
if ($status -and !(Is-OurServer $status)) { throw "Port $port is in use by another preview server." }
if (!(Is-OurServer $status)) {
    $nodeCommand = Get-Command node.exe -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
    if (!$nodeCommand) { throw 'Install Node.js 20 or later and make sure node.exe is on your PATH.' }
    $nodeVersion = & $nodeCommand.Source --version
    if ($LASTEXITCODE -ne 0 -or $nodeVersion -notmatch '^v(\d+)\.' -or [int]$Matches[1] -lt 20) {
        throw 'The development preview requires Node.js 20 or later.'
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
        throw "Could not start Flight Angles. $failure"
    }
}
Write-Output "Flight Angles: $previewUrl"
if (!$NoBrowser) { Start-Process $previewUrl }
