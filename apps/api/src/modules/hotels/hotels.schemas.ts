import { z } from "zod";

export const listHotelsQuery = z.object({
  city: z.string().trim().min(1).max(60).optional(),
  featured: z.enum(["true", "false"]).optional(),
  minStars: z.coerce.number().int().min(1).max(5).optional(),
  q: z.string().trim().min(1).max(120).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  offset: z.coerce.number().int().min(0).default(0),
});

export const hotelSlugParams = z.object({
  slug: z.string().trim().min(1).max(120),
});

export const availabilityQuery = z.object({
  checkIn: z.string().trim().min(10).max(10),
  checkOut: z.string().trim().min(10).max(10),
  guests: z.coerce.number().int().min(1).max(10).default(2),
});

export type ListHotelsQuery = z.infer<typeof listHotelsQuery>;
export type AvailabilityQuery = z.infer<typeof availabilityQuery>;
