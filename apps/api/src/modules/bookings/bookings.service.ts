import { and, desc, eq } from "drizzle-orm";
import type { Booking, BookingStatus, Paginated } from "@stayro/shared";
import { getDb } from "../../config/database.js";
import { bookings, hotels, ratePlans, rooms } from "../../db/schema.js";
import { resolveStayWindow } from "../../lib/dates.js";
import { ensureGuest } from "../../lib/guests.js";
import { HttpError } from "../../lib/http-error.js";
import type { AuthenticatedGuest } from "../../lib/jwt.js";
import { priceStay } from "../../lib/pricing.js";
import { generateBookingReference, isExclusionViolation, isUniqueViolation } from "../../lib/reference.js";

export const bookingSelection = {
  id: bookings.id,
  reference: bookings.reference,
  status: bookings.status,
  checkIn: bookings.checkIn,
  checkOut: bookings.checkOut,
  nights: bookings.nights,
  guestsCount: bookings.guestsCount,
  currency: bookings.currency,
  pricePerNightSar: bookings.pricePerNightSar,
  subtotalSar: bookings.subtotalSar,
  vatSar: bookings.vatSar,
  totalSar: bookings.totalSar,
  specialRequests: bookings.specialRequests,
  createdAt: bookings.createdAt,
  cancelledAt: bookings.cancelledAt,
  hotelId: hotels.id,
  hotelSlug: hotels.slug,
  hotelName: hotels.name,
  hotelCity: hotels.city,
  roomId: rooms.id,
  roomSlug: rooms.slug,
  roomNameAr: rooms.nameAr,
  roomNameEn: rooms.nameEn,
  ratePlanCode: ratePlans.code,
  ratePlanNameAr: ratePlans.nameAr,
  ratePlanNameEn: ratePlans.nameEn,
} as const;

export type BookingRowJoined = {
  id: string;
  reference: string;
  status: BookingStatus;
  checkIn: string;
  checkOut: string;
  nights: number;
  guestsCount: number;
  currency: string;
  pricePerNightSar: string;
  subtotalSar: string;
  vatSar: string;
  totalSar: string;
  specialRequests: string | null;
  createdAt: Date;
  cancelledAt: Date | null;
  hotelId: string;
  hotelSlug: string;
  hotelName: string;
  hotelCity: string;
  roomId: string;
  roomSlug: string;
  roomNameAr: string;
  roomNameEn: string;
  ratePlanCode: string;
  ratePlanNameAr: string;
  ratePlanNameEn: string;
};

export function toBookingDto(row: BookingRowJoined): Booking {
  return {
    id: row.id,
    reference: row.reference,
    status: row.status,
    hotel: { id: row.hotelId, slug: row.hotelSlug, name: row.hotelName, city: row.hotelCity },
    room: {
      id: row.roomId,
      slug: row.roomSlug,
      name: { ar: row.roomNameAr, en: row.roomNameEn },
    },
    ratePlan: {
      code: row.ratePlanCode,
      name: { ar: row.ratePlanNameAr, en: row.ratePlanNameEn },
    },
    stay: { checkIn: row.checkIn, checkOut: row.checkOut, nights: row.nights },
    guests: row.guestsCount,
    currency: "SAR",
    pricePerNightSar: Number(row.pricePerNightSar),
    subtotalSar: Number(row.subtotalSar),
    vatSar: Number(row.vatSar),
    totalSar: Number(row.totalSar),
    specialRequests: row.specialRequests,
    createdAt: row.createdAt.toISOString(),
    cancelledAt: row.cancelledAt ? row.cancelledAt.toISOString() : null,
  };
}

export interface CreateBookingInput {
  hotelSlug: string;
  roomSlug: string;
  ratePlanCode: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  specialRequests?: string;
}

/**
 * Creates a booking for the signed-in guest.
 *
 * The server owns every value a client could otherwise fake: the nightly price
 * comes from the rate plan, VAT from the shared constant, the total from the
 * server-side calculation and the reference from the crypto RNG. Overlaps are
 * refused here (409) and again by the database exclusion constraint, so a
 * second writer racing this one still cannot double-book the room.
 */
