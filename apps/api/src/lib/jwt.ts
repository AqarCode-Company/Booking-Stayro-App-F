import { createRemoteJWKSet, decodeJwt, jwtVerify, type JWTPayload } from "jose";
import { logger } from "../config/logger.js";
import { HttpError } from "./http-error.js";
import { supabaseConfig } from "./supabase.js";

export interface AuthenticatedGuest {
  id: string;
  email: string;
  fullName: string | null;
}

let jwks: ReturnType<typeof createRemoteJWKSet> | undefined;

function claimsToGuest(payload: JWTPayload): AuthenticatedGuest {
  const email = typeof payload.email === "string" ? payload.email : undefined;
  if (!payload.sub || !email) {
    throw HttpError.unauthorized("Token is missing a subject or email claim.");
  }
  const metadata = (payload.user_metadata ?? {}) as Record<string, unknown>;
  const fullName = typeof metadata.full_name === "string" ? metadata.full_name : null;
  return { id: payload.sub, email: email.toLowerCase(), fullName };
}

/**
 * Verifies a Supabase access token.
 *
 * Current Supabase projects sign tokens with an asymmetric key published at
 * /auth/v1/.well-known/jwks.json (ES256/RS256), so that path is the default. The
 * legacy HS256 project secret is still honoured when SUPABASE_JWT_SECRET is set.
 */
export async function verifySupabaseToken(token: string): Promise<AuthenticatedGuest> {
  const { url, jwtSecret, jwtAudience } = supabaseConfig();

  try {
    if (jwtSecret) {
      const { payload } = await jwtVerify(token, new TextEncoder().encode(jwtSecret), {
        audience: jwtAudience,
      });
      return claimsToGuest(payload);
    }

    jwks ??= createRemoteJWKSet(new URL(`${url}/auth/v1/.well-known/jwks.json`));
    const { payload } = await jwtVerify(token, jwks, {
      audience: jwtAudience,
      issuer: `${url}/auth/v1`,
    });
    return claimsToGuest(payload);
  } catch (error) {
    if (error instanceof HttpError) throw error;
    logger.debug({ err: error }, "Supabase token verification failed");
    throw HttpError.unauthorized("Your session is invalid or has expired.");
  }
}

/** Reads the subject without verifying — used only to shape error messages, never for access. */
export function peekSubject(token: string): string | null {
  try {
    const payload = decodeJwt(token);
    return typeof payload.sub === "string" ? payload.sub : null;
  } catch {
    return null;
  }
}
