import request from "supertest";
import { beforeAll, describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { ensureSeeded, hasDatabase } from "./helpers/db.js";

const app = createApp();

function isoDate(daysFromNow: number): string {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + daysFromNow);
  return date.toISOString().slice(0, 10);
}

describe.skipIf(!hasDatabase)("catalog", () => {
  beforeAll(async () => {
    await ensureSeeded();
  });

  it("lists the seeded catalog", async () => {
    const response = await request(app).get("/api/hotels").expect(200);
    expect(response.body.meta.total).toBe(12);
    expect(response.body.data[0]).toMatchObject({
      slug: expect.any(String),
      district: { ar: expect.any(String), en: expect.any(String) },
      amenities: expect.any(Array),
    });
  });

  it("filters by city and stars", async () => {
    const makkah = await request(app).get("/api/hotels?city=makkah").expect(200);
    expect(makkah.body.data.length).toBeGreaterThan(0);
    expect(makkah.body.data.every((hotel: { city: string }) => hotel.city === "makkah")).toBe(true);

    const fiveStars = await request(app).get("/api/hotels?minStars=5").expect(200);
    expect(fiveStars.body.data.every((hotel: { stars: number }) => hotel.stars >= 5)).toBe(true);
  });

  it("returns a hotel with rooms and rate plans", async () => {
    const response = await request(app).get("/api/hotels/raffles-makkah-palace").expect(200);
    expect(response.body.data.rooms).toHaveLength(3);
    expect(response.body.data.rooms[0].ratePlans.map((plan: { code: string }) => plan.code)).toEqual(
      expect.arrayContaining(["saver", "flex", "breakfast"]),
    );
  });

  it("prices availability on the server", async () => {
    const response = await request(app)
      .get(
        `/api/hotels/raffles-makkah-palace/availability?checkIn=${isoDate(60)}&checkOut=${isoDate(63)}&guests=2`,
      )
      .expect(200);

    expect(response.body.data.stay.nights).toBe(3);
    const room = response.body.data.rooms[0];
    expect(room.available).toBe(true);
    const flex = room.ratePlans.find((plan: { code: string }) => plan.code === "flex");
    expect(flex.totalSar).toBeCloseTo(flex.subtotalSar * 1.15, 2);
  });

  it("rejects a past stay and an impossible date", async () => {
    await request(app)
      .get(`/api/hotels/raffles-makkah-palace/availability?checkIn=2020-01-01&checkOut=2020-01-03`)
      .expect(400);
    await request(app)
      .get(`/api/hotels/raffles-makkah-palace/availability?checkIn=2026-02-31&checkOut=2026-03-02`)
      .expect(400);
  });

  it("404s an unknown hotel", async () => {
    await request(app).get("/api/hotels/not-a-hotel").expect(404);
  });
});