export async function createBooking(
  identity: AuthenticatedGuest,
  input: CreateBookingInput,
): Promise<Booking> {
  const db = getDb();
  const stay = resolveStayWindow(input.checkIn, input.checkOut);
  const guest = await ensureGuest(identity);

  const [hotel] = await db.select().from(hotels).where(eq(hotels.slug, input.hotelSlug)).limit(1);
  if (!hotel) throw HttpError.notFound(`No hotel with the slug "${input.hotelSlug}".`);

  const [room] = await db
    .select()
    .from(rooms)
    .where(and(eq(rooms.hotelId, hotel.id), eq(rooms.slug, input.roomSlug)))
    .limit(1);
  if (!room) throw HttpError.notFound(`No room "${input.roomSlug}" at ${hotel.name}.`);

  if (input.guests > room.capacity) {
    throw HttpError.unprocessable(
      `That room sleeps ${room.capacity} guests; ${input.guests} were requested.`,
      { field: "guests", capacity: room.capacity },
    );
  }

  const [plan] = await db
    .select()
    .from(ratePlans)
    .where(and(eq(ratePlans.roomId, room.id), eq(ratePlans.code, input.ratePlanCode)))
    .limit(1);
  if (!plan) throw HttpError.notFound(`No rate plan "${input.ratePlanCode}" for that room.`);

  if (stay.nights < plan.minNights) {
    throw HttpError.unprocessable(
      `The ${plan.nameEn} rate needs a minimum stay of ${plan.minNights} nights.`,
      { field: "checkOut", minNights: plan.minNights },
    );
  }

  const price = priceStay(Number(plan.pricePerNightSar), stay.nights);

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const reference = generateBookingReference();
    try {
      const [created] = await db
        .insert(bookings)
        .values({
          reference,
          guestId: guest.id,
          hotelId: hotel.id,
          roomId: room.id,
          ratePlanId: plan.id,
          checkIn: stay.checkIn,
          checkOut: stay.checkOut,
          nights: stay.nights,
          guestsCount: input.guests,
          currency: "SAR",
          pricePerNightSar: price.pricePerNightSar.toFixed(2),
          subtotalSar: price.subtotalSar.toFixed(2),
          vatSar: price.vatSar.toFixed(2),
          totalSar: price.totalSar.toFixed(2),
          status: "confirmed",
          specialRequests: input.specialRequests ?? null,
        })
        .returning({ id: bookings.id, reference: bookings.reference });

      if (!created) throw new HttpError(500, "The booking could not be saved.");

      const booking = await findBookingRow(created.id);
      return toBookingDto(booking);
    } catch (error) {
      if (isExclusionViolation(error)) {
        throw HttpError.conflict(
          "Those dates are already booked for this room. Pick another room or another window.",
          { field: "stay" },
        );
      }
      if (isUniqueViolation(error)) {
        continue;
      }
      throw error;
    }
  }

  throw new HttpError(503, "Could not allocate a booking reference. Please try again.");
}

async function findBookingRow(id: string): Promise<BookingRowJoined> {
  const db = getDb();
  const [row] = await db
    .select(bookingSelection)
    .from(bookings)
    .innerJoin(hotels, eq(bookings.hotelId, hotels.id))
    .innerJoin(rooms, eq(bookings.roomId, rooms.id))
    .innerJoin(ratePlans, eq(bookings.ratePlanId, ratePlans.id))
    .where(eq(bookings.id, id))
    .limit(1);

  if (!row) throw new HttpError(500, "The booking could not be read back.");
  return row;
}

export async function listBookings(identity: AuthenticatedGuest): Promise<Paginated<Booking>> {
  const db = getDb();
  const guest = await ensureGuest(identity);

  const rows = await db
    .select(bookingSelection)
    .from(bookings)
    .innerJoin(hotels, eq(bookings.hotelId, hotels.id))
    .innerJoin(rooms, eq(bookings.roomId, rooms.id))
    .innerJoin(ratePlans, eq(bookings.ratePlanId, ratePlans.id))
    .where(eq(bookings.guestId, guest.id))
    .orderBy(desc(bookings.createdAt));

  return {
    data: rows.map(toBookingDto),
    meta: { count: rows.length, total: rows.length, limit: rows.length, offset: 0 },
  };
}

/** Only the guest who owns a booking can read it; anyone else gets a 404, not a 403. */
export async function getBooking(identity: AuthenticatedGuest, reference: string): Promise<Booking> {
  const db = getDb();
  const guest = await ensureGuest(identity);

  const [row] = await db
    .select(bookingSelection)
    .from(bookings)
    .innerJoin(hotels, eq(bookings.hotelId, hotels.id))
    .innerJoin(rooms, eq(bookings.roomId, rooms.id))
    .innerJoin(ratePlans, eq(bookings.ratePlanId, ratePlans.id))
    .where(and(eq(bookings.reference, reference), eq(bookings.guestId, guest.id)))
    .limit(1);

  if (!row) throw HttpError.notFound(`No booking ${reference} on your account.`);
  return toBookingDto(row);
}

export async function cancelBooking(
  identity: AuthenticatedGuest,
  reference: string,
): Promise<Booking> {
  const db = getDb();
  const guest = await ensureGuest(identity);

  const [updated] = await db
    .update(bookings)
    .set({ status: "cancelled", cancelledAt: new Date() })
    .where(
      and(
        eq(bookings.reference, reference),
        eq(bookings.guestId, guest.id),
        eq(bookings.status, "confirmed"),
      ),
    )
    .returning({ id: bookings.id });

  if (!updated) {
    // Either it is not theirs, does not exist, or was already cancelled.
    const existing = await getBooking(identity, reference);
    if (existing.status === "cancelled") {
      throw HttpError.conflict(`Booking ${reference} is already cancelled.`);
    }
    throw HttpError.notFound(`No booking ${reference} on your account.`);
  }

  return toBookingDto(await findBookingRow(updated.id));
}
