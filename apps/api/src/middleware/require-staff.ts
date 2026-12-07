import { eq } from "drizzle-orm";
import type { NextFunction, Request, RequestHandler, Response } from "express";
import { getDb } from "../config/database.js";
import { guests } from "../db/schema.js";
import { HttpError } from "../lib/http-error.js";
import { currentGuest } from "./authenticate.js";

/**
 * Allows the request through only for an account whose app-level role is staff.
 *
 * The role is read from public.guests on every request instead of being trusted
 * from a token claim: demoting someone takes effect immediately, and a guest
 * cannot promote themselves by editing their own metadata.
 */
export const requireStaff: RequestHandler = async (
  request: Request,
  _response: Response,
  next: NextFunction,
) => {
  try {
    const identity = currentGuest(request);
    const [row] = await getDb()
      .select({ role: guests.role })
      .from(guests)
      .where(eq(guests.id, identity.id))
      .limit(1);

    if (!row || row.role !== "staff") {
      throw HttpError.forbidden("This area is for staff accounts.");
    }
    next();
  } catch (error) {
    next(error);
  }
};
