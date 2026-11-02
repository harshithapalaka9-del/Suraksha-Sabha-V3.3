$ErrorActionPreference = 'Stop'
$hostAddress = '127.0.0.1'
$appDirectory = Split-Path -Parent $MyInvocation.MyCommand.Path
$nodePath = (Get-Command node -ErrorAction Stop).Source
$serverPath = Join-Path $appDirectory 'server.js'
$version = '3.3'
$selectedUrl = $null

function Get-HealthyUrl([int]$port) {
    try {
        $health = Invoke-RestMethod -Uri "http://${hostAddress}:$port/api/health" -TimeoutSec 1
        if ($health.ok -and $health.version -eq $version) { return "http://${hostAddress}:$port" }
    } catch { }
    return $null
}

# Reuse this version if it is already running; otherwise try a short local port range.
for ($port = 4173; $port -le 4183; $port++) {
    $selectedUrl = Get-HealthyUrl $port
    if ($selectedUrl) { break }

    $stdout = Join-Path $env:TEMP 'suraksha-sabha-v3-server-out.log'
    $stderr = Join-Path $env:TEMP 'suraksha-sabha-v3-server-error.log'
    $process = Start-Process -FilePath $nodePath -ArgumentList @('"' + $serverPath + '"', [string]$port) -WorkingDirectory $appDirectory -WindowStyle Hidden -PassThru -RedirectStandardOutput $stdout -RedirectStandardError $stderr

    for ($attempt = 0; $attempt -lt 20; $attempt++) {
        Start-Sleep -Milliseconds 300
        $selectedUrl = Get-HealthyUrl $port
        if ($selectedUrl) { break }
        $process.Refresh()
        if ($process.HasExited) { break }
    }
    if ($selectedUrl) { break }

    $process.Refresh()
    if (-not $process.HasExited) {
        Stop-Process -Id $process.Id -ErrorAction SilentlyContinue
        Start-Sleep -Milliseconds 200
    }
}

if (-not $selectedUrl) {
    Write-Host 'Suraksha Sabha could not start on ports 4173 through 4183.' -ForegroundColor Red
    Write-Host 'Another application may be using the whole range, or Node.js could not start.'
    if (Test-Path $stderr) { Get-Content $stderr -Tail 12 }
    exit 1
}

Write-Host "Suraksha Sabha V3.3 is ready at $selectedUrl" -ForegroundColor Green
Start-Process $selectedUrl
exit 0
