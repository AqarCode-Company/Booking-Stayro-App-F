import type { AuthenticatedGuest } from "../lib/jwt.js";

declare global {
  namespace Express {
    interface Request {
      /** Set by the authenticate middleware after the Supabase token is verified. */
      guest?: AuthenticatedGuest;
      /** Parsed request parts from the validate middleware. */
      validated?: {
        body?: unknown;
        query?: unknown;
        params?: unknown;
      };
    }
  }
}

export {};
