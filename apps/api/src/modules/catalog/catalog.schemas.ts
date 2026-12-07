import { z } from "zod";

const slug = z
  .string()
  .trim()
  .min(2)
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and dashes.");

const localized = (max: number) =>
  z.object({
    ar: z.string().trim().min(1).max(max),
    en: z.string().trim().min(1).max(max),
  });

const imageUrl = z.string().trim().url().max(500);

/**
 * The fields are declared once without defaults so the update schema can stay
 * truly partial: a default would fill an empty patch and hide "send at least one
 * field".
 */
const hotelFields = {
  slug,
  name: z.string().trim().min(2).max(120),
  city: z.string().trim().min(2).max(60),
  district: localized(80),
  stars: z.number().int().min(1).max(5),
  priceFromSar: z.number().int().min(1).max(1_000_000),
  description: localized(2000),
  amenities: z.array(z.string().trim().min(1).max(40)).max(30),
  images: z.array(imageUrl).max(20),
  featured: z.boolean(),
  rating: z.number().min(0).max(5),
  reviewsCount: z.number().int().min(0).max(1_000_000),
};

export const hotelCreateBody = z.object({
  ...hotelFields,
  amenities: hotelFields.amenities.default([]),
  images: hotelFields.images.default([]),
  featured: hotelFields.featured.default(false),
  rating: hotelFields.rating.default(0),
  reviewsCount: hotelFields.reviewsCount.default(0),
});

/** Every field optional, but at least one has to be there. */
export const hotelUpdateBody = z
  .object(hotelFields)
  .partial()
  .refine((value) => Object.keys(value).length > 0, "Send at least one field.");

const roomFields = {
  slug,
  name: localized(120),
  capacity: z.number().int().min(1).max(20),
  bedType: z.string().trim().min(2).max(60),
  sizeSqm: z.number().int().min(1).max(2000).nullable(),
  amenities: z.array(z.string().trim().min(1).max(40)).max(30),
  images: z.array(imageUrl).max(20),
};

export const roomCreateBody = z.object({
  ...roomFields,
  sizeSqm: roomFields.sizeSqm.default(null),
  amenities: roomFields.amenities.default([]),
  images: roomFields.images.default([]),
});

export const roomUpdateBody = z
  .object(roomFields)
  .partial()
  .refine((value) => Object.keys(value).length > 0, "Send at least one field.");

const ratePlanFields = {
  code: slug,
  name: localized(120),
  pricePerNightSar: z.number().min(1).max(1_000_000),
  minNights: z.number().int().min(1).max(365),
  refundable: z.boolean(),
  breakfastIncluded: z.boolean(),
  cancellationPolicy: z.string().trim().max(2000).nullable(),
};

export const ratePlanCreateBody = z.object({
  ...ratePlanFields,
  minNights: ratePlanFields.minNights.default(1),
  refundable: ratePlanFields.refundable.default(true),
  breakfastIncluded: ratePlanFields.breakfastIncluded.default(false),
  cancellationPolicy: ratePlanFields.cancellationPolicy.default(null),
});

export const ratePlanUpdateBody = z
  .object(ratePlanFields)
  .partial()
  .refine((value) => Object.keys(value).length > 0, "Send at least one field.");

export const hotelSlugParams = z.object({ slug: z.string().trim().min(1).max(120) });
export const roomIdParams = z.object({ id: z.string().uuid() });
export const ratePlanIdParams = z.object({ id: z.string().uuid() });

export type HotelCreateBody = z.infer<typeof hotelCreateBody>;
export type HotelUpdateBody = z.infer<typeof hotelUpdateBody>;
export type RoomCreateBody = z.infer<typeof roomCreateBody>;
export type RoomUpdateBody = z.infer<typeof roomUpdateBody>;
export type RatePlanCreateBody = z.infer<typeof ratePlanCreateBody>;
export type RatePlanUpdateBody = z.infer<typeof ratePlanUpdateBody>;
