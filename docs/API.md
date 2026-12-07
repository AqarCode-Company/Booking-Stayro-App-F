# Stayro API

The Express service in `apps/api`. It is the only component that holds a privileged
Postgres connection, so the guest site and the dashboard both call it instead of
touching the database directly.

- Local base URL: `http://localhost:4000`
- Every route is under `/api` except `GET /`, which returns `{ status, uptime }` so a
  host health check has something to hit.
- All prices are Saudi riyals with two decimals. VAT is 15% and is always computed on
  the server; a client can never send a price.

## Authentication

Supabase Auth issues the session. The API only verifies it.

```
Authorization: Bearer <supabase access token>
```

- No cookie, no CSRF surface: the browser keeps the session and sends the header.
- Verification uses the project's JWKS (`/auth/v1/.well-known/jwks.json`), falling back
  to the legacy HS256 secret only if `SUPABASE_JWT_SECRET` is set.
- `401` means missing, invalid or expired token. The client should refresh through
  Supabase and retry.
- `403` means the token is valid but the account is not allowed: either it is a guest
  calling `/api/admin/*`, or the origin is not in `CORS_ORIGIN`.

### Staff accounts

`/api/admin/*` needs `public.guests.role = 'staff'`. The role is read from the database
on every request, so demoting someone takes effect immediately instead of when their
token expires.

```bash
pnpm --filter @stayro/api staff:promote someone@example.com   # after they sign up
pnpm --filter @stayro/api staff:demote  someone@example.com
```

This is deliberately not a JWT claim, and staff get no new database grants: RLS stays
deny-by-default and the dashboard talks to this API, not to Postgres.

## Response shapes

Single resource:

```json
{ "data": { "...": "..." } }
```

Collection:

```json
{ "data": [], "meta": { "count": 12, "total": 12, "limit": 25, "offset": 0 } }
```

Error, on every non-2xx:

```json
{ "statusCode": 409, "error": "Conflict", "message": "Those dates are already booked for this room." }
```

Validation errors add `details.issues[]` with `{ path, message }`.

## Public catalog

### `GET /api/hotels`

Query: `city`, `featured` (`true`|`false`), `minStars` (1-5), `q`, `limit` (1-100,
default 50), `offset`.

Returns `Paginated<HotelSummary>` — slug, name, city, district `{ar,en}`, stars,
rating, reviewsCount, priceFromSar, amenities, images, description `{ar,en}`, featured.

### `GET /api/hotels/:slug`

Returns `Single<HotelDetail>`: the summary plus `rooms[]`, each with its `ratePlans[]`.
`404` when the slug is unknown.

### `GET /api/hotels/:slug/availability?checkIn=YYYY-MM-DD&checkOut=YYYY-MM-DD&guests=2`

Returns `Single<AvailabilityResponse>`: the stay window, the requested guest count and
one entry per room with `available: boolean` and its rate plans priced for that exact
window (`subtotalSar`, `vatSar`, `totalSar`).

A room is unavailable when a confirmed booking overlaps the window; the check is the
same exclusion constraint the write path relies on, so the answer cannot drift from it.

## Auth

### `POST /api/auth/register`

```json
{ "email": "guest@example.com", "password": "min 8 chars", "fullName": "Aqar Code" }
```

`201` with `{ guest, session, message }`. When the project requires email confirmation,
`session` is `null` and `message` is "Check your email to confirm your account, then
sign in." Supabase's own rate limit surfaces as `429`.

### `POST /api/auth/login`

`{ email, password }` → `Single<AuthSession>`: `accessToken`, `refreshToken`,
`expiresIn`, `tokenType`, `guest`. `401` on bad credentials, `422` if the address is not
confirmed yet.

### `POST /api/auth/refresh`, `POST /api/auth/forgot-password`, `POST /api/auth/reset-password`

Thin relays to Supabase Auth so the web app never needs the Supabase SDK for them.

## Guest bookings (authenticated)

### `POST /api/bookings`

```json
{
  "hotelSlug": "shaza-riyadh",
  "roomSlug": "deluxe-king",
  "ratePlanCode": "flex",
  "checkIn": "2026-03-01",
  "checkOut": "2026-03-04",
  "guests": 2,
  "specialRequests": "High floor"
}
```

`201` with the booking. The server owns the nightly price, VAT, total and the
`STY-XXXXXX` reference. Errors worth handling: `409` overlapping stay (message says so),
`422` room capacity or minimum nights, `404` unknown hotel/room/rate plan.

### `GET /api/bookings`

The signed-in guest's bookings, newest first.

### `GET /api/bookings/:reference`

`404` if the booking is not theirs — not `403`, so references cannot be probed.

### `POST /api/bookings/:reference/cancel`

`200` with the cancelled booking, `409` if it was already cancelled.

## Staff area (authenticated + staff role)

All routes below return `403` for a signed-in guest.

### `GET /api/admin/overview`

