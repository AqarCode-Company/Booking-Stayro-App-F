import pg from "pg";
import { seedCatalog } from "../../src/db/seed.js";

export const databaseUrl = process.env.DATABASE_URL;
/** Integration tests need a real Postgres; without one they skip instead of failing CI. */
export const hasDatabase = Boolean(databaseUrl);

let seeded = false;

/** Seeds the catalog once per run; the seed is idempotent. */
export async function ensureSeeded(): Promise<void> {
  if (seeded) return;
  await seedCatalog();
  seeded = true;
}

export function createClient(): pg.Client {
  if (!databaseUrl) throw new Error("DATABASE_URL is not set.");
  return new pg.Client({ connectionString: databaseUrl });
}

/**
 * Creates the Supabase Auth user a test token belongs to.
 *
 * In production Supabase Auth creates auth.users first and the trigger mirrors
 * it into public.guests; public.guests.id is a foreign key to auth.users.id, so
 * a token for a user that does not exist there cannot own a profile row. On a
 * plain Postgres without the auth schema the profile row is written directly.
 */
export async function ensureAuthUser(
  id: string,
  email: string,
  fullName = "Test Guest",
): Promise<void> {
  const client = createClient();
  await client.connect();
  try {
    const authTable = await client.query<{ t: string | null }>(
      "select to_regclass('auth.users')::text as t",
    );
    if (!authTable.rows[0]?.t) {
      await client.query(
        `insert into guests (id, email, full_name) values ($1, $2, $3)
         on conflict (id) do nothing`,
        [id, email, fullName],
      );
      return;
    }
    await client.query(
      `insert into auth.users (id, email, raw_user_meta_data) values ($1, $2, $3::jsonb)
       on conflict (id) do nothing`,
      [id, email, JSON.stringify({ full_name: fullName })],
    );
  } finally {
    await client.end();
  }
}

/** Flips an account between guest and staff, the way the staff:promote script does. */
export async function setGuestRole(id: string, role: "guest" | "staff"): Promise<void> {
  const client = createClient();
  await client.connect();
  try {
    await client.query("update guests set role = $2 where id = $1", [id, role]);
  } finally {
    await client.end();
  }
}

/** Removes every booking, guest and auth user a test created, so a live database stays clean. */
export async function cleanupGuests(guestIds: string[]): Promise<void> {
  if (guestIds.length === 0) return;
  const client = createClient();
  await client.connect();
  try {
    await client.query("delete from bookings where guest_id = any($1::uuid[])", [guestIds]);
    await client.query("delete from guests where id = any($1::uuid[])", [guestIds]);
    const authTable = await client.query<{ t: string | null }>(
      "select to_regclass('auth.users')::text as t",
    );
    if (authTable.rows[0]?.t) {
      await client.query("delete from auth.users where id = any($1::uuid[])", [guestIds]);
    }
  } finally {
    await client.end();
  }
}
