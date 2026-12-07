import type { NextFunction, Request, RequestHandler, Response } from "express";
import { HttpError } from "../lib/http-error.js";
import { verifySupabaseToken, type AuthenticatedGuest } from "../lib/jwt.js";

function readToken(request: Request): string | null {
  // Bearer only: the web app keeps the Supabase session client-side and sends the
  // access token in this header. No cookies means no CSRF surface on this API.
  const header = request.headers.authorization;
  if (!header) return null;
  const prefix = "bearer ";
  if (header.slice(0, prefix.length).toLowerCase() !== prefix) return null;
  const token = header.slice(prefix.length).trim();
  return token.length > 0 ? token : null;
}

/**
 * Requires a valid Supabase access token and puts the caller on `request.guest`.
 * The token is issued by Supabase Auth; this service only verifies it.
 */
export const authenticate: RequestHandler = async (
  request: Request,
  _response: Response,
  next: NextFunction,
) => {
  try {
    const token = readToken(request);
    if (!token) {
      throw HttpError.unauthorized("Sign in to continue.");
    }
    request.guest = await verifySupabaseToken(token);
    next();
  } catch (error) {
    next(error);
  }
};

export function currentGuest(request: Request): AuthenticatedGuest {
  if (!request.guest) {
    throw HttpError.unauthorized("Sign in to continue.");
  }
  return request.guest;
}