```json
{
  "data": {
    "hotels": 12, "rooms": 36, "ratePlans": 108, "guests": 4,
    "bookings": { "total": 9, "confirmed": 8, "cancelled": 1, "upcoming": 6 },
    "revenue": { "confirmedTotalSar": 21450, "next30DaysSar": 8200 },
    "generatedAt": "2026-12-07T15:00:00.000Z"
  }
}
```

`revenue.confirmedTotalSar` sums confirmed bookings; `next30DaysSar` is the part of that
whose check-in falls in the next 30 days.

### `GET /api/admin/bookings`

Query: `status` (`confirmed`|`cancelled`), `hotelSlug`, `q` (matches reference, guest
email, guest name or hotel name), `limit` (1-100, default 25), `offset`.

Returns `Paginated<AdminBooking>`: the guest booking shape plus
`guest: { id, email, fullName, phone }`.

### `GET /api/admin/bookings/:reference`

`Single<AdminBooking>`, any guest's booking. `404` if it does not exist.

### `POST /api/admin/bookings/:reference/cancel`

Cancels any booking. `409` if already cancelled.

### `GET /api/admin/guests?q=&limit=&offset=`

`Paginated<AdminGuest>`: `id`, `email`, `fullName`, `phone`, `role`, `createdAt`,
`bookingsCount`.

### `GET /api/admin/hotels?limit=&offset=`

`Paginated<AdminHotelSummary>`: catalog rows with `roomsCount`, `ratePlansCount`,
`bookingsCount`.

### Catalog writes (`/api/admin/catalog`)

Staff only, JSON bodies. Every write is logged with the staff id, email and the row it
touched (`action` = `catalog.hotel.create` and so on), so "who changed the price" is
answerable from the log.

| Route | Body | Returns |
| --- | --- | --- |
| `POST /api/admin/catalog/hotels` | full hotel | `201 Single<HotelDetail>`, `409` if the slug is taken |
| `PATCH /api/admin/catalog/hotels/:slug` | any subset | `Single<HotelDetail>`, `400` if the body is empty |
| `DELETE /api/admin/catalog/hotels/:slug` | - | `{ "data": { "slug": "..." } }`, `409` if a booking still points at it |
| `POST /api/admin/catalog/hotels/:slug/rooms` | full room | `201 Single<Room>`, `409` on a duplicate room slug in that hotel |
| `PATCH /api/admin/catalog/rooms/:id` | any subset | `Single<Room>`, `400` if empty |
| `DELETE /api/admin/catalog/rooms/:id` | - | `{ "data": { "id": "..." } }`, `409` if a booking still points at it |
| `POST /api/admin/catalog/rooms/:id/rate-plans` | full rate plan | `201 Single<RatePlan>`, `409` on a duplicate code in that room |
| `PATCH /api/admin/catalog/rate-plans/:id` | any subset | `Single<RatePlan>`, `400` if empty |
| `DELETE /api/admin/catalog/rate-plans/:id` | - | `{ "data": { "id": "..." } }`, `409` if a booking still points at it |

Hotel body: `slug` (lowercase, dashes), `name`, `city`, `district` `{ ar, en }`,
`stars` 1-5, `priceFromSar` (integer), `description` `{ ar, en }`, `amenities` (string[]),
`images` (absolute URLs), `featured`, `rating` 0-5, `reviewsCount`. Defaults: empty
amenities and images, `featured: false`, `rating: 0`, `reviewsCount: 0`.

Room body: `slug`, `name` `{ ar, en }`, `capacity` 1-20, `bedType`, `sizeSqm` (or
`null`), `amenities`, `images`.

Rate plan body: `code` (lowercase, dashes), `name` `{ ar, en }`, `pricePerNightSar`,
`minNights` (default 1), `refundable` (default `true`), `breakfastIncluded` (default
`false`), `cancellationPolicy` (or `null`).

Bad input returns `400` with `{ "message": ..., "details": { "field": [...] } }`.

## CORS

`CORS_ORIGIN` is a comma-separated allow-list, e.g.

```
CORS_ORIGIN=http://localhost:3000,https://stayro-app.vercel.app,http://localhost:5173
```

A browser origin that is not on the list gets `403` from the CORS layer. The dashboard's
dev server and deployed origin both need an entry. Requests with no `Origin` header
(server-to-server, curl) are allowed.

## Rate limits

- Whole API: `RATE_LIMIT_MAX` requests per `RATE_LIMIT_WINDOW_MINUTES` (default 300 / 15
  min), per IP.
- `/api/auth/*`: 20 requests per window.
- Supabase Auth has its own limits; a `429` with "Too many attempts" comes from Supabase,
  not from this service, and retrying makes the window longer.

## Health

- `GET /` → `{ status: "ok", uptime }`
- `GET /api/health` → status, uptime, timestamp, version
- `GET /api/health/ready` → the same plus `database: "up" | "down"`; `503` when the pool
  cannot answer
