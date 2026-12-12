import pg from "pg";
import { describe, expect, it } from "vitest";
import { connectionStringForPool } from "../src/config/database.js";

const POOLER_URL =
  "postgresql://postgres.ref:secret@aws-1-eu-west-1.pooler.supabase.com:5432/postgres";

/** What pg would hand to TLS for a given pool URL, without opening a connection. */
function sslFor(connectionString: string): unknown {
  const client = new pg.Client({ connectionString: connectionStringForPool(connectionString) });
  // connectionParameters is runtime state that @types/pg does not declare.
  return (client as unknown as { connectionParameters: { ssl?: unknown } }).connectionParameters
    .ssl;
}

describe("database TLS", () => {
  it("encrypts with sslmode=require without verifying the chain", () => {
    // On its own, pg 8 treats require as verify-full and rejects the Supabase pooler's
    // chain with "self-signed certificate in certificate chain".
    expect(sslFor(`${POOLER_URL}?sslmode=require`)).toEqual({ rejectUnauthorized: false });
  });

  it("keeps full verification when the URL asks for it", () => {
    expect(sslFor(`${POOLER_URL}?sslmode=verify-full`)).toEqual({});
  });

  it("keeps other parameters and adds the flag once", () => {
    const once = connectionStringForPool(`${POOLER_URL}?sslmode=require&application_name=stayro`);
    expect(once).toContain("application_name=stayro");
    expect(once.match(/uselibpqcompat=true/g)).toHaveLength(1);
    expect(connectionStringForPool(once)).toBe(once);
  });
});
