import { and, eq } from "drizzle-orm";
import type { HotelDetail, RatePlan, Room } from "@stayro/shared";
import { getDb } from "../../config/database.js";
import { hotels, ratePlans, rooms } from "../../db/schema.js";
import { HttpError } from "../../lib/http-error.js";
import { getHotel, toRatePlan, toRoom } from "../hotels/hotels.service.js";
import type {
  HotelCreateBody,
  HotelUpdateBody,
  RatePlanCreateBody,
  RatePlanUpdateBody,
  RoomCreateBody,
  RoomUpdateBody,
} from "./catalog.schemas.js";

/** The Postgres error code, looking through the driver's wrapping layers. */
function pgCode(error: unknown): string | undefined {
  let current: unknown = error;
  for (let depth = 0; current && depth < 4; depth += 1) {
    const code = (current as { code?: unknown }).code;
    if (typeof code === "string") return code;
    current = (current as { cause?: unknown }).cause;
  }
  return undefined;
}

/** A foreign key still pointing at the row: deleting it would orphan a booking. */
function rethrowWriteError(error: unknown, message: string): never {
  const code = pgCode(error);
  if (code === "23503") throw HttpError.conflict(message);
  if (code === "23505") throw HttpError.conflict("That slug or code is already used here.");
  throw error;
}

async function findHotelId(slug: string): Promise<string> {
  const [row] = await getDb().select({ id: hotels.id }).from(hotels).where(eq(hotels.slug, slug)).limit(1);
  if (!row) throw HttpError.notFound(`No hotel ${slug}.`);
  return row.id;
}

async function findRoom(roomId: string) {
  const [row] = await getDb().select().from(rooms).where(eq(rooms.id, roomId)).limit(1);
  if (!row) throw HttpError.notFound(`No room ${roomId}.`);
  return row;
}

async function findRatePlan(planId: string) {
  const [row] = await getDb().select().from(ratePlans).where(eq(ratePlans.id, planId)).limit(1);
  if (!row) throw HttpError.notFound(`No rate plan ${planId}.`);
  return row;
}

export async function createHotel(input: HotelCreateBody): Promise<HotelDetail> {
  try {
    await getDb().insert(hotels).values({
      slug: input.slug,
      name: input.name,
      city: input.city,
      districtAr: input.district.ar,
      districtEn: input.district.en,
      stars: input.stars,
      rating: String(input.rating),
      reviewsCount: input.reviewsCount,
      priceFromSar: input.priceFromSar,
      descriptionAr: input.description.ar,
      descriptionEn: input.description.en,
      amenities: input.amenities,
      images: input.images,
      featured: input.featured,
    });
  } catch (error) {
    rethrowWriteError(error, "A hotel with that slug already exists.");
  }
  return getHotel(input.slug);
}

export async function updateHotel(slug: string, patch: HotelUpdateBody): Promise<HotelDetail> {
  const values: Record<string, unknown> = { updatedAt: new Date() };
  if (patch.slug !== undefined) values.slug = patch.slug;
  if (patch.name !== undefined) values.name = patch.name;
  if (patch.city !== undefined) values.city = patch.city;
  if (patch.district !== undefined) {
    values.districtAr = patch.district.ar;
    values.districtEn = patch.district.en;
  }
  if (patch.stars !== undefined) values.stars = patch.stars;
  if (patch.priceFromSar !== undefined) values.priceFromSar = patch.priceFromSar;
  if (patch.description !== undefined) {
    values.descriptionAr = patch.description.ar;
    values.descriptionEn = patch.description.en;
  }
  if (patch.amenities !== undefined) values.amenities = patch.amenities;
  if (patch.images !== undefined) values.images = patch.images;
  if (patch.featured !== undefined) values.featured = patch.featured;
  if (patch.rating !== undefined) values.rating = String(patch.rating);
  if (patch.reviewsCount !== undefined) values.reviewsCount = patch.reviewsCount;

  try {
    const [updated] = await getDb()
      .update(hotels)
      .set(values)
      .where(eq(hotels.slug, slug))
      .returning({ slug: hotels.slug });
    if (!updated) throw HttpError.notFound(`No hotel ${slug}.`);
    return getHotel(updated.slug);
  } catch (error) {
    rethrowWriteError(error, "A hotel with that slug already exists.");
  }
}

export async function deleteHotel(slug: string): Promise<{ slug: string }> {
  try {
    const [deleted] = await getDb()
      .delete(hotels)
      .where(eq(hotels.slug, slug))
      .returning({ slug: hotels.slug });
    if (!deleted) throw HttpError.notFound(`No hotel ${slug}.`);
    return deleted;
  } catch (error) {
    rethrowWriteError(error, "That hotel has bookings, so it cannot be deleted.");
  }
}

