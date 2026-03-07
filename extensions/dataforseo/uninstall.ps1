$ErrorActionPreference = "Stop"

param(
  [string]$TargetDir = $(if ($env:CODEX_HOME) { Join-Path $env:CODEX_HOME "skills" } else { Join-Path $env:USERPROFILE ".codex\skills" })
)

$SkillDir = Join-Path $TargetDir "seo-dataforseo"
if (Test-Path $SkillDir) {
  Remove-Item -Recurse -Force $SkillDir
}

Write-Host "Removed: $SkillDir" -ForegroundColor Green
Write-Host "If configured, remove dataforseo MCP server from Codex MCP settings manually." -ForegroundColor Yellow
