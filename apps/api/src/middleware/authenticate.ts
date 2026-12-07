import type { NextFunction, Request, RequestHandler, Response } from "express";
import { HttpError } from "../lib/http-error.js";
import { verifySupabaseToken, type AuthenticatedGuest } from "../lib/jwt.js";

const BEARER = /^Bearer\s+(.+)$/i;

function readToken(request: Request): string | null {
  const header = request.headers.authorization;
  if (header) {
    const match = BEARER.exec(header);
    if (match?.[1]) return match[1].trim();
  }
  const cookie = (request.cookies as Record<string, string> | undefined)?.stayro_access_token;
  return cookie ?? null;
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
