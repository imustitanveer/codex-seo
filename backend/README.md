# Codex SEO Backend

Express API for exposing Codex SEO skill scripts.

## Setup

1. Install dependencies:
   - `npm install`
2. Copy env template:
   - `cp .env.example .env`
3. Start server:
   - `npm start`

## API

- `GET /api/health` - Service health status
- `GET /api/seo/scripts` - List allowed Python scripts
- `POST /api/seo/run-script` - Run an allowed script

Example request:

```json
{
  "script": "fetch_page.py",
  "args": ["https://example.com", "--output", "tmp/page.html"]
}
```

## Environment variables

- `PORT` - API port (default `3000`)
- `NODE_ENV` - environment (`development`, `production`)
- `LOG_LEVEL` - pino log level
- `PYTHON_BIN` - Python executable (default `python3`)
- `PYTHON_SCRIPT_TIMEOUT_MS` - script timeout in milliseconds
- `SKILL_SCRIPTS_DIR` - path to Codex SEO scripts directory
