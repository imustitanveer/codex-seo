# Codex SEO Backend API

Production-ready Express backend with:
- JWT auth + user profile APIs
- MongoDB persistence
- async SEO job execution (direct/codex modes)
- profile picture upload via multer

## Requirements

- Node.js 18+
- Python 3.8+
- MongoDB local or remote
- Codex auth configured locally for `mode=codex`

## Setup

```bash
cd backend
cp .env.example .env
npm install
npm start
```

Local MongoDB example:

```bash
brew services start mongodb-community
```

## Environment variables

- `NODE_ENV` (default: `development`)
- `PORT` (default: `3000`)
- `LOG_LEVEL` (default: `info`)
- `CORS_ALLOWED_ORIGINS` (default: `http://localhost:3001`, comma-separated)
- `MONGODB_URI` (default: `mongodb://localhost:27017/`)
- `MONGODB_DB_NAME` (default: `codex_seo_backend`)
- `MONGODB_SERVER_SELECTION_TIMEOUT_MS` (default: `5000`)
- `JWT_SECRET` (required in production)
- `JWT_EXPIRES_IN` (default: `7d`)
- `BCRYPT_ROUNDS` (default: `12`)
- `PASSWORD_RESET_TTL_MS` (default: `3600000`)
- `UPLOADS_DIR` (default: `../uploads`)
- `PROFILE_PICTURE_MAX_BYTES` (default: `2097152`)
- `PYTHON_BIN` (default: `python3`)
- `PYTHON_SCRIPT_TIMEOUT_MS` (default: `45000`)
- `SKILL_SCRIPTS_DIR` (default: `../skills/seo-audit/scripts`)
- `TEMP_OUTPUT_DIR` (default: `../tmp/api`)
- `CODEX_TIMEOUT_MS` (default: `360000`)
- `CODEX_WORKING_DIRECTORY` (default: `..`)
- `CODEX_NETWORK_ACCESS_ENABLED` (default: `true`)
- `CODEX_APPROVAL_POLICY` (default: `never`)
- `CODEX_SANDBOX_MODE` (default: `workspace-write`)
- `CODEX_MODEL` (optional)

## Public vs protected routes

Public:
- `GET /api/health`
- `GET /api/jobs/:id`
- `GET /api/seo/scripts`
- `POST /api/seo/run-script`
- `POST /api/auth/signup`
- `POST /api/auth/signin`
- `POST /api/auth/reset-password/request`
- `POST /api/auth/reset-password/confirm`
- `GET /uploads/...` (static uploaded assets)

Protected (Bearer JWT required):
- `GET /api/auth/me`
- `PATCH /api/auth/me`
- `PATCH /api/auth/me/pfp`
- `POST /api/seo/audit`
- `POST /api/seo/technical`
- `POST /api/seo/schema`
- `POST /api/seo/content`
- `POST /api/seo/geo`
- `POST /api/seo/page`
- `POST /api/seo/sitemap/analyze`
- `POST /api/seo/sitemap/generate`

## Auth flow

1. Signup/signin returns JWT.
2. Client sends header: `Authorization: Bearer <token>`.
3. Protected routes validate JWT in middleware.

Reset-password flow:
1. `POST /api/auth/reset-password/request` with email.
2. Backend stores hashed token + expiry in Mongo.
3. In development, raw token is returned in response (`devResetToken`) for testing.
4. `POST /api/auth/reset-password/confirm` with token + new password.

## Async SEO job flow

All SEO POST endpoints are async job-based:
1. Validate request + JWT.
2. Create Mongo job with `queued` status and `userId`.
3. Return `202` immediately with `jobId`.
4. Background runner executes direct/codex path.
5. Logs append incrementally.
6. Final structured result + markdown saved on completion.
7. Poll `GET /api/jobs/:id`.

## Profile picture upload

- Endpoint: `PATCH /api/auth/me/pfp`
- Content-Type: `multipart/form-data`
- Field name: `pfp`
- Allowed mime types: `image/jpeg`, `image/png`, `image/webp`
- Max size: controlled by `PROFILE_PICTURE_MAX_BYTES`
- Files stored locally in `uploads/profile-pictures`

## Curl examples

Health:

```bash
curl -s http://localhost:3000/api/health
```

Signup:

```bash
curl -s -X POST http://localhost:3000/api/auth/signup \
  -H 'Content-Type: application/json' \
  -d '{"name":"Musti","email":"musti@example.com","password":"StrongPass123"}'
```

Signin:

```bash
curl -s -X POST http://localhost:3000/api/auth/signin \
  -H 'Content-Type: application/json' \
  -d '{"email":"musti@example.com","password":"StrongPass123"}'
```

Protected async SEO request:

```bash
curl -s -X POST http://localhost:3000/api/seo/audit \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <token>' \
  -d '{"url":"https://example.com","mode":"direct","options":{}}'
```

Poll job:

```bash
curl -s http://localhost:3000/api/jobs/<jobId>
```

Profile update:

```bash
curl -s -X PATCH http://localhost:3000/api/auth/me \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <token>' \
  -d '{"name":"Musti Tanveer","bio":"Founder"}'
```

Profile picture upload:

```bash
curl -s -X PATCH http://localhost:3000/api/auth/me/pfp \
  -H 'Authorization: Bearer <token>' \
  -F 'pfp=@/absolute/path/avatar.png'
```

## Codex assumptions

For `mode=codex`:
- Codex CLI should be installed: `npm i -g @openai/codex`
- Codex SDK should be installed in backend (`@openai/codex-sdk`)
- Local Codex auth/session must already be configured
