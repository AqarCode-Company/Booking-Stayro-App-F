import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { HotelDetail, RatePlan, Room, Single } from "@stayro/shared";
import { createApp } from "../src/app.js";
import { signGuestToken } from "./helpers/auth.js";
import { cleanupGuests, ensureAuthUser, ensureSeeded, hasDatabase, setGuestRole } from "./helpers/db.js";

const app = createApp();
const guestIds: string[] = [];

describe.skipIf(!hasDatabase)("catalog writes", () => {
  let guestToken = "";
  let staffToken = "";
  let staffGuestId = "";
  const slug = `test-hotel-${Date.now().toString(36)}`;

  beforeAll(async () => {
    await ensureSeeded();

    const guest = await signGuestToken();
    guestToken = guest.token;
    guestIds.push(guest.guestId);
    await ensureAuthUser(guest.guestId, guest.email);

    const staff = await signGuestToken({ fullName: "Catalog Staff" });
    staffToken = staff.token;
    staffGuestId = staff.guestId;
    guestIds.push(staff.guestId);
    await ensureAuthUser(staff.guestId, staff.email, "Catalog Staff");
    await setGuestRole(staff.guestId, "staff");
  });

  afterAll(async () => {
    if (staffGuestId) await setGuestRole(staffGuestId, "guest");
    await cleanupGuests(guestIds);
  });

  const hotel = {
    slug,
    name: "Catalog Test Hotel",
    city: "Riyadh",
    district: { ar: "العليا", en: "Olaya" },
    stars: 4,
    priceFromSar: 480,
    description: { ar: "فندق للاختبار", en: "A hotel for tests" },
    amenities: ["wifi", "parking"],
    images: ["https://example.com/hotel.jpg"],
  };

  it("keeps guests out of the write endpoints", async () => {
    const response = await request(app)
      .post("/api/admin/catalog/hotels")
      .set("Authorization", `Bearer ${guestToken}`)
      .send(hotel)
      .expect(403);
    expect(response.body.message).toMatch(/staff/i);
  });

  it("rejects an incomplete body", async () => {
    await request(app)
      .post("/api/admin/catalog/hotels")
      .set("Authorization", `Bearer ${staffToken}`)
      .send({ slug: "x" })
      .expect(400);
  });

  it("creates a hotel", async () => {
    const response = await request(app)
      .post("/api/admin/catalog/hotels")
      .set("Authorization", `Bearer ${staffToken}`)
      .send(hotel)
      .expect(201);
    const detail = (response.body as Single<HotelDetail>).data;
    expect(detail.slug).toBe(slug);
    expect(detail.rooms).toEqual([]);
  });

  it("refuses a duplicate slug", async () => {
    const response = await request(app)
      .post("/api/admin/catalog/hotels")
      .set("Authorization", `Bearer ${staffToken}`)
      .send(hotel)
      .expect(409);
    expect(response.body.message).toMatch(/already used/i);
  });

  it("patches the hotel and shows the change on the public endpoint", async () => {
    const response = await request(app)
      .patch(`/api/admin/catalog/hotels/${slug}`)
      .set("Authorization", `Bearer ${staffToken}`)
      .send({ priceFromSar: 525 })
      .expect(200);
    expect((response.body as Single<HotelDetail>).data.priceFromSar).toBe(525);

    const publicView = await request(app).get(`/api/hotels/${slug}`).expect(200);
    expect((publicView.body as Single<HotelDetail>).data.priceFromSar).toBe(525);
  });

  it("rejects an empty patch", async () => {
    await request(app)
      .patch(`/api/admin/catalog/hotels/${slug}`)
      .set("Authorization", `Bearer ${staffToken}`)
      .send({})
      .expect(400);
  });

  it("adds a room and a rate plan, edits the price, then removes them", async () => {
    const roomResponse = await request(app)
      .post(`/api/admin/catalog/hotels/${slug}/rooms`)
      .set("Authorization", `Bearer ${staffToken}`)
      .send({
        slug: "deluxe-king",
        name: { ar: "ديلوكس كينج", en: "Deluxe King" },
        capacity: 2,
        bedType: "King",
        sizeSqm: 32,
        amenities: ["balcony"],
      })
      .expect(201);
    const room = (roomResponse.body as Single<Room>).data;
    expect(room.slug).toBe("deluxe-king");

    const planResponse = await request(app)
      .post(`/api/admin/catalog/rooms/${room.id}/rate-plans`)
      .set("Authorization", `Bearer ${staffToken}`)
      .send({
        code: "flex",
        name: { ar: "مرن", en: "Flexible" },
        pricePerNightSar: 540,
        minNights: 1,
        refundable: true,
      })
      .expect(201);
    const plan = (planResponse.body as Single<RatePlan>).data;
    expect(plan.pricePerNightSar).toBe(540);

    const patched = await request(app)
      .patch(`/api/admin/catalog/rate-plans/${plan.id}`)
      .set("Authorization", `Bearer ${staffToken}`)
      .send({ pricePerNightSar: 495, breakfastIncluded: true })
      .expect(200);
    expect((patched.body as Single<RatePlan>).data.pricePerNightSar).toBe(495);

    await request(app)
      .delete(`/api/admin/catalog/rate-plans/${plan.id}`)
      .set("Authorization", `Bearer ${staffToken}`)
      .expect(200);
    await request(app)
      .delete(`/api/admin/catalog/rate-plans/${plan.id}`)
      .set("Authorization", `Bearer ${staffToken}`)
      .expect(404);

    await request(app)
      .delete(`/api/admin/catalog/rooms/${room.id}`)
      .set("Authorization", `Bearer ${staffToken}`)
      .expect(200);
  });

  it("deletes the hotel", async () => {
    await request(app)
      .delete(`/api/admin/catalog/hotels/${slug}`)
      .set("Authorization", `Bearer ${staffToken}`)
      .expect(200);
    await request(app).get(`/api/hotels/${slug}`).expect(404);
  });

  it("rejects a non-uuid room id", async () => {
    await request(app)
      .patch("/api/admin/catalog/rooms/not-a-uuid")
      .set("Authorization", `Bearer ${staffToken}`)
      .send({ capacity: 3 })
      .expect(400);
  });
});
