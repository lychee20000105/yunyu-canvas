$ErrorActionPreference = "SilentlyContinue"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$pidFile = Join-Path $root ".runtime\yunyu.pid"
if (Test-Path $pidFile) {
  $procId = Get-Content $pidFile
  if ($procId) { Stop-Process -Id $procId -Force -ErrorAction SilentlyContinue }
  $conn = Get-NetTCPConnection -LocalPort 3210 -State Listen -ErrorAction SilentlyContinue
  if ($conn) { Stop-Process -Id $conn.OwningProcess -Force -ErrorAction SilentlyContinue; Write-Host "已停止云屿（端口 3210）" -ForegroundColor Green }
  else { Write-Host "已停止云屿（PID $procId）" -ForegroundColor Green }
  Remove-Item $pidFile -Force
} else {
  $conn = Get-NetTCPConnection -LocalPort 3210 -State Listen
  if ($conn) { Stop-Process -Id $conn.OwningProcess -Force; Write-Host "已停止占用 3210 端口的进程" -ForegroundColor Green }
  else { Write-Host "云屿未在运行" -ForegroundColor Yellow }
}
