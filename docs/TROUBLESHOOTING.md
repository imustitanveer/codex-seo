# Troubleshooting (Codex)

## Skill not loading

- Confirm installation path:
```bash
ls "${CODEX_HOME:-$HOME/.codex}/skills"
```
- Confirm skill manifest exists:
```bash
ls "${CODEX_HOME:-$HOME/.codex}/skills/seo-audit/SKILL.md"
```
- Reinstall:
```bash
./install.sh
```

## Python dependency errors

Install manually:
```bash
python3 -m pip install -r requirements.txt
```

## Playwright errors

Install browser runtime:
```bash
python3 -m playwright install chromium
```

## Script permission errors

```bash
chmod +x scripts/*.py hooks/*.py hooks/*.sh
chmod +x skills/seo-audit/scripts/*.py
```

## Validation failures

Run the validator:
```bash
python3 scripts/validate_codex_skills.py
```

Fix any missing `SKILL.md`, bad frontmatter, or broken script path reports.

## MCP integration not available

If extension skills mention MCP tools but tools are unavailable:
- confirm MCP server is configured in your Codex MCP settings
- check credentials and environment variables
- retry after restarting Codex

## Slow audits

- Limit scope and page count in your prompt
- Run page-level analysis first (`$seo-page`) before full audit
- Use DataForSEO enrichment only when needed (cost + latency tradeoff)
