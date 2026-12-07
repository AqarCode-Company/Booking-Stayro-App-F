import type { Guest, GuestRole } from "@stayro/shared";
import { getDb } from "../config/database.js";
import { guests, type GuestRow } from "../db/schema.js";
import type { AuthenticatedGuest } from "./jwt.js";
import { HttpError } from "./http-error.js";

/**
 * Makes sure the guest profile row for an authenticated Supabase user exists.
 *
 * The migration also installs an auth.users trigger that inserts this row, so
 * normally the upsert is a no-op. It stays here so the API still works if the
 * trigger was not applied (a fresh project, or a plain Postgres for tests).
 */
export async function ensureGuest(identity: AuthenticatedGuest): Promise<GuestRow> {
  const db = getDb();
  const email = identity.email.toLowerCase();

  const [row] = await db
    .insert(guests)
    .values({
      id: identity.id,
      email,
      fullName: identity.fullName ?? email.split("@")[0] ?? "Guest",
    })
    .onConflictDoUpdate({
      target: guests.id,
      set: { email, updatedAt: new Date() },
    })
    .returning();

  if (!row) {
    throw new HttpError(500, "Could not load the guest profile.");
  }
  return row;
}

export function toGuestDto(row: GuestRow): Guest {
  return {
    id: row.id,
    email: row.email,
    fullName: row.fullName,
    phone: row.phone,
    role: row.role as GuestRole,
    createdAt: row.createdAt.toISOString(),
  };
}
