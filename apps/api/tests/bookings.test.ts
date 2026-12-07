import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { AvailabilityResponse, Booking, HotelDetail, Paginated } from "@stayro/shared";
import { createApp } from "../src/app.js";
import { signGuestToken } from "./helpers/auth.js";
import { cleanupGuests, ensureAuthUser, ensureSeeded, hasDatabase } from "./helpers/db.js";

const app = createApp();
const guestIds: string[] = [];

function isoDate(daysFromNow: number): string {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + daysFromNow);
  return date.toISOString().slice(0, 10);
}

const CHECK_IN = isoDate(90);
const CHECK_OUT = isoDate(93);

describe.skipIf(!hasDatabase)("bookings", () => {
  let token = "";
  let guestId = "";
  let hotelSlug = "";
  let roomSlug = "";
  let reference = "";

  beforeAll(async () => {
    await ensureSeeded();
    const session = await signGuestToken();
    token = session.token;
    guestId = session.guestId;
    guestIds.push(guestId);
    await ensureAuthUser(guestId, session.email);

    const catalog = await request(app).get("/api/hotels?limit=1").expect(200);
    hotelSlug = (catalog.body as Paginated<{ slug: string }>).data[0]!.slug;
    const detail = await request(app).get(`/api/hotels/${hotelSlug}`).expect(200);
    roomSlug = (detail.body as { data: HotelDetail }).data.rooms[0]!.slug;
  });

  afterAll(async () => {
    await cleanupGuests(guestIds);
  });

  it("creates a booking, priced and referenced by the server", async () => {
    const response = await request(app)
      .post("/api/bookings")
      .set("Authorization", `Bearer ${token}`)
      .send({
        hotelSlug,
        roomSlug,
        ratePlanCode: "flex",
        checkIn: CHECK_IN,
        checkOut: CHECK_OUT,
        guests: 2,
        specialRequests: "High floor please",
      })
      .expect(201);

    const booking = (response.body as { data: Booking }).data;
    reference = booking.reference;

    expect(booking.reference).toMatch(/^STY-[A-HJ-NP-Z2-9]{6}$/);
    expect(booking.status).toBe("confirmed");
    expect(booking.stay).toEqual({ checkIn: CHECK_IN, checkOut: CHECK_OUT, nights: 3 });
    expect(booking.subtotalSar).toBeCloseTo(booking.pricePerNightSar * 3, 2);
    expect(booking.vatSar).toBeCloseTo(booking.subtotalSar * 0.15, 2);
    expect(booking.totalSar).toBeCloseTo(booking.subtotalSar + booking.vatSar, 2);
  });

  it("refuses the same room and dates with 409", async () => {
    const response = await request(app)
      .post("/api/bookings")
      .set("Authorization", `Bearer ${token}`)
      .send({ hotelSlug, roomSlug, ratePlanCode: "flex", checkIn: CHECK_IN, checkOut: CHECK_OUT })
      .expect(409);

    expect(response.body.message).toMatch(/already booked/i);
  });

  it("shows the room as unavailable for overlapping dates", async () => {
    const response = await request(app)
      .get(`/api/hotels/${hotelSlug}/availability?checkIn=${isoDate(91)}&checkOut=${isoDate(94)}`)
      .expect(200);

    const availability = (response.body as { data: AvailabilityResponse }).data;
    const room = availability.rooms.find((candidate) => candidate.room.slug === roomSlug);
    expect(room?.available).toBe(false);
  });

  it("lists the guest's own bookings", async () => {
    const response = await request(app)
      .get("/api/bookings")
      .set("Authorization", `Bearer ${token}`)
      .expect(200);

    const bookings = (response.body as Paginated<Booking>).data;
    expect(bookings.map((booking) => booking.reference)).toContain(reference);
  });

  it("hides another guest's booking behind a 404", async () => {
    const other = await signGuestToken();
    guestIds.push(other.guestId);
    await ensureAuthUser(other.guestId, other.email);

    await request(app)
      .get(`/api/bookings/${reference}`)
      .set("Authorization", `Bearer ${other.token}`)
      .expect(404);
  });

  it("cancels the booking and frees the dates", async () => {
    const response = await request(app)
      .post(`/api/bookings/${reference}/cancel`)
      .set("Authorization", `Bearer ${token}`)
      .expect(200);

    const booking = (response.body as { data: Booking }).data;
    expect(booking.status).toBe("cancelled");
    expect(booking.cancelledAt).not.toBeNull();

    await request(app)
      .post("/api/bookings")
      .set("Authorization", `Bearer ${token}`)
      .send({ hotelSlug, roomSlug, ratePlanCode: "flex", checkIn: CHECK_IN, checkOut: CHECK_OUT })
      .expect(201);
  });

  it("refuses to cancel twice", async () => {
    await request(app)
      .post(`/api/bookings/${reference}/cancel`)
      .set("Authorization", `Bearer ${token}`)
      .expect(409);
  });

  it("rejects a past check-in and an impossible stay", async () => {
    await request(app)
      .post("/api/bookings")
      .set("Authorization", `Bearer ${token}`)
      .send({ hotelSlug, roomSlug, ratePlanCode: "flex", checkIn: "2020-01-01", checkOut: "2020-01-03" })
      .expect(400);

    await request(app)
      .post("/api/bookings")
      .set("Authorization", `Bearer ${token}`)
      .send({ hotelSlug, roomSlug, ratePlanCode: "flex", checkIn: CHECK_IN, checkOut: CHECK_IN })
      .expect(400);
  });

  it("rejects more guests than the room sleeps", async () => {
    await request(app)
      .post("/api/bookings")
      .set("Authorization", `Bearer ${token}`)
      .send({
        hotelSlug,
        roomSlug,
        ratePlanCode: "flex",
        checkIn: isoDate(120),
        checkOut: isoDate(121),
        guests: 10,
      })
      .expect(422);
  });
});
