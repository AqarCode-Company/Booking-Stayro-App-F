import { differenceInCalendarDays, isValid, parseISO } from "date-fns";
import { MAX_STAY_NIGHTS } from "@stayro/shared";
import { HttpError } from "./http-error.js";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Parses a YYYY-MM-DD string as a calendar date, rejecting impossible dates like 2026-02-31. */
export function parseCalendarDate(value: string, field: string): Date {
  if (!ISO_DATE.test(value)) {
    throw HttpError.badRequest(`${field} must be a date in YYYY-MM-DD format.`, { field });
  }
  const date = parseISO(`${value}T00:00:00Z`);
  if (!isValid(date) || date.toISOString().slice(0, 10) !== value) {
    throw HttpError.badRequest(`${field} is not a real calendar date.`, { field });
  }
  return date;
}

/**
 * Midnight UTC today. Deliberately not date-fns startOfDay, which uses the
 * process timezone: a server in Riyadh would otherwise compare a local midnight
 * against UTC dates and reject a valid "check in today" booking.
 */
export function todayUtc(now: Date = new Date()): Date {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

export interface StayWindow {
  checkIn: string;
  checkOut: string;
  nights: number;
}

/**
 * Validates a requested stay: real dates, in the future (or today), in the right
 * order, and no longer than MAX_STAY_NIGHTS. The API rejects past or impossible
 * dates here; the database rejects overlaps separately.
 */
export function resolveStayWindow(
  checkIn: string,
  checkOut: string,
  now: Date = new Date(),
): StayWindow {
  const start = parseCalendarDate(checkIn, "checkIn");
  const end = parseCalendarDate(checkOut, "checkOut");

  if (start < todayUtc(now)) {
    throw HttpError.badRequest("checkIn cannot be in the past.", { field: "checkIn" });
  }
  if (end <= start) {
    throw HttpError.badRequest("checkOut must be after checkIn.", { field: "checkOut" });
  }

  const nights = differenceInCalendarDays(end, start);
  if (nights > MAX_STAY_NIGHTS) {
    throw HttpError.badRequest(`A stay cannot be longer than ${MAX_STAY_NIGHTS} nights.`, {
      field: "checkOut",
      maxNights: MAX_STAY_NIGHTS,
    });
  }

  return { checkIn, checkOut, nights };
}
