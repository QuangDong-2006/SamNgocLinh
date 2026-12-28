$ErrorActionPreference = 'Stop'
$project = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
Set-Location $project
$env:PATH = "$project\.runtime\node;$env:PATH"

Write-Host 'Preparing local PostgreSQL...' -ForegroundColor DarkGreen
node scripts/local-db.mjs
Write-Host 'Applying schema and seed data...' -ForegroundColor DarkGreen
npm.cmd run db:prepare
Write-Host 'Starting API and web server...' -ForegroundColor DarkGreen
npm.cmd run dev
