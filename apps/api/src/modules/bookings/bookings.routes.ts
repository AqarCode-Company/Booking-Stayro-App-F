import { Router } from "express";
import type { Booking, Paginated, Single } from "@stayro/shared";
import { authenticate, currentGuest } from "../../middleware/authenticate.js";
import { validate, validated } from "../../middleware/validate.js";
import {
  bookingReferenceParams,
  createBookingBody,
  type CreateBookingBody,
} from "./bookings.schemas.js";
import { cancelBooking, createBooking, getBooking, listBookings } from "./bookings.service.js";

export const bookingsRouter: Router = Router();

bookingsRouter.use(authenticate);

/** POST /api/bookings — the server prices the stay and issues the reference. */
bookingsRouter.post("/", validate({ body: createBookingBody }), async (request, response) => {
  const booking = await createBooking(
    currentGuest(request),
    validated<CreateBookingBody>(request, "body"),
  );
  const payload: Single<Booking> = { data: booking };
  response.status(201).json(payload);
});

/** GET /api/bookings — the signed-in guest's bookings, newest first. */
bookingsRouter.get("/", async (request, response) => {
  const payload: Paginated<Booking> = await listBookings(currentGuest(request));
  response.json(payload);
});

/** GET /api/bookings/:reference */
bookingsRouter.get(
  "/:reference",
  validate({ params: bookingReferenceParams }),
  async (request, response) => {
    const { reference } = validated<{ reference: string }>(request, "params");
    const payload: Single<Booking> = { data: await getBooking(currentGuest(request), reference) };
    response.json(payload);
  },
);

/** POST /api/bookings/:reference/cancel */
bookingsRouter.post(
  "/:reference/cancel",
  validate({ params: bookingReferenceParams }),
  async (request, response) => {
    const { reference } = validated<{ reference: string }>(request, "params");
    const payload: Single<Booking> = {
      data: await cancelBooking(currentGuest(request), reference),
    };
    response.json(payload);
  },
);
