import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "../db/schema.js";
import { requireDatabaseUrl } from "./env.js";
import { logger } from "./logger.js";

let pool: pg.Pool | undefined;
let database: NodePgDatabase<typeof schema> | undefined;

export function getPool(): pg.Pool {
  if (!pool) {
    // Serverless hosts (Vercel) run many short-lived instances, so the pool has to
    // stay small and give connections back quickly; a long-running server keeps the
    // defaults and can raise PG_POOL_MAX.
    pool = new pg.Pool({
      connectionString: requireDatabaseUrl(),
      max: Number(process.env.PG_POOL_MAX ?? 10),
      idleTimeoutMillis: Number(process.env.PG_POOL_IDLE_MS ?? 30_000),
      connectionTimeoutMillis: 10_000,
    });
    pool.on("error", (error) => {
      logger.error({ err: error }, "Unexpected PostgreSQL pool error");
    });
  }
  return pool;
}

export function getDb(): NodePgDatabase<typeof schema> {
  if (!database) {
    database = drizzle(getPool(), { schema });
  }
  return database;
}

export type Database = ReturnType<typeof getDb>;

export async function checkDatabase(): Promise<boolean> {
  try {
    await getPool().query("select 1");
    return true;
  } catch (error) {
    logger.warn({ err: error }, "Database health check failed");
    return false;
  }
}

export async function closeDatabase(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = undefined;
    database = undefined;
  }
}
