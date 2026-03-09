# SearchPilot Frontend

Modern SaaS-style frontend for the SEO backend API.

## Stack
- Next.js App Router
- Tailwind CSS
- React Query
- Recharts

## Routes
- `/` landing page
- `/signin`
- `/signup`
- `/dashboard`
- `/dashboard/jobs/[id]`
- `/profile`

## Env
Create `.env.local`:

```bash
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000
```

## Run

```bash
npm install
npm run dev
```

## Notes
- Dashboard/profile routes require signin.
- SEO submissions create async jobs and navigate to job detail pages.
- Job detail auto-refreshes while queued/running.
