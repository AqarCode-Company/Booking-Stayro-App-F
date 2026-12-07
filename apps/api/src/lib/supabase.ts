import { env } from "../config/env.js";
import { HttpError } from "./http-error.js";
import { logger } from "../config/logger.js";

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  jwtSecret?: string;
  jwtAudience: string;
}

export function supabaseConfig(): SupabaseConfig {
  if (!env.supabaseUrl || !env.supabaseAnonKey) {
    throw new HttpError(
      503,
      "Supabase Auth is not configured. Set SUPABASE_URL and SUPABASE_ANON_KEY on the API.",
    );
  }
  return {
    url: env.supabaseUrl.replace(/\/+$/, ""),
    anonKey: env.supabaseAnonKey,
    jwtSecret: env.supabaseJwtSecret,
    jwtAudience: env.supabaseJwtAudience,
  };
}

export interface SupabaseSession {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  token_type: string;
}

export interface SupabaseUser {
  id: string;
  email?: string;
  user_metadata?: Record<string, unknown>;
}

export interface SupabaseAuthResult {
  user: SupabaseUser;
  session: SupabaseSession | null;
}

/**
 * What GoTrue's /token endpoint actually returns: the tokens and the user in one
 * flat object, not the { user, session } shape the JS SDK hands back. Reading it
 * as if it were the SDK shape is what made every password sign-in look like it
 * had no session.
 */
interface GoTrueTokenResponse {
  access_token?: string;
  refresh_token?: string;
  expires_in?: number;
  token_type?: string;
  user?: SupabaseUser;
}

function toAuthResult(raw: GoTrueTokenResponse): SupabaseAuthResult {
  if (!raw.user) {
    throw HttpError.badGateway("Supabase Auth returned a token without a user.");
  }
  if (!raw.access_token || !raw.refresh_token) {
    return { user: raw.user, session: null };
  }
  return {
    user: raw.user,
    session: {
      access_token: raw.access_token,
      refresh_token: raw.refresh_token,
      expires_in: raw.expires_in ?? 3600,
      token_type: raw.token_type ?? "bearer",
    },
  };
}

interface GoTrueError {
  error?: string;
  error_description?: string;
  msg?: string;
  message?: string;
}

/**
 * Minimal Supabase Auth (GoTrue) client. Only the endpoints the guest flow needs:
 * sign up, password grant, refresh, recovery, and password update. Everything
 * runs server-side; the browser never talks to Supabase.
 */
async function callAuth<T>(
  path: string,
  init: { method: string; body?: unknown; accessToken?: string },
): Promise<T> {
  const { url, anonKey } = supabaseConfig();
  const headers: Record<string, string> = {
    apikey: anonKey,
    "Content-Type": "application/json",
  };
  if (init.accessToken) headers.Authorization = `Bearer ${init.accessToken}`;

  let response: Response;
  try {
    response = await fetch(`${url}/auth/v1${path}`, {
      method: init.method,
      headers,
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
    });
  } catch (error) {
    logger.error({ err: error, path }, "Supabase Auth is unreachable");
    throw HttpError.badGateway("Supabase Auth is unreachable right now. Try again in a moment.");
  }

  const text = await response.text();
  const payload: unknown = text ? JSON.parse(text) : null;

  if (!response.ok) {
    const detail = (payload ?? {}) as GoTrueError;
    const message =
      detail.msg ?? detail.message ?? detail.error_description ?? detail.error ?? "Auth request failed.";
    logger.warn({ status: response.status, path }, "Supabase Auth rejected a request");
    // Supabase returns 400 for bad credentials; surface that as 401 without leaking which part failed.
    if (response.status === 400 || response.status === 401) {
      throw new HttpError(401, message);
    }
    if (response.status === 429) {
      throw new HttpError(429, "Too many attempts. Try again in a few minutes.");
    }
    throw new HttpError(response.status === 422 ? 422 : 502, message);
  }

  return payload as T;
}

export const supabaseAuth = {
  async signUp(email: string, password: string, fullName: string): Promise<SupabaseAuthResult> {
    const raw = await callAuth<SupabaseAuthResult & Partial<SupabaseUser>>("/signup", {
      method: "POST",
      body: { email, password, data: { full_name: fullName } },
    });
    // GoTrue answers { user, session } when it issues a session, and the bare user
    // object when the project requires email confirmation first.
    if (!raw.user && typeof raw.id === "string") {
      return { user: raw as unknown as SupabaseUser, session: null };
    }
    return raw;
  },

  async signInWithPassword(email: string, password: string): Promise<SupabaseAuthResult> {
    const raw = await callAuth<GoTrueTokenResponse>("/token?grant_type=password", {
      method: "POST",
      body: { email, password },
    });
    return toAuthResult(raw);
  },

  async refresh(refreshToken: string): Promise<SupabaseAuthResult> {
    const raw = await callAuth<GoTrueTokenResponse>("/token?grant_type=refresh_token", {
      method: "POST",
      body: { refresh_token: refreshToken },
    });
    return toAuthResult(raw);
  },

  /** Sends the password-recovery email. Always resolves: the caller must not reveal whether the address exists. */
  async requestPasswordReset(email: string): Promise<void> {
    await callAuth<null>("/recover", { method: "POST", body: { email } });
  },

  async updatePassword(accessToken: string, password: string): Promise<SupabaseUser> {
    return callAuth<SupabaseUser>("/user", {
      method: "PUT",
      body: { password },
      accessToken,
    });
  },

  async getUser(accessToken: string): Promise<SupabaseUser> {
    return callAuth<SupabaseUser>("/user", { method: "GET", accessToken });
  },
};
