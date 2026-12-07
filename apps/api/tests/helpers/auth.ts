import { randomUUID } from "node:crypto";
import { SignJWT } from "jose";

/**
 * Signs a Supabase-shaped access token with the test HS256 secret from
 * tests/setup.ts, so the real authenticate middleware can be exercised offline.
 */
export async function signGuestToken(
  options: { sub?: string; email?: string; fullName?: string } = {},
): Promise<{ token: string; guestId: string; email: string }> {
  const guestId = options.sub ?? randomUUID();
  const email = options.email ?? `guest-${guestId.slice(0, 8)}@stayro.test`;
  const secret = new TextEncoder().encode(process.env.SUPABASE_JWT_SECRET ?? "");

  const token = await new SignJWT({
    email,
    role: "authenticated",
    user_metadata: { full_name: options.fullName ?? "Test Guest" },
  })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(guestId)
    .setAudience(process.env.SUPABASE_JWT_AUDIENCE ?? "authenticated")
    .setIssuer(`${process.env.SUPABASE_URL ?? ""}/auth/v1`)
    .setIssuedAt()
    .setExpirationTime("1h")
    .sign(secret);

  return { token, guestId, email };
}
