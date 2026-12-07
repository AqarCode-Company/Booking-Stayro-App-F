import { Router } from "express";
import type { AuthSession, Guest, SignUpResult, Single } from "@stayro/shared";
import { env } from "../../config/env.js";
import { ensureGuest, toGuestDto } from "../../lib/guests.js";
import { HttpError } from "../../lib/http-error.js";
import { supabaseAuth, type SupabaseAuthResult } from "../../lib/supabase.js";
import { authenticate, currentGuest } from "../../middleware/authenticate.js";
import { validate, validated } from "../../middleware/validate.js";
import {
  forgotPasswordBody,
  loginBody,
  refreshBody,
  registerBody,
  resetPasswordBody,
  type ForgotPasswordBody,
  type LoginBody,
  type RefreshBody,
  type RegisterBody,
  type ResetPasswordBody,
} from "./auth.schemas.js";

export const authRouter: Router = Router();

const ACCESS_COOKIE = "stayro_access_token";
const REFRESH_COOKIE = "stayro_refresh_token";

const cookieOptions = {
  httpOnly: true,
  secure: env.isProduction,
  sameSite: "lax" as const,
  path: "/",
};

function toSession(result: SupabaseAuthResult, guest: Guest): AuthSession | null {
  if (!result.session) return null;
  return {
    accessToken: result.session.access_token,
    refreshToken: result.session.refresh_token,
    expiresIn: result.session.expires_in,
    tokenType: result.session.token_type,
    guest,
  };
}

function setSessionCookies(
  response: { cookie: (name: string, value: string, options: object) => void },
  session: AuthSession,
): void {
  response.cookie(ACCESS_COOKIE, session.accessToken, {
    ...cookieOptions,
    maxAge: session.expiresIn * 1000,
  });
  response.cookie(REFRESH_COOKIE, session.refreshToken, {
    ...cookieOptions,
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });
}

/** POST /api/auth/register — creates the Supabase Auth user and the guest profile. */
authRouter.post("/register", validate({ body: registerBody }), async (request, response) => {
  const body = validated<RegisterBody>(request, "body");
  const result = await supabaseAuth.signUp(body.email, body.password, body.fullName);
  const guest = toGuestDto(await ensureGuest({
    id: result.user.id,
    email: result.user.email ?? body.email,
    fullName: body.fullName,
  }));

  const session = toSession(result, guest);
  if (session) setSessionCookies(response, session);

  const payload: Single<SignUpResult> = {
    data: {
      guest,
      session,
      message: session
        ? "Your account is ready."
        : "Check your email to confirm your account, then sign in.",
    },
  };
  response.status(201).json(payload);
});

/** POST /api/auth/login — password grant through Supabase Auth. */
authRouter.post("/login", validate({ body: loginBody }), async (request, response) => {
  const body = validated<LoginBody>(request, "body");
  const result = await supabaseAuth.signInWithPassword(body.email, body.password);
  const guest = toGuestDto(
    await ensureGuest({
      id: result.user.id,
      email: result.user.email ?? body.email,
      fullName:
        typeof result.user.user_metadata?.full_name === "string"
          ? result.user.user_metadata.full_name
          : null,
    }),
  );

  const session = toSession(result, guest);
  if (!session) {
    throw new HttpError(502, "Supabase Auth returned no session for a password sign-in.");
  }
  setSessionCookies(response, session);

  const payload: Single<AuthSession> = { data: session };
  response.json(payload);
});

/** POST /api/auth/refresh — exchanges a refresh token for a new session. */
authRouter.post("/refresh", validate({ body: refreshBody }), async (request, response) => {
  const body = validated<RefreshBody>(request, "body");
  const result = await supabaseAuth.refresh(body.refreshToken);
  const guest = toGuestDto(
    await ensureGuest({
      id: result.user.id,
      email: result.user.email ?? "",
      fullName:
        typeof result.user.user_metadata?.full_name === "string"
          ? result.user.user_metadata.full_name
          : null,
    }),
  );

  const session = toSession(result, guest);
  if (!session) {
    throw new HttpError(502, "Supabase Auth returned no session for a refresh.");
  }
  setSessionCookies(response, session);

  const payload: Single<AuthSession> = { data: session };
  response.json(payload);
});

/** POST /api/auth/forgot-password — always 202 so the endpoint cannot be used to probe accounts. */
authRouter.post("/forgot-password", validate({ body: forgotPasswordBody }), async (request, response) => {
  const body = validated<ForgotPasswordBody>(request, "body");
  try {
    await supabaseAuth.requestPasswordReset(body.email);
  } catch (error) {
    request.log?.warn({ err: error }, "Password recovery request failed");
  }
  response.status(202).json({
    data: { message: "If that address has an account, a reset link is on its way." },
  });
});

/** POST /api/auth/reset-password — completes a recovery link (Bearer = recovery access token). */
authRouter.post(
  "/reset-password",
  authenticate,
  validate({ body: resetPasswordBody }),
  async (request, response) => {
    const body = validated<ResetPasswordBody>(request, "body");
    const token = request.headers.authorization?.replace(/^Bearer\s+/i, "") ?? "";
    await supabaseAuth.updatePassword(token, body.password);
    response.json({ data: { message: "Password updated. Sign in with your new password." } });
  },
);

/** GET /api/auth/me — the signed-in guest's profile. */
authRouter.get("/me", authenticate, async (request, response) => {
  const guest = await ensureGuest(currentGuest(request));
  const payload: Single<Guest> = { data: toGuestDto(guest) };
  response.json(payload);
});

/** POST /api/auth/logout — clears the session cookies. Tokens stay valid until they expire. */
authRouter.post("/logout", (_request, response) => {
  response.clearCookie(ACCESS_COOKIE, cookieOptions);
  response.clearCookie(REFRESH_COOKIE, cookieOptions);
  response.status(204).end();
});
