import { z } from "zod";

export const createBookingBody = z.object({
  hotelSlug: z.string().trim().min(1).max(120),
  roomSlug: z.string().trim().min(1).max(120),
  ratePlanCode: z.string().trim().min(1).max(40),
  checkIn: z.string().trim().min(10).max(10),
  checkOut: z.string().trim().min(10).max(10),
  guests: z.coerce.number().int().min(1).max(10).default(1),
  specialRequests: z.string().trim().max(500).optional(),
});

export const bookingReferenceParams = z.object({
  reference: z
    .string()
    .trim()
    .regex(/^STY-[A-Z0-9]{6}$/i, "Booking references look like STY-AB12CD.")
    .transform((value) => value.toUpperCase()),
});

export type CreateBookingBody = z.infer<typeof createBookingBody>;
