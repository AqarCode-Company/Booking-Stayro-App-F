# Project Structure

Architecture and organization of the Stayro (ستيرو) platform — a **Next.js 16 (App Router)** bilingual stays-booking frontend with a full search → listing → detail → demo-booking flow.

## Repository layout

```text
.
├── .github/                        # CI (pnpm workspace), labeler, dependabot
├── apps/
│   ├── web/                        # Next.js 16 guest site (moved out of frontend/, code unchanged)
│   │   ├── public/                 # Images, icons, brand assets
│   │   └── src/
│   │       ├── app/                # App Router routes and app-wide files
│   │       ├── components/         # layout/, home/, hotels/, pages/, shared/, ui/
│   │       ├── config/             # site.ts — brand, licence 73104535, contacts, socials
│   │       ├── data/               # cities.ts, hotels.ts (demo catalog)
│   │       ├── hooks/              # use-mobile.tsx
│   │       ├── i18n/               # language-provider.tsx, config.ts, dictionaries/{ar,en}.ts
│   │       └── lib/
│   │           ├── api/            # client.ts — typed client for the Express API
│   │           ├── supabase/       # client.ts, auth.ts (Supabase Auth), storage.ts (catalog image URLs)
│   │           └── booking.ts      # VAT 15%, night maths, SAR formatting (demo path)
│   └── api/                        # Express 5 API — the only holder of a privileged DB connection
│       ├── drizzle/                # SQL migrations: tables, overlap guard, RLS policies
│       ├── src/
│       │   ├── config/             # env (zod), logger (pino), database (pg pool + Drizzle)
│       │   ├── db/                 # schema.ts (Drizzle), seed.ts, promote-staff.ts (staff role)
│       │   ├── lib/                # pricing, dates, references, supabase (GoTrue), jwt (JWKS)
│       │   ├── middleware/         # validate, authenticate, require-staff, rate-limit, error-handler
│       │   └── modules/            # health, hotels, bookings, auth, admin (staff area)
│       └── tests/                  # vitest: unit, integration (supertest), overlap proof (raw pg)
├── packages/
│   └── shared/                     # Contract types + constants (VAT_RATE, references, DTOs)
├── docs/                           # This documentation
├── screenshots/                    # Product screenshots
├── pnpm-workspace.yaml             # apps/*, packages/*
├── tsconfig.base.json              # Shared compiler options for the Node packages
├── eslint.config.mjs               # ESLint 9 flat config for apps/api and packages/shared
└── README.md
```

## Design decisions

1. **One pnpm workspace** — `apps/web` (the Next.js guest site), `apps/api` (Express) and `packages/shared` (contracts) share one root lockfile and one set of workspace scripts. This supersedes the earlier "two plain folders, no workspace" decision: the dashboard, the API and the site now ship from one repo and one CI run.
2. **Supabase is the platform** — Auth, Postgres and Storage. Express verifies Supabase access tokens (JWKS) and is the only holder of a privileged database connection; the browser never reads bookings from Postgres. RLS is the second line of defence: catalog tables are readable by anon, guests read only their own profile and bookings, and anon/authenticated can write nothing.
3. **Overlaps are a database rule** — `bookings.stay` is a generated half-open `daterange` guarded by `EXCLUDE USING gist (room_id WITH =, stay WITH &&) WHERE status = 'confirmed'` (btree_gist). A double booking fails with SQLSTATE 23P01 even if the API layer is bypassed.
4. **App Router with server pages + client views** — `app/**/page.tsx` are server components (export `metadata`) that render `components/pages/*View` client components, which consume the language context. `/hotels` wraps its view in `Suspense` (it reads search params); `/hotels/[slug]` is statically generated per hotel via `generateStaticParams`.
5. **Single responsibility, no duplication**
   - `StaySearchForm` is the only search bar — used by the home hero and the /hotels page.
   - `DatePickerField` is the only date control — a reusable, locale-aware calendar popover (no native `type=date` anywhere).
   - `HotelCard` renders listings on both the home (featured) and /hotels grids.
   - `SectionBadge` replaces the eyebrow pill pattern across sections.
   - Layout chrome (header/footer) lives only in `components/layout`.
   - Contact details, license number and socials live only in `config/site.ts`.
