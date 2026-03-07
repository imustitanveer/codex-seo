# AGENTS.md

## Repository role

This is a Codex-first SEO skill pack.

## Skill conventions

- Canonical skills live under `skills/<skill-name>/SKILL.md`.
- Keep `name` and `description` frontmatter valid YAML.
- Prefer explicit invocation examples with `$skill-name`.
- Natural-language prompts are supported but should not assume slash commands.

## Execution conventions

- Use helper scripts for deterministic tasks when available.
- Prefer local paths and relative references that work from within the skill folder.
- Preserve optional MCP behavior as best-effort enrichment; base workflows must remain functional without MCP tools.

## Install conventions

- Codex-first install target: `${CODEX_HOME}/skills` or `~/.codex/skills`.
- Claude legacy install support must be optional and clearly separated.

## Validation

Before shipping changes:

1. Run `python3 scripts/validate_codex_skills.py`.
2. Confirm every skill folder has `SKILL.md`.
3. Confirm any referenced local scripts/assets exist.
4. Avoid introducing Claude-specific paths (`~/.claude/...`) in new docs/scripts.
