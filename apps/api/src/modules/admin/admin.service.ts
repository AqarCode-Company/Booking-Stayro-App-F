import { and, desc, eq, ilike, or, sql, type SQL } from "drizzle-orm";
import type {
  AdminBooking,
  AdminGuest,
  AdminHotelSummary,
  AdminOverview,
  GuestRole,
  Paginated,
} from "@stayro/shared";
import { getDb } from "../../config/database.js";
import { logger } from "../../config/logger.js";
import { bookings, guests, hotels, ratePlans, rooms } from "../../db/schema.js";
import { HttpError } from "../../lib/http-error.js";
import { bookingSelection, toBookingDto, type BookingRowJoined } from "../bookings/bookings.service.js";
import type { AdminBookingsQuery, AdminGuestsQuery, AdminHotelsQuery } from "./admin.schemas.js";

const adminBookingSelection = {
  ...bookingSelection,
  guestId: guests.id,
  guestEmail: guests.email,
  guestFullName: guests.fullName,
  guestPhone: guests.phone,
} as const;

type AdminBookingRow = BookingRowJoined & {
  guestId: string;
  guestEmail: string;
  guestFullName: string;
  guestPhone: string | null;
};

function toAdminBooking(row: AdminBookingRow): AdminBooking {
  return {
    ...toBookingDto(row),
    guest: {
      id: row.guestId,
      email: row.guestEmail,
      fullName: row.guestFullName,
      phone: row.guestPhone,
    },
  };
}

/**
 * Free text goes into ILIKE patterns, so LIKE wildcards are removed rather than
 * escaped: a stray % would otherwise turn a search into "return everything".
 */
function likeNeedle(value: string): string {
  return `%${value.replace(/[%_\\]/g, "")}%`;
}

function bookingFilters(query: AdminBookingsQuery): SQL | undefined {
  const filters: SQL[] = [];
  if (query.status) filters.push(eq(bookings.status, query.status));
  if (query.hotelSlug) filters.push(eq(hotels.slug, query.hotelSlug));
  if (query.q) {
    const needle = likeNeedle(query.q);
    const match = or(
      ilike(bookings.reference, needle),
      ilike(guests.email, needle),
      ilike(guests.fullName, needle),
      ilike(hotels.name, needle),
    );
    if (match) filters.push(match);
  }
  return filters.length === 0 ? undefined : and(...filters);
}

/** Every booking, newest first, with the guest attached. */
export async function listAdminBookings(
  query: AdminBookingsQuery,
): Promise<Paginated<AdminBooking>> {
  const db = getDb();
  const where = bookingFilters(query);

  const rows = await db
    .select(adminBookingSelection)
    .from(bookings)
    .innerJoin(guests, eq(bookings.guestId, guests.id))
    .innerJoin(hotels, eq(bookings.hotelId, hotels.id))
    .innerJoin(rooms, eq(bookings.roomId, rooms.id))
    .innerJoin(ratePlans, eq(bookings.ratePlanId, ratePlans.id))
    .where(where)
    .orderBy(desc(bookings.createdAt))
    .limit(query.limit)
    .offset(query.offset);

  const [counted] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(bookings)
    .innerJoin(guests, eq(bookings.guestId, guests.id))
    .innerJoin(hotels, eq(bookings.hotelId, hotels.id))
    .where(where);

  return {
    data: rows.map(toAdminBooking),
    meta: {
      count: rows.length,
      total: counted?.total ?? rows.length,
      limit: query.limit,
      offset: query.offset,
    },
  };
}

export async function getAdminBooking(reference: string): Promise<AdminBooking> {
  const [row] = await getDb()
    .select(adminBookingSelection)
    .from(bookings)
    .innerJoin(guests, eq(bookings.guestId, guests.id))
    .innerJoin(hotels, eq(bookings.hotelId, hotels.id))
    .innerJoin(rooms, eq(bookings.roomId, rooms.id))
    .innerJoin(ratePlans, eq(bookings.ratePlanId, ratePlans.id))
    .where(eq(bookings.reference, reference))
    .limit(1);

  if (!row) throw HttpError.notFound(`No booking ${reference}.`);
  return toAdminBooking(row);
}

/**
 * Staff cancellation: the same transition a guest can make, but on any booking.
 * Unlike the guest path there is no ownership filter, so the acting staff account
 * is written to the log: without it a cancelled booking has no attribution.
 */
export async function cancelAdminBooking(
  reference: string,
  actor: { id: string; email: string },
): Promise<AdminBooking> {
  const [updated] = await getDb()
    .update(bookings)
    .set({ status: "cancelled", cancelledAt: new Date() })
    .where(and(eq(bookings.reference, reference), eq(bookings.status, "confirmed")))
    .returning({ reference: bookings.reference });

  if (!updated) {
    const existing = await getAdminBooking(reference);
    if (existing.status === "cancelled") {
      throw HttpError.conflict(`Booking ${reference} is already cancelled.`);
    }
    throw HttpError.notFound(`No booking ${reference}.`);
  }
  logger.info(
    { action: "admin.booking.cancel", staffId: actor.id, staffEmail: actor.email, reference },
    "staff cancelled a booking",
  );
  return getAdminBooking(reference);
}