6. **Bilingual Arabic (RTL) / English (LTR)** — `i18n/language-provider.tsx` is a client context that swaps a typed dictionary, persists the choice to `localStorage` (`stayro-locale`), and keeps `<html lang>`/`<html dir>` in sync. Components use **logical CSS properties** (`start/end`, `ms/me`, `ps/pe`) instead of physical left/right so the same markup works in both directions.
7. **Design tokens** — colors are `R G B` triplets in `globals.css` (`:root` light, `.dark` dark) consumed by Tailwind as `rgb(var(--token) / <alpha-value>)`. Dark is the default theme (stayro.com look) with the concrete-texture body; light is fully supported.
8. **Centralized scrollbar** — one slim, rounded, theme-aware scrollbar defined once in `globals.css` `@layer base` (`*` + `[data-radix-select-viewport]` override so dropdowns keep it too). No arrow buttons, no per-component duplicates.
9. **Stayro branding** — Tajawal (Arabic-first font), Stayro house-S mark (`components/shared/logo.tsx`, `app/icon.svg`), Ministry of Tourism license **73104535** in the header and footer, real contact channels (Rakan@stayro.com, Abdulrahman@stayro.com, +966 55 123 4471, +966 546 546 480) and socials (@StayroApp on Instagram/TikTok/X).
10. **SEO** — Next.js Metadata API (per-route + per-hotel `generateMetadata`), Open Graph, JSON-LD `TravelAgency` in the root layout, `app/sitemap.ts` (static routes + every hotel), `app/robots.ts`.
11. **Demo data & booking** — `src/data/` holds real Saudi cities and real hotel brands, but ratings, review counts, prices and testimonials are clearly **demo values**. The booking card computes nights + 15% VAT client-side and issues a `STY-XXXXXX` demo reference — no payment until `backend/` is built (see `backend/README.md`).

12. **Two audiences, one API** — guests and staff both go through `apps/api`; nothing talks to Postgres directly. The staff area (`/api/admin/*`) is gated by `public.guests.role = 'staff'`, read from the database on every request so a demotion takes effect immediately. Staff get no extra database grants: RLS stays deny-by-default, and the dashboard is just another API client with a Bearer token.

## The dashboard

`apps/dashboard` is the staff front end. It is not in the repo yet; when it lands it needs no CI change (the workflow runs `pnpm -r` across every workspace package) and no API change beyond the endpoints listed in `docs/API.md`.

What it can build against today: `GET /api/admin/overview`, `/api/admin/bookings` (filter by status, hotel, free text), `/api/admin/bookings/:reference`, `POST /api/admin/bookings/:reference/cancel`, `/api/admin/guests`, `/api/admin/hotels`. Catalog writes (create/edit hotels, rooms, rate plans, images) are not built yet, because their fields come from the dashboard's own forms.

## Naming conventions

- Files: `kebab-case.tsx` / `kebab-case.ts`
- Components & exports: `PascalCase`
- Hooks: `use-camelCase`
- Directories: `kebab-case`

## Adding a new page

1. Add route: `src/app/my-page/page.tsx` (server component, exports `metadata`).
2. Add view: `src/components/pages/my-page-view.tsx` ("use client").
3. Add all strings to **both** `src/i18n/dictionaries/ar.ts` and `en.ts` (the `Dictionary` type enforces key parity).
4. Add the nav entry in `src/data/navigation.ts` if it belongs in the main nav.

## Adding a new stay

Append to `src/data/hotels.ts` (slug, city id from `cities.ts`, district, stars, rating, price, amenities, images, bilingual description). The detail route, metadata and sitemap pick it up automatically — no other file changes needed.

## Adding a new locale

1. Create `src/i18n/dictionaries/<locale>.ts` implementing `Dictionary` from `ar.ts`.
2. Register it in `src/i18n/config.ts` and the `dictionaries` map in `language-provider.tsx`.
