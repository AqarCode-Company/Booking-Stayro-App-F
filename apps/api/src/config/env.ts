import { config as loadDotenv } from "dotenv";
import { z } from "zod";

loadDotenv({ quiet: true });

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().max(65535).default(4000),
  DATABASE_URL: z.string().min(1).optional(),
  SUPABASE_URL: z.string().url().optional(),
  SUPABASE_ANON_KEY: z.string().min(1).optional(),
  SUPABASE_JWT_SECRET: z.string().min(16).optional(),
  SUPABASE_JWT_AUDIENCE: z.string().min(1).default("authenticated"),
  JWT_SECRET: z.string().min(16, "must be at least 16 characters").optional(),
  JWT_EXPIRES_IN: z.string().min(2).default("7d"),
  CORS_ORIGIN: z.string().default("http://localhost:3000"),
  LOG_LEVEL: z
    .enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"])
    .default("info"),
  RATE_LIMIT_WINDOW_MINUTES: z.coerce.number().int().positive().default(15),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(300),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const problems = parsed.error.issues
    .map((issue) => `${issue.path.join(".") || "env"}: ${issue.message}`)
    .join("; ");
  throw new Error(`Invalid environment configuration — ${problems}`);
}

const raw = parsed.data;

export const env = {
  nodeEnv: raw.NODE_ENV,
  isProduction: raw.NODE_ENV === "production",
  isTest: raw.NODE_ENV === "test",
  port: raw.PORT,
  databaseUrl: raw.DATABASE_URL,
  supabaseUrl: raw.SUPABASE_URL,
  supabaseAnonKey: raw.SUPABASE_ANON_KEY,
  supabaseJwtSecret: raw.SUPABASE_JWT_SECRET,
  supabaseJwtAudience: raw.SUPABASE_JWT_AUDIENCE,
  jwtSecret: raw.JWT_SECRET,
  jwtExpiresIn: raw.JWT_EXPIRES_IN,
  corsOrigins: raw.CORS_ORIGIN.split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
  logLevel: raw.LOG_LEVEL,
  rateLimit: {
    windowMs: raw.RATE_LIMIT_WINDOW_MINUTES * 60 * 1000,
    max: raw.RATE_LIMIT_MAX,
  },
} as const;

const DEV_FALLBACK_SECRET = "stayro-development-secret-do-not-use-in-production";

/** Throws a readable error instead of letting a missing secret become a 500 at request time. */
export function requireJwtSecret(): string {
  if (env.jwtSecret) return env.jwtSecret;
  if (env.isProduction) {
    throw new Error("JWT_SECRET is required when NODE_ENV=production.");
  }
  return DEV_FALLBACK_SECRET;
}

export function requireDatabaseUrl(): string {
  if (!env.databaseUrl) {
    throw new Error(
      "DATABASE_URL is not set. Copy apps/api/.env.example to apps/api/.env and fill it in.",
    );
  }
  return env.databaseUrl;
}
