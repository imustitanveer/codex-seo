# DataForSEO Extension (Codex)

Optional extension that adds a Codex skill for live DataForSEO MCP-backed analysis.

## What it installs

- `seo-dataforseo` skill into your Codex skills directory
- `field-config.json` for response field filtering

## Install

```bash
./extensions/dataforseo/install.sh
```

Custom target:
```bash
./extensions/dataforseo/install.sh --target /path/to/skills
```

## Configure MCP

Configure `dataforseo-mcp-server` in your Codex MCP settings (outside this installer).

Use `extensions/dataforseo/docs/DATAFORSEO-SETUP.md` as the reference template.

## Usage

Examples:

```text
$seo-dataforseo get live SERP data for "best CRM for startups"
$seo-dataforseo run backlink summary for example.com
$seo-dataforseo fetch LLM mention signals for my brand
```

## Uninstall

```bash
./extensions/dataforseo/uninstall.sh
```
