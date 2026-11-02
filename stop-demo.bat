@echo off
setlocal
cd /d "%~dp0"
powershell -NoProfile -Command "$expected=Join-Path (Get-Location) 'server.js'; $stopped=$false; foreach($port in 4173..4183){$listener=Get-NetTCPConnection -LocalAddress '127.0.0.1' -LocalPort $port -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1; if($listener){$process=Get-CimInstance Win32_Process -Filter ('ProcessId = '+$listener.OwningProcess); if($process.Name -eq 'node.exe' -and $process.CommandLine.Contains($expected)){Stop-Process -Id $listener.OwningProcess; Write-Output ('Suraksha Sabha V3.3 stopped on port '+$port+'.'); $stopped=$true}}}; if(-not $stopped){Write-Output 'No Suraksha Sabha V3.3 server was found on ports 4173 through 4183.'}"
pause
endlocal
