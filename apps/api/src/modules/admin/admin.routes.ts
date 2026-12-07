import { Router } from "express";
import type {
  AdminBooking,
  AdminGuest,
  AdminHotelSummary,
  AdminOverview,
  Paginated,
  Single,
} from "@stayro/shared";
import { authenticate, currentGuest } from "../../middleware/authenticate.js";
import { requireStaff } from "../../middleware/require-staff.js";
import { validate, validated } from "../../middleware/validate.js";
import { bookingReferenceParams } from "../bookings/bookings.schemas.js";
import {
  adminBookingsQuery,
  adminGuestsQuery,
  adminHotelsQuery,
  type AdminBookingsQuery,
  type AdminGuestsQuery,
  type AdminHotelsQuery,
} from "./admin.schemas.js";
import {
  cancelAdminBooking,
  getAdminBooking,
  getAdminOverview,
  listAdminBookings,
  listAdminGuests,
  listAdminHotels,
} from "./admin.service.js";

/**
 * Staff area. Every route needs a Supabase session whose account has role
 * "staff" in public.guests; a signed-in guest gets 403, no token gets 401.
 */
export const adminRouter: Router = Router();

adminRouter.use(authenticate, requireStaff);

/** GET /api/admin/overview — counts and revenue for the dashboard landing screen. */
adminRouter.get("/overview", async (_request, response) => {
  const payload: Single<AdminOverview> = { data: await getAdminOverview() };
  response.json(payload);
});

/** GET /api/admin/bookings?status=&hotelSlug=&q=&limit=&offset= */
adminRouter.get("/bookings", validate({ query: adminBookingsQuery }), async (request, response) => {
  const query = validated<AdminBookingsQuery>(request, "query");
  const payload: Paginated<AdminBooking> = await listAdminBookings(query);
  response.json(payload);
});

/** GET /api/admin/bookings/:reference */
adminRouter.get(
  "/bookings/:reference",
  validate({ params: bookingReferenceParams }),
  async (request, response) => {
    const { reference } = validated<{ reference: string }>(request, "params");
    const payload: Single<AdminBooking> = { data: await getAdminBooking(reference) };
    response.json(payload);
  },
);

/** POST /api/admin/bookings/:reference/cancel — staff can cancel any booking. */
adminRouter.post(
  "/bookings/:reference/cancel",
  validate({ params: bookingReferenceParams }),
  async (request, response) => {
    const { reference } = validated<{ reference: string }>(request, "params");
    const actor = currentGuest(request);
    const payload: Single<AdminBooking> = { data: await cancelAdminBooking(reference, actor) };
    response.json(payload);
  },
);

/** GET /api/admin/guests?q=&limit=&offset= */
adminRouter.get("/guests", validate({ query: adminGuestsQuery }), async (request, response) => {
  const query = validated<AdminGuestsQuery>(request, "query");
  const payload: Paginated<AdminGuest> = await listAdminGuests(query);
  response.json(payload);
});

/** GET /api/admin/hotels — the catalog with room, rate-plan and booking counts. */
adminRouter.get("/hotels", validate({ query: adminHotelsQuery }), async (request, response) => {
  const query = validated<AdminHotelsQuery>(request, "query");
  const payload: Paginated<AdminHotelSummary> = await listAdminHotels(query);
  response.json(payload);
});
