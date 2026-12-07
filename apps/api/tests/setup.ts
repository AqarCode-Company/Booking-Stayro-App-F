import { config as loadDotenv } from "dotenv";

// Test mode first, so .env cannot switch the app into development logging.
process.env.NODE_ENV = "test";
loadDotenv({ quiet: true });

// Offline Supabase settings so the auth middleware can be exercised without the
// network: tests sign their own HS256 tokens with this secret.
process.env.SUPABASE_URL ??= "https://stayro-test.supabase.co";
process.env.SUPABASE_ANON_KEY ??= "test-anon-key";
process.env.SUPABASE_JWT_SECRET ??= "stayro-test-jwt-secret-0123456789abcdef";
process.env.SUPABASE_JWT_AUDIENCE ??= "authenticated";
process.env.LOG_LEVEL = "silent";