export async function listAdminGuests(query: AdminGuestsQuery): Promise<Paginated<AdminGuest>> {
  const db = getDb();
  const where = query.q
    ? or(ilike(guests.email, likeNeedle(query.q)), ilike(guests.fullName, likeNeedle(query.q)))
    : undefined;

  const rows = await db
    .select({
      id: guests.id,
      email: guests.email,
      fullName: guests.fullName,
      phone: guests.phone,
      role: guests.role,
      createdAt: guests.createdAt,
      // Plain SQL with the outer table named: drizzle drops the table prefix for a
      // column used inside a select-list sql`` template, which made "id" ambiguous.
      bookingsCount: sql<number>`(select count(*)::int from bookings b where b.guest_id = guests.id)`,
    })
    .from(guests)
    .where(where)
    .orderBy(desc(guests.createdAt))
    .limit(query.limit)
    .offset(query.offset);

  const [counted] = await db.select({ total: sql<number>`count(*)::int` }).from(guests).where(where);

  return {
    data: rows.map((row) => ({
      id: row.id,
      email: row.email,
      fullName: row.fullName,
      phone: row.phone,
      role: row.role as GuestRole,
      createdAt: row.createdAt.toISOString(),
      bookingsCount: row.bookingsCount,
    })),
    meta: {
      count: rows.length,
      total: counted?.total ?? rows.length,
      limit: query.limit,
      offset: query.offset,
    },
  };
}

export async function listAdminHotels(
  query: AdminHotelsQuery,
): Promise<Paginated<AdminHotelSummary>> {
  const db = getDb();
  const rows = await db
    .select({
      id: hotels.id,
      slug: hotels.slug,
      name: hotels.name,
      city: hotels.city,
      stars: hotels.stars,
      featured: hotels.featured,
      roomsCount: sql<number>`(select count(*)::int from rooms r where r.hotel_id = hotels.id)`,
      ratePlansCount: sql<number>`(select count(*)::int from rate_plans rp join rooms r on r.id = rp.room_id where r.hotel_id = hotels.id)`,
      bookingsCount: sql<number>`(select count(*)::int from bookings b where b.hotel_id = hotels.id)`,
    })
    .from(hotels)
    .orderBy(hotels.name)
    .limit(query.limit)
    .offset(query.offset);

  const [counted] = await db.select({ total: sql<number>`count(*)::int` }).from(hotels);

  return {
    data: rows,
    meta: {
      count: rows.length,
      total: counted?.total ?? rows.length,
      limit: query.limit,
      offset: query.offset,
    },
  };
}

/** The numbers a dashboard puts on its landing screen. */
export async function getAdminOverview(): Promise<AdminOverview> {
  const db = getDb();

  const [
    [hotelCount],
    [roomCount],
    [ratePlanCount],
    [guestCount],
    statusRows,
    [revenue],
    [upcoming],
  ] = await Promise.all([
    db.select({ n: sql<number>`count(*)::int` }).from(hotels),
    db.select({ n: sql<number>`count(*)::int` }).from(rooms),
    db.select({ n: sql<number>`count(*)::int` }).from(ratePlans),
    db.select({ n: sql<number>`count(*)::int` }).from(guests),
    db
      .select({ status: bookings.status, n: sql<number>`count(*)::int` })
      .from(bookings)
      .groupBy(bookings.status),
    db
      .select({
        confirmed: sql<number>`coalesce(sum(${bookings.totalSar}), 0)::float`,
        next30: sql<number>`coalesce(sum(${bookings.totalSar}) filter (where ${bookings.checkIn} <= current_date + interval '30 days'), 0)::float`,
      })
      .from(bookings)
      .where(eq(bookings.status, "confirmed")),
    db
      .select({ n: sql<number>`count(*)::int` })
      .from(bookings)
      .where(and(eq(bookings.status, "confirmed"), sql`${bookings.checkIn} >= current_date`)),
  ]);

  const byStatus = new Map(statusRows.map((row) => [row.status, row.n]));
  const confirmed = byStatus.get("confirmed") ?? 0;
  const cancelled = byStatus.get("cancelled") ?? 0;

  return {
    hotels: hotelCount?.n ?? 0,
    rooms: roomCount?.n ?? 0,
    ratePlans: ratePlanCount?.n ?? 0,
    guests: guestCount?.n ?? 0,
    bookings: { total: confirmed + cancelled, confirmed, cancelled, upcoming: upcoming?.n ?? 0 },
    revenue: {
      confirmedTotalSar: revenue?.confirmed ?? 0,
      next30DaysSar: revenue?.next30 ?? 0,
    },
    generatedAt: new Date().toISOString(),
  };
}
