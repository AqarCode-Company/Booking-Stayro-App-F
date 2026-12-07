import { createApp } from "./app.js";
import { closeDatabase, getPool } from "./config/database.js";
import { env, requireJwtSecret } from "./config/env.js";
import { logger } from "./config/logger.js";

function assertProductionConfig(): void {
  requireJwtSecret();
  if (!env.databaseUrl) {
    logger.warn("DATABASE_URL is not set: catalog, availability and booking endpoints will fail.");
  }
  if (!env.supabaseUrl || !env.supabaseAnonKey) {
    logger.warn("SUPABASE_URL / SUPABASE_ANON_KEY are not set: auth endpoints will answer 503.");
  }
}

async function main(): Promise<void> {
  assertProductionConfig();

  const app = createApp();
  const server = app.listen(env.port, () => {
    logger.info({ port: env.port, environment: env.nodeEnv }, "Stayro API listening");
  });

  if (env.databaseUrl) {
    try {
      await getPool().query("select 1");
      logger.info("Postgres connection established");
    } catch (error) {
      logger.error({ err: error }, "Postgres is not reachable yet; the API will keep retrying per request");
    }
  }

  const shutdown = (signal: string): void => {
    logger.info({ signal }, "Shutting down");
    server.close(() => {
      void closeDatabase().finally(() => process.exit(0));
    });
    setTimeout(() => process.exit(1), 10_000).unref();
  };

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
}

void main();
