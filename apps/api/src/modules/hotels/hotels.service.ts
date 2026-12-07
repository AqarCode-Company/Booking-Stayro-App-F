import { and, asc, count, desc, eq, gte, ilike, inArray, or, sql } from "drizzle-orm";
import type {
  AmenityKey,
  AvailabilityResponse,
  HotelDetail,
  HotelSummary,
  Paginated,
  PricedRatePlan,
  RatePlan,
  Room,
} from "@stayro/shared";
import { getDb } from "../../config/database.js";
import {
  bookings,
  hotels,
  ratePlans,
  rooms,
  type HotelRow,
  type RatePlanRow,
  type RoomRow,
} from "../../db/schema.js";
import { resolveStayWindow } from "../../lib/dates.js";
import { HttpError } from "../../lib/http-error.js";
import { priceStay } from "../../lib/pricing.js";

const asAmenities = (values: string[]): AmenityKey[] => values as AmenityKey[];

export function toHotelSummary(row: HotelRow): HotelSummary {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    city: row.city,
    district: { ar: row.districtAr, en: row.districtEn },
    stars: row.stars,
    rating: Number(row.rating),
    reviewsCount: row.reviewsCount,
    priceFromSar: row.priceFromSar,
    amenities: asAmenities(row.amenities),
    images: row.images,
    description: { ar: row.descriptionAr, en: row.descriptionEn },
    featured: row.featured,
  };
}

export function toRatePlan(row: RatePlanRow): RatePlan {
  return {
    id: row.id,
    code: row.code,
    name: { ar: row.nameAr, en: row.nameEn },
    pricePerNightSar: Number(row.pricePerNightSar),
    minNights: row.minNights,
    refundable: row.refundable,
    breakfastIncluded: row.breakfastIncluded,
    cancellationPolicy: row.cancellationPolicy,
  };
}

export function toRoom(row: RoomRow, plans: RatePlanRow[]): Room {
  return {
    id: row.id,
    slug: row.slug,
    name: { ar: row.nameAr, en: row.nameEn },
    capacity: row.capacity,
    bedType: row.bedType,
    sizeSqm: row.sizeSqm,
    amenities: asAmenities(row.amenities),
    images: row.images,
    ratePlans: plans.map(toRatePlan),
  };
}

export interface HotelFilters {
  city?: string;
  featured?: boolean;
  minStars?: number;
  q?: string;
  limit: number;
  offset: number;
}

export async function listHotels(filters: HotelFilters): Promise<Paginated<HotelSummary>> {
  const db = getDb();
  const conditions = [];

  if (filters.city) conditions.push(eq(hotels.city, filters.city.toLowerCase()));
  if (filters.featured !== undefined) conditions.push(eq(hotels.featured, filters.featured === true));
  if (filters.minStars !== undefined) conditions.push(gte(hotels.stars, filters.minStars));
  if (filters.q) {
    const pattern = `%${filters.q}%`;
    conditions.push(
      or(
        ilike(hotels.name, pattern),
        ilike(hotels.city, pattern),
        ilike(hotels.descriptionEn, pattern),
        ilike(hotels.descriptionAr, pattern),
      ),
    );
  }

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const [rows, totals] = await Promise.all([
    db
      .select()
      .from(hotels)
      .where(where)
      .orderBy(desc(hotels.featured), asc(hotels.name))
      .limit(filters.limit)
      .offset(filters.offset),
    db.select({ value: count() }).from(hotels).where(where),
  ]);

  return {
    data: rows.map(toHotelSummary),
    meta: {
      count: rows.length,
      total: totals[0]?.value ?? 0,
      limit: filters.limit,
      offset: filters.offset,
    },
  };
}

async function findHotelRow(slug: string): Promise<HotelRow> {
  const db = getDb();
  const [hotel] = await db.select().from(hotels).where(eq(hotels.slug, slug)).limit(1);
  if (!hotel) {
    throw HttpError.notFound(`No hotel with the slug "${slug}".`);
  }
  return hotel;
}

export async function getHotel(slug: string): Promise<HotelDetail> {
  const db = getDb();
  const hotel = await findHotelRow(slug);

  const roomRows = await db
    .select()
    .from(rooms)
    .where(eq(rooms.hotelId, hotel.id))
    .orderBy(asc(rooms.capacity), asc(rooms.slug));

  const planRows =
    roomRows.length > 0
      ? await db
          .select()
          .from(ratePlans)
          .where(inArray(ratePlans.roomId, roomRows.map((room) => room.id)))
          .orderBy(asc(ratePlans.pricePerNightSar))
      : [];

  return {
    ...toHotelSummary(hotel),
    rooms: roomRows.map((room) =>
      toRoom(
        room,
        planRows.filter((plan) => plan.roomId === room.id),
      ),
    ),
  };
}

export async function getAvailability(
  slug: string,
  checkIn: string,
  checkOut: string,
  guests: number,
): Promise<AvailabilityResponse> {
  const db = getDb();
  const stay = resolveStayWindow(checkIn, checkOut);
  const hotel = await findHotelRow(slug);

  const roomRows = await db
    .select()
    .from(rooms)
    .where(and(eq(rooms.hotelId, hotel.id), gte(rooms.capacity, guests)))
    .orderBy(asc(rooms.capacity), asc(rooms.slug));

  const planRows =
    roomRows.length > 0
      ? await db
          .select()
          .from(ratePlans)
          .where(inArray(ratePlans.roomId, roomRows.map((room) => room.id)))
          .orderBy(asc(ratePlans.pricePerNightSar))
      : [];

  // A room is unavailable when a confirmed booking's half-open stay range
  // overlaps the requested window. The exclusion constraint enforces the same
  // rule on write; this read just tells the caller what is free.
  const busy =
    roomRows.length > 0
      ? await db
          .select({ roomId: bookings.roomId })
          .from(bookings)
          .where(
            and(
              inArray(
                bookings.roomId,
                roomRows.map((room) => room.id),
              ),
              eq(bookings.status, "confirmed"),
              sql`${bookings.stay} && daterange(${stay.checkIn}::date, ${stay.checkOut}::date, '[)')`,
            ),
          )
      : [];

  const busyRoomIds = new Set(busy.map((row) => row.roomId));

  return {
    hotel: { id: hotel.id, slug: hotel.slug, name: hotel.name },
    stay,
    guests,
    rooms: roomRows.map((room) => {
      const plans: PricedRatePlan[] = planRows
        .filter((plan) => plan.roomId === room.id && plan.minNights <= stay.nights)
        .map((plan) => {
          const price = priceStay(Number(plan.pricePerNightSar), stay.nights);
          return {
            ...toRatePlan(plan),
            subtotalSar: price.subtotalSar,
            vatSar: price.vatSar,
            totalSar: price.totalSar,
          };
        });

      const { ratePlans: _ignored, ...roomWithoutPlans } = toRoom(room, []);
      return {
        room: roomWithoutPlans,
        available: !busyRoomIds.has(room.id),
        ratePlans: plans,
      };
    }),
  };
}
