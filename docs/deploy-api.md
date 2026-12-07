# Deploying the API

The API is a long-lived Express server. Two paths work; the app code is the same in both.

## Path A - Vercel (serverless function)

Ready on the `chore/api-deploy-paths` branch: `apps/api/api/index.js` (the function
entry, which hands Vercel the Express app) and `apps/api/vercel.json` (build command
and the catch-all rewrite to that function).

Project settings:

| Setting | Value |
| --- | --- |
| Framework Preset | **Other** (not Next.js) |
| Root Directory | `apps/api` |
| Build Command | from `apps/api/vercel.json`: `pnpm --filter @stayro/api build` |
| Output Directory | none (leave empty) |
| Install Command | `pnpm install --frozen-lockfile` |
| Include files outside the root directory | enabled (the workspace lockfile lives at the repo root) |

Limit worth knowing: a serverless function has a request timeout (10s on the free plan)
and no in-process state, so the rate limiter and the pino log are per-instance.

## Path B - Railway / Render / Fly (container)

Ready on the same branch: `apps/api/Dockerfile` and `apps/api/.dockerignore`.

- Build: the Dockerfile (build context must be the repo root, because the workspace
  lockfile and `packages/shared` sit there).
- Start command: `node dist/index.js` (the image's CMD).
- Port: the server reads `PORT`; Railway and Render inject it, Fly needs
  `internal_port = 4000` or `PORT=4000` in `fly.toml`.
- Health check path: `/api/health`, which answers `{ "status": "ok", "uptime": ... }`.

## Environment variables (both paths)

| Variable | Notes |
| --- | --- |
| `DATABASE_URL` | Supabase Postgres pooler connection string. Append `?sslmode=no-verify` if the host presents a certificate the runtime does not trust. |
| `SUPABASE_URL` | `https://rasuomelfxcbmoaaaozv.supabase.co` |
| `SUPABASE_ANON_KEY` | anon key. Never the service-role key. |
| `SUPABASE_JWT_SECRET` | project JWT secret, used to verify access tokens |
| `SUPABASE_JWT_AUDIENCE` | `authenticated` |
| `CORS_ORIGIN` | comma-separated: `https://dashboard-stayro.vercel.app,https://stayro-app.vercel.app,http://localhost:3000` |
| `NODE_ENV` | `production` |
| `LOG_LEVEL` | `info` |
| `PORT` | container hosts only; Vercel sets its own |

After the API has a public URL, set `VITE_API_URL` on the dashboard's Vercel project to
that URL and redeploy the dashboard.
