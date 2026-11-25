$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $root
$runtime = Join-Path $root ".runtime"
New-Item -ItemType Directory -Force -Path $runtime | Out-Null

if (-not (Test-Path (Join-Path $root "web\dist\index.html"))) {
  Write-Host "首次启动：正在构建前端，请稍候..." -ForegroundColor Cyan
  Push-Location (Join-Path $root "web")
  & pnpm install --registry=https://registry.npmmirror.com
  if ($LASTEXITCODE -ne 0) { Pop-Location; throw "依赖安装失败" }
  & pnpm build
  if ($LASTEXITCODE -ne 0) { Pop-Location; throw "构建失败" }
  Pop-Location
}

$pidFile = Join-Path $runtime "yunyu.pid"
if (Test-Path $pidFile) {
  $old = Get-Content $pidFile -ErrorAction SilentlyContinue
  if ($old -and (Get-Process -Id $old -ErrorAction SilentlyContinue)) {
    Write-Host "云屿已在运行：http://127.0.0.1:3210" -ForegroundColor Yellow
    Start-Process "http://127.0.0.1:3210"
    exit 0
  }
}

$nodeExe = (Get-Command node -ErrorAction SilentlyContinue).Source
if (-not $nodeExe -or $nodeExe -like "*.cmd" -or -not (Test-Path $nodeExe)) {
  $nodeExe = @("$env:ProgramFiles\nodejs\node.exe", "$env:LOCALAPPDATA\Programs\nodejs\node.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
}
if (-not $nodeExe) { throw "未找到 node.exe，请先安装 Node.js 20+" }

$log = Join-Path $runtime "server.log"
$proc = Start-Process -FilePath $nodeExe -ArgumentList "server.mjs" -WorkingDirectory $root -WindowStyle Hidden -PassThru -RedirectStandardOutput $log -RedirectStandardError "$log.err"
$proc.Id | Out-File -FilePath $pidFile -Encoding ascii -NoNewline

$ready = $false
for ($i = 0; $i -lt 40; $i++) {
  Start-Sleep -Milliseconds 250
  try {
    $resp = Invoke-WebRequest -Uri "http://127.0.0.1:3210/" -UseBasicParsing -TimeoutSec 2
    if ($resp.StatusCode -eq 200) { $ready = $true; break }
  } catch {}
}

if ($ready) {
  Write-Host "云屿创作工作台已启动：http://127.0.0.1:3210" -ForegroundColor Green
  Write-Host "数据保存在浏览器本地（IndexedDB），请勿清理站点数据。" -ForegroundColor DarkGray
  Start-Process "http://127.0.0.1:3210"
} else {
  Write-Host "启动超时，请查看日志：$log" -ForegroundColor Red
  if (Test-Path $log) { Get-Content $log -Tail 20 }
}
