# Deploying the API on Vercel (free plan)

The API is Express. Vercel runs functions, not servers, so `apps/api/api/index.js`
hands Vercel the Express app itself (no `app.listen`), and `apps/api/vercel.json`
sends every path to that one function. Middleware, routing, auth and error handling
are the same code that runs locally.

Verified locally by serving the exported handler with `node:http` and calling it:
`/api/health` 200, `/api/hotels?limit=1` 200 with `total: 12`,
`/api/admin/overview` 401 without a token.

## Settings, in this order

1. **Framework Preset: Other.** This is the field that produced `NEXT_NO_VERSION`;
   Next.js was selected for an Express project.
2. **Root Directory: `apps/api`.**
3. **Build Command:** leave the field empty so `apps/api/vercel.json` wins
   (`pnpm --filter @stayro/api build`).
4. **Output Directory:** leave empty.
5. **Install Command:** leave empty (`pnpm install --frozen-lockfile` from vercel.json).
6. **Include files outside the root directory:** on. The workspace lockfile and
   `packages/shared` sit at the repo root.
7. **Environment Variables:** the list below, for Production and Preview.
8. Redeploy. Then set `VITE_API_URL` on the dashboard project to this deployment's
   URL and redeploy the dashboard.

## Environment variables

| Name | Where the value comes from |
| --- | --- |
| `DATABASE_URL` | Supabase dashboard, Project Settings, Database, Connection string (pooler). Keep `?sslmode=require`. |
| `SUPABASE_URL` | Supabase dashboard, Project Settings, API: `https://rasuomelfxcbmoaaaozv.supabase.co` |
| `SUPABASE_ANON_KEY` | Same page, the `anon` public key. Never the `service_role` key. |
| `SUPABASE_JWT_SECRET` | Project Settings, API, JWT Settings, JWT Secret |
| `SUPABASE_JWT_AUDIENCE` | `authenticated` |
| `CORS_ORIGIN` | `https://dashboard-stayro.vercel.app,https://stayro-app.vercel.app` (add `http://localhost:3000` if you want a local dashboard to reach the deployed API) |
| `NODE_ENV` | `production` |
| `LOG_LEVEL` | `info` |
| `PG_POOL_MAX` | `2`. One function instance should hold very few connections. |
| `PG_POOL_IDLE_MS` | `5000`, so a connection is returned before the instance freezes. |

## What changes on serverless, plainly

- **Rate limiting is per instance.** The limiter keeps its counters in memory, and
  Vercel runs several instances that freeze between requests, so the real limit is
  "300 per 15 minutes per instance", not per API. Treat it as a rough brake. A shared
  counter needs a store both instances can see (Upstash Redis or Postgres), which is
  a follow-up, not something this branch does.
- **The pg pool is per instance.** Defaults are now `PG_POOL_MAX` (2 on Vercel) and
  `PG_POOL_IDLE_MS` (5s), because a frozen instance that keeps ten idle connections
  will exhaust Supabase's pooler. `sslmode=require` stays in the connection string.
- **Function limits.** `maxDuration` is 10 seconds (the Hobby ceiling) and memory
  1024 MB in `vercel.json`. Anything that outlives a request (queues, cron, image
  post-processing) cannot live here.
- **Cold starts.** A request after an idle period pays for a new instance and a new
  connection; expect the first call after a quiet spell to be slower.
- **Logs** are per invocation in Vercel's log view, not a long-lived pino stream.
