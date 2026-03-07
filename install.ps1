$ErrorActionPreference = "Stop"

param(
  [string]$TargetDir = $(if ($env:CODEX_HOME) { Join-Path $env:CODEX_HOME "skills" } else { Join-Path $env:USERPROFILE ".codex\skills" }),
  [switch]$WithClaudeLegacy,
  [switch]$SkipDeps,
  [switch]$WithPlaywright
)

$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "Installing Codex SEO skills to: $TargetDir" -ForegroundColor Cyan

$python = Get-Command -Name python -ErrorAction SilentlyContinue
if ($null -eq $python) { $python = Get-Command -Name py -ErrorAction SilentlyContinue }
if ($null -eq $python) {
  Write-Host "Python is required." -ForegroundColor Red
  exit 1
}

New-Item -ItemType Directory -Force -Path $TargetDir | Out-Null

Get-ChildItem -Directory (Join-Path $RootDir "skills") | ForEach-Object {
  $dest = Join-Path $TargetDir $_.Name
  if (Test-Path $dest) { Remove-Item -Recurse -Force $dest }
  New-Item -ItemType Directory -Force -Path $dest | Out-Null
  Copy-Item -Recurse -Force (Join-Path $_.FullName "*") $dest
}

foreach ($shared in @("schema", "pdf", "scripts", "hooks", "requirements.txt")) {
  $source = Join-Path $RootDir $shared
  $dest = Join-Path $TargetDir "seo-shared-$shared"
  if (Test-Path $source) {
    if (Test-Path $dest) { Remove-Item -Recurse -Force $dest }
    if ((Get-Item $source) -is [System.IO.DirectoryInfo]) {
      New-Item -ItemType Directory -Force -Path $dest | Out-Null
      Copy-Item -Recurse -Force (Join-Path $source "*") $dest -ErrorAction SilentlyContinue
    } else {
      Copy-Item -Force $source $dest
    }
  }
}

if ($WithClaudeLegacy) {
  $legacyDir = Join-Path $env:USERPROFILE ".claude\skills"
  New-Item -ItemType Directory -Force -Path $legacyDir | Out-Null
  Get-ChildItem -Directory (Join-Path $RootDir "skills") | ForEach-Object {
    $dest = Join-Path $legacyDir $_.Name
    if (Test-Path $dest) { Remove-Item -Recurse -Force $dest }
    New-Item -ItemType Directory -Force -Path $dest | Out-Null
    Copy-Item -Recurse -Force (Join-Path $_.FullName "*") $dest
  }
}

if (-not $SkipDeps) {
  $req = Join-Path $RootDir "requirements.txt"
  if (Test-Path $req) {
    Write-Host "Installing Python dependencies..." -ForegroundColor Yellow
    & $python.Source -m pip install -q -r $req
  }
}

if ($WithPlaywright) {
  Write-Host "Installing Playwright Chromium..." -ForegroundColor Yellow
  & $python.Source -m playwright install chromium
}

Write-Host "Done." -ForegroundColor Green
Write-Host "Invoke skills with `$$skill-name` or natural language in Codex." -ForegroundColor Gray
