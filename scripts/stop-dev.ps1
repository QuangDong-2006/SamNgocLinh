$ErrorActionPreference = 'SilentlyContinue'
$project = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$node = (Resolve-Path (Join-Path $project '.runtime\node\node.exe')).Path
foreach($process in Get-CimInstance Win32_Process -Filter "Name='node.exe'") {
  if($process.ExecutablePath -eq $node) { Stop-Process -Id $process.ProcessId -Force }
}
Set-Location $project
$env:PATH = "$project\.runtime\node;$env:PATH"
node scripts/local-db.mjs stop
Write-Host 'Đã dừng máy chủ web, API và PostgreSQL cục bộ.' -ForegroundColor DarkGreen
