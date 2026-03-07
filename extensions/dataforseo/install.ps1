$ErrorActionPreference = "Stop"

param(
  [string]$TargetDir = $(if ($env:CODEX_HOME) { Join-Path $env:CODEX_HOME "skills" } else { Join-Path $env:USERPROFILE ".codex\skills" })
)

$RootDir = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$ExtDir = Join-Path $RootDir "extensions\dataforseo"
$SkillDir = Join-Path $TargetDir "seo-dataforseo"

New-Item -ItemType Directory -Force -Path $SkillDir | Out-Null
Copy-Item -Force (Join-Path $ExtDir "skills\seo-dataforseo\SKILL.md") (Join-Path $SkillDir "SKILL.md")
Copy-Item -Force (Join-Path $ExtDir "field-config.json") (Join-Path $SkillDir "field-config.json")

Write-Host "Installed: $SkillDir" -ForegroundColor Green
Write-Host "Next: configure dataforseo-mcp-server in your Codex MCP settings." -ForegroundColor Yellow
