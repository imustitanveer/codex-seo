# Codex SEO Skill Pack

Codex-first SEO skill repository for full-site audits, technical SEO, content quality, schema, sitemaps, images, GEO (AI search), and strategy planning.

## What this repo is now

- Codex-native skill pack under `skills/`
- Codex-first installers (`install.sh`, `install.ps1`) targeting `$CODEX_HOME/skills` or `~/.codex/skills`
- Optional DataForSEO extension for live MCP-backed data
- Optional Express backend under `backend/` for API-driven script execution

## Quick start (Codex CLI or Codex App)

1. Install skills:
```bash
./install.sh
```

2. Open Codex in this repo (App, CLI, or IDE integration).

3. Invoke a skill explicitly:
```text
$seo-audit audit https://example.com and return prioritized fixes
```

4. Or use natural language and let Codex auto-select:
```text
Run a full SEO audit for https://example.com with technical + content + schema findings.
```

## Skill layout

- `skills/seo` (orchestrator)
- `skills/seo-audit`
- `skills/seo-page`
- `skills/seo-technical`
- `skills/seo-content`
- `skills/seo-schema`
- `skills/seo-sitemap`
- `skills/seo-images`
- `skills/seo-geo`
- `skills/seo-plan`
- `skills/seo-programmatic`
- `skills/seo-competitor-pages`
- `skills/seo-hreflang`
- `extensions/dataforseo/skills/seo-dataforseo` (optional)

## Dependencies

Required:
- Python 3.8+
- Packages in `requirements.txt`

Optional:
- Playwright Chromium for visual analysis (`python3 -m playwright install chromium`)
- DataForSEO MCP server for live SERP/backlink/keyword data

## Install/uninstall

Install to Codex skills dir:
```bash
./install.sh
```

Install with Playwright:
```bash
./install.sh --with-playwright
```

Install to a custom directory:
```bash
./install.sh --target /path/to/skills
```

Optional migration mode (legacy Claude copy too):
```bash
./install.sh --with-claude-legacy
```

Uninstall:
```bash
./uninstall.sh
```

## Codex usage model

- Preferred: explicit `$skill-name` invocation for deterministic routing.
- Supported: natural-language requests with automatic skill discovery.
- Not supported: Claude-style `/seo ...` slash-command assumptions.

## Backend API (optional)

A production-ready Node.js + Express backend lives in `backend/` and supports:
- `direct` mode (local script/service execution)
- `codex` mode (Codex SDK skill-driven execution)

Codex setup for backend mode:

```bash
npm i -g @openai/codex
npm install @openai/codex-sdk
```

Run backend:

```bash
cd backend
cp .env.example .env
npm install
npm start
```

Core endpoints:
- `GET /api/health`
- `POST /api/seo/audit`
- `POST /api/seo/technical`
- `POST /api/seo/schema`
- `POST /api/seo/content`
- `POST /api/seo/geo`
- `POST /api/seo/page`
- `POST /api/seo/sitemap/analyze`
- `POST /api/seo/sitemap/generate`
- `GET /api/jobs/:id`

See `backend/README.md` for full request schemas and curl examples.

## Frontend App (optional)

A Next.js + Tailwind SaaS frontend lives in `frontend/` with:
- landing page (`/`)
- auth (`/signin`, `/signup`)
- dashboard + async job submission (`/dashboard`)
- job result pages (`/dashboard/jobs/[id]`)
- profile management + avatar upload (`/profile`)

Run frontend:

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

By default frontend calls backend at `http://localhost:3000` via `NEXT_PUBLIC_API_BASE_URL`.

## Validation

Run:
```bash
python3 scripts/validate_codex_skills.py
```

This checks skill manifests, referenced script paths, and missing files.

## Documentation

- `docs/INSTALLATION.md`
- `docs/COMMANDS.md`
- `docs/ARCHITECTURE.md`
- `docs/MCP-INTEGRATION.md`
- `docs/TROUBLESHOOTING.md`
- `CODEX_MIGRATION_REPORT.md`

## License

MIT (see `LICENSE`).
