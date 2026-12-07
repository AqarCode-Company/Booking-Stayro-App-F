import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { hasDatabase } from "./helpers/db.js";

const app = createApp();

describe("health", () => {
  it("reports liveness on GET / and /api/health", async () => {
    for (const path of ["/", "/api/health"]) {
      const response = await request(app).get(path).expect(200);
      expect(response.body.status).toBe("ok");
      expect(typeof response.body.uptime).toBe("number");
    }
  });

  it("returns the shared error envelope for an unknown route", async () => {
    const response = await request(app).get("/api/nope").expect(404);
    expect(response.body).toMatchObject({
      statusCode: 404,
      error: "Not Found",
      message: "Cannot GET /api/nope",
    });
  });

  it("validates query parameters", async () => {
    const response = await request(app).get("/api/hotels?limit=abc").expect(400);
    expect(response.body.statusCode).toBe(400);
    expect(response.body.details.issues[0].path).toBe("limit");
  });

  it("requires a token on booking routes", async () => {
    const response = await request(app).get("/api/bookings").expect(401);
    expect(response.body.message).toBe("Sign in to continue.");
  });

  it("rejects a token that is not a valid Supabase JWT", async () => {
    const response = await request(app)
      .get("/api/bookings")
      .set("Authorization", "Bearer not-a-real-token")
      .expect(401);
    expect(response.body.error).toBe("Unauthorized");
  });
});

describe.skipIf(!hasDatabase)("readiness", () => {
  it("reports the database as up on GET /api/health/ready", async () => {
    const response = await request(app).get("/api/health/ready").expect(200);
    expect(response.body.database).toBe("up");
  });
});
