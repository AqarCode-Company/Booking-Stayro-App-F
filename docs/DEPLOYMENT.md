# Stayro — Deployment

The production frontend is the Next.js app in `apps/web`, deployed anywhere Next.js runs (Vercel recommended for zero-config). The API in `apps/api` is a separate Node service and needs its own host (Vercel, Fly, Railway or any Node 20+ runtime).

## Local production check

```bash
pnpm install            # at the repo root; one lockfile for every workspace
pnpm --filter @stayro/web build     # optimized build (Turbopack, static prerender)
pnpm --filter @stayro/web start     # http://localhost:3000
```

## Vercel (recommended)

1. Import the repository into Vercel.
2. Set **Root Directory** to `apps/web` in the project settings. This is a dashboard setting only: `rootDirectory` is not a valid `vercel.json` property, and putting it there fails schema validation and skips the build. Turn on "Include files outside the root directory in the Build Step" so the workspace root lockfile is available, and Vercel detects the pnpm workspace from there.
3. Build command `pnpm build` (Vercel auto-detects Next.js), output is managed by `next start` on the server.
4. Node.js version ≥ 20.9 (`engines` is enforced).

The app needs **no environment variables** — everything (brand, catalog, contacts) is static/config data. When the backend lands, add its URL as `NEXT_PUBLIC_API_URL`.

## The dashboard (`apps/dashboard`)

Not in the repo yet. When it lands it is a second front end against the same API and needs:

1. Its own Vercel project (or any static/Node host) with **Root Directory** set to `apps/dashboard`, exactly like the site.
2. `NEXT_PUBLIC_API_URL` (or the equivalent for its framework) pointing at the API's public URL.
3. Its origin added to the API's `CORS_ORIGIN`, both the deployed URL and `http://localhost:<dev port>`.

No CI change is needed: `.github/workflows/code-quality.yml` runs `pnpm -r --if-present <task>`, so a new workspace package is linted, typechecked, built and tested automatically.

## Docker / self-hosted

```dockerfile
FROM node:22-alpine AS base
RUN corepack enable
WORKDIR /app

FROM base AS deps
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY apps/web/package.json ./apps/web/package.json
RUN pnpm install --frozen-lockfile

FROM base AS build
COPY --from=deps /app/node_modules ./node_modules
COPY apps/web ./apps/web
RUN pnpm build

FROM base AS run
ENV NODE_ENV=production
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public
EXPOSE 3000
CMD ["node", "server.js"]
```

> `output: "standalone"` must be enabled in `next.config.ts` for the standalone copy above.

## Static assets

The images under `apps/web/public/images/` ship with the site and are the fallback: once `NEXT_PUBLIC_SUPABASE_URL` is set, catalog photography is served from the public `catalog` bucket in Supabase Storage.

## CI/CD

GitHub Actions (`.github/workflows/`):
- `code-quality.yml` — install (pnpm, `--frozen-lockfile`), lint, typecheck, build on every PR to `main`.
- `security.yml` — CodeQL analysis + `pnpm audit`.
- `labeler.yml` — automatic PR labels by path.

---

## API deployment (`apps/api`)

The Express service needs its own host and these environment variables:

| Variable | Required | Notes |
| :--- | :--- | :--- |
| `NODE_ENV` | yes | `production` |
| `PORT` | yes | The port the host expects |
| `DATABASE_URL` | yes | Supabase Postgres connection string (session pooler or direct). Secret. |
| `SUPABASE_URL` | yes | `https://<project-ref>.supabase.co` |
| `SUPABASE_ANON_KEY` | yes | Publishable/anon key, used server-side to call Supabase Auth |
| `SUPABASE_JWT_SECRET` | no | Only for projects still signing tokens with the legacy HS256 secret |
| `SUPABASE_JWT_AUDIENCE` | no | Defaults to `authenticated` |
| `CORS_ORIGIN` | yes | Comma-separated list of allowed browser origins |
| `JWT_SECRET` | no | Not used by Supabase Auth; kept for local tooling |
| `LOG_LEVEL` | no | `info` by default |

Deploy order: apply the migrations once (`pnpm db:migrate`), seed the catalog (`pnpm db:seed`), then deploy the API. The web app needs `NEXT_PUBLIC_API_URL` pointing at it.

**Realtime (not built):** when the dashboard lands, booking status changes are the obvious Realtime use case — subscribe to `bookings` rows for the signed-in staff member and refresh the list on change. Nothing in this change sets that up.
