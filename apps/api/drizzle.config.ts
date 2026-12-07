import { config as loadDotenv } from "dotenv";
import { defineConfig } from "drizzle-kit";

loadDotenv({ quiet: true });

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  strict: true,
  verbose: true,
  // Only read by `db:migrate`; `db:generate` works offline.
  dbCredentials: { url: process.env.DATABASE_URL ?? "" },
});
