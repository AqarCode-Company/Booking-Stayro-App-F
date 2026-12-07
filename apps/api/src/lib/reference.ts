import { randomInt } from "node:crypto";
import { BOOKING_REFERENCE_ALPHABET, BOOKING_REFERENCE_PREFIX } from "@stayro/shared";

/** STY-XXXXXX from an unambiguous alphabet (no O/0, I/1). */
export function generateBookingReference(length = 6): string {
  let code = "";
  for (let index = 0; index < length; index += 1) {
    code += BOOKING_REFERENCE_ALPHABET[randomInt(BOOKING_REFERENCE_ALPHABET.length)];
  }
  return `${BOOKING_REFERENCE_PREFIX}-${code}`;
}

interface PostgresErrorLike {
  code: string;
  constraint?: string;
}

/**
 * Finds the Postgres error behind a driver error.
 *
 * Drizzle wraps driver failures in a DrizzleQueryError, so the SQLSTATE and
 * constraint name live on the cause chain rather than on the thrown object.
 */
function postgresError(error: unknown): PostgresErrorLike | null {
  let current: unknown = error;
  for (let depth = 0; depth < 5; depth += 1) {
    if (typeof current !== "object" || current === null) return null;
    const candidate = current as { code?: unknown; constraint?: unknown; cause?: unknown };
    if (typeof candidate.code === "string") {
      return {
        code: candidate.code,
        constraint: typeof candidate.constraint === "string" ? candidate.constraint : undefined,
      };
    }
    current = candidate.cause;
  }
  return null;
}

/** 23505 — a unique index rejected the row (e.g. a booking reference collision). */
export function isUniqueViolation(error: unknown): boolean {
  return postgresError(error)?.code === "23505";
}

/** 23P01 — the exclusion constraint rejected an overlapping stay on the same room. */
export function isExclusionViolation(error: unknown): boolean {
  return postgresError(error)?.code === "23P01";
}

export function constraintName(error: unknown): string | undefined {
  return postgresError(error)?.constraint;
}
