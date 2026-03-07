# Architecture (Codex-Native)

## Overview

This repository is a Codex-first skill pack.

Primary runtime components:
- `skills/` for Codex-discoverable skills
- `scripts/` + per-skill helper scripts for deterministic execution
- `extensions/` for optional MCP-backed capabilities
- `backend/` for optional API exposure of script execution

## Directory model

```text
skills/
  seo/
    SKILL.md
    references/
  seo-audit/
    SKILL.md
    scripts/
  seo-page/
  seo-technical/
  seo-content/
  ...
extensions/
  dataforseo/
scripts/
hooks/
backend/
```

## Skill routing model

- `seo` is the orchestrator skill.
- Sub-skills are specialized and can run independently.
- For deterministic behavior, use explicit `$skill-name` invocation.

## Execution model

1. User invokes a skill (explicitly or via natural language).
2. Skill instructions define workflow and optional helper scripts.
3. Scripted steps are run where deterministic behavior matters.
4. Findings are merged into prioritized recommendations and scores.

## Extension model

- Extensions are optional.
- `extensions/dataforseo` adds live SEO data via MCP tools.
- Base skills must still operate without extension tools.

## Compatibility notes

- `seo/SKILL.md` (root) is retained as a legacy mirror.
- Canonical orchestrator path is `skills/seo/SKILL.md`.
- Legacy `agents/` content is no longer required by core workflows.
