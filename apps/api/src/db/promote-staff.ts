/**
 * Makes an existing account staff, so it can call /api/admin, or puts it back.
 *
 *   pnpm --filter @stayro/api staff:promote someone@example.com
 *   pnpm --filter @stayro/api staff:demote  someone@example.com
 *
 * The account has to exist in public.guests first, which happens when the person
 * signs up through Supabase Auth (the auth trigger mirrors the user in).
 */
import { sql } from "drizzle-orm";
import { closeDatabase, getDb } from "../config/database.js";
import { logger } from "../config/logger.js";
import { guests } from "./schema.js";

const STAFF = "staff";
const GUEST = "guest";

async function main(): Promise<void> {
  const [command, email] = process.argv.slice(2);
  const role = command === "demote" ? GUEST : command === "promote" ? STAFF : null;

  if (!role || !email) {
    logger.error("Usage: tsx src/db/promote-staff.ts <promote|demote> <email>");
    process.exitCode = 1;
    return;
  }

  const [updated] = await getDb()
    .update(guests)
    .set({ role, updatedAt: new Date() })
    .where(sql`lower(${guests.email}) = lower(${email})`)
    .returning({ id: guests.id, email: guests.email, role: guests.role });

  if (!updated) {
    logger.error({ email }, "No account with that email; they have to sign up first");
    process.exitCode = 1;
    return;
  }

  logger.info({ id: updated.id, email: updated.email, role: updated.role }, "Staff role updated");
}

main()
  .catch((error: unknown) => {
    logger.error({ err: error }, "Changing the staff role failed");
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeDatabase();
  });