export async function createRoom(hotelSlug: string, input: RoomCreateBody): Promise<Room> {
  const hotelId = await findHotelId(hotelSlug);
  try {
    const [row] = await getDb()
      .insert(rooms)
      .values({
        hotelId,
        slug: input.slug,
        nameAr: input.name.ar,
        nameEn: input.name.en,
        capacity: input.capacity,
        bedType: input.bedType,
        sizeSqm: input.sizeSqm,
        amenities: input.amenities,
        images: input.images,
      })
      .returning();
    if (!row) throw new HttpError(500, "The room was not created.");
    return toRoom(row, []);
  } catch (error) {
    rethrowWriteError(error, "That room slug is already used in this hotel.");
  }
}

export async function updateRoom(roomId: string, patch: RoomUpdateBody): Promise<Room> {
  const values: Record<string, unknown> = {};
  if (patch.slug !== undefined) values.slug = patch.slug;
  if (patch.name !== undefined) {
    values.nameAr = patch.name.ar;
    values.nameEn = patch.name.en;
  }
  if (patch.capacity !== undefined) values.capacity = patch.capacity;
  if (patch.bedType !== undefined) values.bedType = patch.bedType;
  if (patch.sizeSqm !== undefined) values.sizeSqm = patch.sizeSqm;
  if (patch.amenities !== undefined) values.amenities = patch.amenities;
  if (patch.images !== undefined) values.images = patch.images;

  try {
    const [row] = await getDb().update(rooms).set(values).where(eq(rooms.id, roomId)).returning();
    if (!row) throw HttpError.notFound(`No room ${roomId}.`);
    const plans = await getDb().select().from(ratePlans).where(eq(ratePlans.roomId, roomId));
    return toRoom(row, plans);
  } catch (error) {
    rethrowWriteError(error, "That room slug is already used in this hotel.");
  }
}

export async function deleteRoom(roomId: string): Promise<{ id: string }> {
  try {
    const [deleted] = await getDb()
      .delete(rooms)
      .where(eq(rooms.id, roomId))
      .returning({ id: rooms.id });
    if (!deleted) throw HttpError.notFound(`No room ${roomId}.`);
    return deleted;
  } catch (error) {
    rethrowWriteError(error, "That room has bookings, so it cannot be deleted.");
  }
}

export async function createRatePlan(roomId: string, input: RatePlanCreateBody): Promise<RatePlan> {
  await findRoom(roomId);
  try {
    const [row] = await getDb()
      .insert(ratePlans)
      .values({
        roomId,
        code: input.code,
        nameAr: input.name.ar,
        nameEn: input.name.en,
        pricePerNightSar: input.pricePerNightSar.toFixed(2),
        minNights: input.minNights,
        refundable: input.refundable,
        breakfastIncluded: input.breakfastIncluded,
        cancellationPolicy: input.cancellationPolicy,
      })
      .returning();
    if (!row) throw new HttpError(500, "The rate plan was not created.");
    return toRatePlan(row);
  } catch (error) {
    rethrowWriteError(error, "That code is already used in this room.");
  }
}

export async function updateRatePlan(
  planId: string,
  patch: RatePlanUpdateBody,
): Promise<RatePlan> {
  const values: Record<string, unknown> = {};
  if (patch.code !== undefined) values.code = patch.code;
  if (patch.name !== undefined) {
    values.nameAr = patch.name.ar;
    values.nameEn = patch.name.en;
  }
  if (patch.pricePerNightSar !== undefined) values.pricePerNightSar = patch.pricePerNightSar.toFixed(2);
  if (patch.minNights !== undefined) values.minNights = patch.minNights;
  if (patch.refundable !== undefined) values.refundable = patch.refundable;
  if (patch.breakfastIncluded !== undefined) values.breakfastIncluded = patch.breakfastIncluded;
  if (patch.cancellationPolicy !== undefined) values.cancellationPolicy = patch.cancellationPolicy;

  try {
    const [row] = await getDb()
      .update(ratePlans)
      .set(values)
      .where(eq(ratePlans.id, planId))
      .returning();
    if (!row) throw HttpError.notFound(`No rate plan ${planId}.`);
    return toRatePlan(row);
  } catch (error) {
    rethrowWriteError(error, "That code is already used in this room.");
  }
}

export async function deleteRatePlan(planId: string): Promise<{ id: string }> {
  await findRatePlan(planId);
  try {
    const [deleted] = await getDb()
      .delete(ratePlans)
      .where(and(eq(ratePlans.id, planId)))
      .returning({ id: ratePlans.id });
    if (!deleted) throw HttpError.notFound(`No rate plan ${planId}.`);
    return deleted;
  } catch (error) {
    rethrowWriteError(error, "That rate plan has bookings, so it cannot be deleted.");
  }
}
