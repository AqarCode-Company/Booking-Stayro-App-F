import { describe, expect, it } from "vitest";
import { parseCalendarDate, resolveStayWindow, todayUtc } from "../src/lib/dates.js";
import { HttpError } from "../src/lib/http-error.js";

const NOW = new Date("2026-12-07T10:00:00Z");

describe("resolveStayWindow", () => {
  it("counts nights for a normal stay", () => {
    expect(resolveStayWindow("2026-12-20", "2026-12-23", NOW)).toEqual({
      checkIn: "2026-12-20",
      checkOut: "2026-12-23",
      nights: 3,
    });
  });

  it("accepts a check-in today", () => {
    expect(resolveStayWindow("2026-12-07", "2026-12-08", NOW).nights).toBe(1);
  });

  it("rejects a past check-in", () => {
    expect(() => resolveStayWindow("2026-12-06", "2026-12-08", NOW)).toThrowError(
      /checkIn cannot be in the past/,
    );
  });

  it("rejects an impossible calendar date", () => {
    expect(() => resolveStayWindow("2026-02-31", "2026-03-02", NOW)).toThrowError(
      /not a real calendar date/,
    );
  });

  it("rejects a checkout on or before check-in", () => {
    expect(() => resolveStayWindow("2026-12-20", "2026-12-20", NOW)).toThrowError(
      /checkOut must be after checkIn/,
    );
    expect(() => resolveStayWindow("2026-12-20", "2026-12-19", NOW)).toThrowError(HttpError);
  });

  it("rejects a stay longer than the maximum", () => {
    expect(() => resolveStayWindow("2026-12-10", "2027-02-10", NOW)).toThrowError(/longer than 30/);
  });

  it("rejects a malformed date", () => {
    expect(() => parseCalendarDate("20/12/2026", "checkIn")).toThrowError(/YYYY-MM-DD/);
  });
});

describe("todayUtc", () => {
  it("truncates to midnight UTC", () => {
    expect(todayUtc(NOW).toISOString()).toBe("2026-12-07T00:00:00.000Z");
  });
});
