import { Router } from "express";
import type { AvailabilityResponse, HotelDetail, HotelSummary, Paginated, Single } from "@stayro/shared";
import { validate, validated } from "../../middleware/validate.js";
import {
  availabilityQuery,
  hotelSlugParams,
  listHotelsQuery,
  type AvailabilityQuery,
  type ListHotelsQuery,
} from "./hotels.schemas.js";
import { getAvailability, getHotel, listHotels } from "./hotels.service.js";

export const hotelsRouter: Router = Router();

/** GET /api/hotels — the catalog, filterable by city, stars, featured and free text. */
hotelsRouter.get("/", validate({ query: listHotelsQuery }), async (request, response) => {
  const query = validated<ListHotelsQuery>(request, "query");

  const result: Paginated<HotelSummary> = await listHotels({
    city: query.city,
    featured: query.featured === undefined ? undefined : query.featured === "true",
    minStars: query.minStars,
    q: query.q,
    limit: query.limit,
    offset: query.offset,
  });

  response.json(result);
});

/** GET /api/hotels/:slug — hotel with its rooms and rate plans. */
hotelsRouter.get("/:slug", validate({ params: hotelSlugParams }), async (request, response) => {
  const { slug } = validated<{ slug: string }>(request, "params");
  const payload: Single<HotelDetail> = { data: await getHotel(slug) };
  response.json(payload);
});

/** GET /api/hotels/:slug/availability?checkIn=&checkOut=&guests= */
hotelsRouter.get(
  "/:slug/availability",
  validate({ params: hotelSlugParams, query: availabilityQuery }),
  async (request, response) => {
    const { slug } = validated<{ slug: string }>(request, "params");
    const query = validated<AvailabilityQuery>(request, "query");
    const payload: Single<AvailabilityResponse> = {
      data: await getAvailability(slug, query.checkIn, query.checkOut, query.guests),
    };
    response.json(payload);
  },
);
