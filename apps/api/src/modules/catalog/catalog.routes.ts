import { Router } from "express";
import type { HotelDetail, RatePlan, Room, Single } from "@stayro/shared";
import { authenticate, currentGuest } from "../../middleware/authenticate.js";
import { requireStaff } from "../../middleware/require-staff.js";
import { validate, validated } from "../../middleware/validate.js";
import { logger } from "../../config/logger.js";
import {
  hotelCreateBody,
  hotelSlugParams,
  hotelUpdateBody,
  ratePlanCreateBody,
  ratePlanIdParams,
  ratePlanUpdateBody,
  roomCreateBody,
  roomIdParams,
  roomUpdateBody,
  type HotelCreateBody,
  type HotelUpdateBody,
  type RatePlanCreateBody,
  type RatePlanUpdateBody,
  type RoomCreateBody,
  type RoomUpdateBody,
} from "./catalog.schemas.js";
import {
  createHotel,
  createRatePlan,
  createRoom,
  deleteHotel,
  deleteRatePlan,
  deleteRoom,
  updateHotel,
  updateRatePlan,
  updateRoom,
} from "./catalog.service.js";

/**
 * Catalog writes. Staff only, and every change is logged with the account that
 * made it: the catalog is what guests book against, so "who changed the price"
 * has to be answerable.
 */
export const catalogRouter: Router = Router();

catalogRouter.use(authenticate, requireStaff);

function audit(request: Parameters<typeof currentGuest>[0], action: string, target: string): void {
  const actor = currentGuest(request);
  logger.info({ action, staffId: actor.id, staffEmail: actor.email, target }, "catalog write");
}

catalogRouter.post("/hotels", validate({ body: hotelCreateBody }), async (request, response) => {
  const body = validated<HotelCreateBody>(request, "body");
  const payload: Single<HotelDetail> = { data: await createHotel(body) };
  audit(request, "catalog.hotel.create", body.slug);
  response.status(201).json(payload);
});

catalogRouter.patch(
  "/hotels/:slug",
  validate({ params: hotelSlugParams, body: hotelUpdateBody }),
  async (request, response) => {
    const { slug } = validated<{ slug: string }>(request, "params");
    const body = validated<HotelUpdateBody>(request, "body");
    const payload: Single<HotelDetail> = { data: await updateHotel(slug, body) };
    audit(request, "catalog.hotel.update", slug);
    response.json(payload);
  },
);

catalogRouter.delete(
  "/hotels/:slug",
  validate({ params: hotelSlugParams }),
  async (request, response) => {
    const { slug } = validated<{ slug: string }>(request, "params");
    const deleted = await deleteHotel(slug);
    audit(request, "catalog.hotel.delete", slug);
    response.json({ data: deleted });
  },
);

catalogRouter.post(
  "/hotels/:slug/rooms",
  validate({ params: hotelSlugParams, body: roomCreateBody }),
  async (request, response) => {
    const { slug } = validated<{ slug: string }>(request, "params");
    const body = validated<RoomCreateBody>(request, "body");
    const payload: Single<Room> = { data: await createRoom(slug, body) };
    audit(request, "catalog.room.create", `${slug}/${body.slug}`);
    response.status(201).json(payload);
  },
);

catalogRouter.patch(
  "/rooms/:id",
  validate({ params: roomIdParams, body: roomUpdateBody }),
  async (request, response) => {
    const { id } = validated<{ id: string }>(request, "params");
    const body = validated<RoomUpdateBody>(request, "body");
    const payload: Single<Room> = { data: await updateRoom(id, body) };
    audit(request, "catalog.room.update", id);
    response.json(payload);
  },
);

catalogRouter.delete("/rooms/:id", validate({ params: roomIdParams }), async (request, response) => {
  const { id } = validated<{ id: string }>(request, "params");
  const deleted = await deleteRoom(id);
  audit(request, "catalog.room.delete", id);
  response.json({ data: deleted });
});

catalogRouter.post(
  "/rooms/:id/rate-plans",
  validate({ params: roomIdParams, body: ratePlanCreateBody }),
  async (request, response) => {
    const { id } = validated<{ id: string }>(request, "params");
    const body = validated<RatePlanCreateBody>(request, "body");
    const payload: Single<RatePlan> = { data: await createRatePlan(id, body) };
    audit(request, "catalog.ratePlan.create", `${id}/${body.code}`);
    response.status(201).json(payload);
  },
);

catalogRouter.patch(
  "/rate-plans/:id",
  validate({ params: ratePlanIdParams, body: ratePlanUpdateBody }),
  async (request, response) => {
    const { id } = validated<{ id: string }>(request, "params");
    const body = validated<RatePlanUpdateBody>(request, "body");
    const payload: Single<RatePlan> = { data: await updateRatePlan(id, body) };
    audit(request, "catalog.ratePlan.update", id);
    response.json(payload);
  },
);

catalogRouter.delete(
  "/rate-plans/:id",
  validate({ params: ratePlanIdParams }),
  async (request, response) => {
    const { id } = validated<{ id: string }>(request, "params");
    const deleted = await deleteRatePlan(id);
    audit(request, "catalog.ratePlan.delete", id);
    response.json({ data: deleted });
  },
);
