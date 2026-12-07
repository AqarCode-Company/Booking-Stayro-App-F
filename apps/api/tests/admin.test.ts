import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type {
  AdminBooking,
  AdminGuest,
  AdminHotelSummary,
  AdminOverview,
  Booking,
  HotelDetail,
  Paginated,
  Single,
} from "@stayro/shared";
import { createApp } from "../src/app.js";
import { signGuestToken } from "./helpers/auth.js";
import { cleanupGuests, ensureAuthUser, ensureSeeded, hasDatabase, setGuestRole } from "./helpers/db.js";

const app = createApp();
const guestIds: string[] = [];

function isoDate(daysFromNow: number): string {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + daysFromNow);
  return date.toISOString().slice(0, 10);
}

describe.skipIf(!hasDatabase)("staff area", () => {
  let guestToken = "";
  let staffToken = "";
  let staffGuestId = "";
  let hotelSlug = "";
  let roomSlug = "";
  let reference = "";

  beforeAll(async () => {
    await ensureSeeded();

    const guest = await signGuestToken();
    guestToken = guest.token;
    guestIds.push(guest.guestId);
    await ensureAuthUser(guest.guestId, guest.email);

    const staff = await signGuestToken({ fullName: "Staff Member" });
    staffToken = staff.token;
    staffGuestId = staff.guestId;
    guestIds.push(staff.guestId);
    await ensureAuthUser(staff.guestId, staff.email, "Staff Member");
    await setGuestRole(staff.guestId, "staff");

    const catalog = await request(app).get("/api/hotels?limit=1").expect(200);
    hotelSlug = (catalog.body as Paginated<{ slug: string }>).data[0]!.slug;
    const detail = await request(app).get(`/api/hotels/${hotelSlug}`).expect(200);
    roomSlug = (detail.body as { data: HotelDetail }).data.rooms[0]!.slug;

    const created = await request(app)
      .post("/api/bookings")
      .set("Authorization", `Bearer ${guestToken}`)
      .send({
        hotelSlug,
        roomSlug,
        ratePlanCode: "flex",
        checkIn: isoDate(120),
        checkOut: isoDate(122),
        guests: 2,
      })
      .expect(201);
    reference = (created.body as Single<Booking>).data.reference;
  });

  afterAll(async () => {
    await cleanupGuests(guestIds);
  });

  it("refuses an anonymous caller with 401", async () => {
    await request(app).get("/api/admin/overview").expect(401);
  });

  it("refuses a signed-in guest with 403", async () => {
    const response = await request(app)
      .get("/api/admin/overview")
      .set("Authorization", `Bearer ${guestToken}`)
      .expect(403);
    expect(response.body.message).toMatch(/staff/i);
  });

  it("gives staff the overview numbers", async () => {
    const response = await request(app)
      .get("/api/admin/overview")
      .set("Authorization", `Bearer ${staffToken}`)
      .expect(200);

    const overview = (response.body as Single<AdminOverview>).data;
    expect(overview.hotels).toBeGreaterThan(0);
    expect(overview.rooms).toBeGreaterThan(0);
    expect(overview.bookings.confirmed).toBeGreaterThan(0);
    expect(overview.revenue.confirmedTotalSar).toBeGreaterThan(0);
  });

  it("lists every booking with the guest attached", async () => {
    const response = await request(app)
      .get(`/api/admin/bookings?q=${reference}`)
      .set("Authorization", `Bearer ${staffToken}`)
      .expect(200);

    const page = response.body as Paginated<AdminBooking>;
    const booking = page.data.find((row) => row.reference === reference);
    expect(booking).toBeDefined();
    expect(booking?.guest.email).toMatch(/@stayro\.test$/);
    expect(page.meta.total).toBe(1);
  });

  it("reads one booking by reference and cancels it", async () => {
    const read = await request(app)
      .get(`/api/admin/bookings/${reference}`)
      .set("Authorization", `Bearer ${staffToken}`)
      .expect(200);
    expect((read.body as Single<AdminBooking>).data.status).toBe("confirmed");

    const cancelled = await request(app)
      .post(`/api/admin/bookings/${reference}/cancel`)
      .set("Authorization", `Bearer ${staffToken}`)
      .expect(200);
    expect((cancelled.body as Single<AdminBooking>).data.status).toBe("cancelled");

    await request(app)
      .post(`/api/admin/bookings/${reference}/cancel`)
      .set("Authorization", `Bearer ${staffToken}`)
      .expect(409);
  });

  it("lists guests and hotels for the dashboard tables", async () => {
    const guests = await request(app)
      .get("/api/admin/guests?limit=5")
      .set("Authorization", `Bearer ${staffToken}`)
      .expect(200);
    const guestPage = guests.body as Paginated<AdminGuest>;
    expect(guestPage.data.some((row) => row.role === "staff")).toBe(true);

    const hotels = await request(app)
      .get("/api/admin/hotels?limit=5")
      .set("Authorization", `Bearer ${staffToken}`)
      .expect(200);
    const hotelPage = hotels.body as Paginated<AdminHotelSummary>;
    expect(hotelPage.data[0]?.roomsCount).toBeGreaterThan(0);
  });

  it("drops staff access the moment the role is revoked, on the same token", async () => {
    await request(app)
      .get("/api/admin/overview")
      .set("Authorization", `Bearer ${staffToken}`)
      .expect(200);

    try {
      await setGuestRole(staffGuestId, "guest");

      const revoked = await request(app)
        .get("/api/admin/overview")
        .set("Authorization", `Bearer ${staffToken}`)
        .expect(403);
      expect(revoked.body.message).toMatch(/staff/i);
    } finally {
      await setGuestRole(staffGuestId, "staff");
    }

    await request(app)
      .get("/api/admin/overview")
      .set("Authorization", `Bearer ${staffToken}`)
      .expect(200);
  });
});
