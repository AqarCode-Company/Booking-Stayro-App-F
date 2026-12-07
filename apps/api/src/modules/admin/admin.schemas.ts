import { z } from "zod";

const page = {
  limit: z.coerce.number().int().min(1).max(100).default(25),
  offset: z.coerce.number().int().min(0).default(0),
};

export const adminBookingsQuery = z.object({
  status: z.enum(["confirmed", "cancelled"]).optional(),
  hotelSlug: z.string().trim().min(1).max(120).optional(),
  /** Matches the booking reference, the guest's email or name, or the hotel name. */
  q: z.string().trim().min(1).max(120).optional(),
  ...page,
});

export const adminGuestsQuery = z.object({
  q: z.string().trim().min(1).max(120).optional(),
  ...page,
});

export const adminHotelsQuery = z.object({ ...page });

export type AdminBookingsQuery = z.infer<typeof adminBookingsQuery>;
export type AdminGuestsQuery = z.infer<typeof adminGuestsQuery>;
export type AdminHotelsQuery = z.infer<typeof adminHotelsQuery>;
