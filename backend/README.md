# Codex SEO Backend API

Production-oriented Express API for exposing Codex SEO capabilities in two modes:

- `direct`: run local helper scripts/services directly
- `codex`: run prompts through Codex SDK so skills are invoked in-repo

`POST /api/seo/audit` is asynchronous and Mongo-backed:
- request returns quickly with `jobId` + `status=queued`
- job runs in background in-process
- progress logs and final result persist in MongoDB `jobs` collection
- client polls `GET /api/jobs/:id`

## Requirements

- Node.js 18+
- Python 3.8+
- MongoDB (local for now)
- Installed Python packages from repo `requirements.txt`

For `codex` mode:
- Codex CLI available and authenticated
- Codex SDK installed in this backend (`@openai/codex-sdk`)

## Codex setup

Install Codex CLI:

```bash
npm i -g @openai/codex
```

Install Codex SDK (already added in this backend):

```bash
npm install @openai/codex-sdk
```

Sign in using ChatGPT account or API key (Codex CLI flow), then confirm Codex works in this repository.

## Run backend

```bash
cd backend
cp .env.example .env
npm install
npm start
```

Run local MongoDB (example with Homebrew service):

```bash
brew services start mongodb-community
```

## Environment variables

- `PORT` (default: `3000`)
- `LOG_LEVEL` (default: `info`)
- `MONGODB_URI` (default: `mongodb://localhost:27017/`)
- `MONGODB_DB_NAME` (default: `codex_seo_backend`)
- `MONGODB_SERVER_SELECTION_TIMEOUT_MS` (default: `5000`)
- `PYTHON_BIN` (default: `python3`)
- `PYTHON_SCRIPT_TIMEOUT_MS` (default: `45000`)
- `SKILL_SCRIPTS_DIR` (default: `../skills/seo-audit/scripts`)
- `TEMP_OUTPUT_DIR` (default: `../tmp/api`)
- `CODEX_TIMEOUT_MS` (default: `300000`)
- `CODEX_WORKING_DIRECTORY` (default: `..`)
- `CODEX_NETWORK_ACCESS_ENABLED` (default: `true`)
- `CODEX_APPROVAL_POLICY` (default: `on-request`)
- `CODEX_SANDBOX_MODE` (default: `workspace-write`)
- `CODEX_MODEL` (optional)

Per-request Codex timeout override is supported via `options.timeoutMs` (milliseconds, max 900000).

## Endpoints

### Health

- `GET /api/health`

### SEO

All POST SEO endpoints support:

```json
{
  "url": "https://example.com",
  "mode": "direct",
  "options": {}
}
```

`mode` can be `direct` or `codex`.

Endpoints:
- `POST /api/seo/audit`
- `POST /api/seo/technical`
- `POST /api/seo/schema`
- `POST /api/seo/content`
- `POST /api/seo/geo`
- `POST /api/seo/page`
- `POST /api/seo/sitemap/analyze`
- `POST /api/seo/sitemap/generate`

Sitemap generate request:

```json
{
  "mode": "direct",
  "options": {
    "origin": "https://example.com",
    "urls": ["/", "/about", "/contact"]
  }
}
```

### Async jobs

- `GET /api/jobs/:id`

`POST /api/seo/audit` always returns `202` and starts a background job.

### Backward-compatible script endpoints

- `GET /api/seo/scripts`
- `POST /api/seo/run-script`

## Standard SEO response format

```json
{
  "success": true,
  "mode": "direct",
  "endpoint": "audit",
  "input": {},
  "summary": "...",
  "findings": [],
  "recommendations": [],
  "severity": "medium",
  "score": 71,
  "metadata": {},
  "rawArtifacts": {},
  "rawCodexOutput": null,
  "errors": [],
  "timestamp": "..."
}
```

`rawCodexOutput` is populated in `codex` mode for debugging.

## Curl examples

```bash
curl -s http://localhost:3000/api/health
```

```bash
curl -s -X POST http://localhost:3000/api/seo/audit \
  -H 'Content-Type: application/json' \
  -d '{"url":"https://example.com","mode":"direct","options":{}}'
```

```bash
curl -s http://localhost:3000/api/jobs/<job-id>
```

```bash
curl -s -X POST http://localhost:3000/api/seo/technical \
  -H 'Content-Type: application/json' \
  -d '{"url":"https://example.com","mode":"codex","options":{"threadId":null}}'
```

```bash
curl -s -X POST http://localhost:3000/api/seo/sitemap/generate \
  -H 'Content-Type: application/json' \
  -d '{"mode":"direct","options":{"origin":"https://example.com","urls":["/","/about"]}}'
```

```bash
## Notes and assumptions

- `direct` mode is fully local and does not call Codex.
- `codex` mode assumes Codex CLI auth/setup is complete in the runtime environment.
- Codex output is requested as structured JSON, but malformed model output is still possible and is handled as API error.
- Jobs are persisted to MongoDB.
- In-process runner is intentionally simple and designed for later extraction into a dedicated worker.
