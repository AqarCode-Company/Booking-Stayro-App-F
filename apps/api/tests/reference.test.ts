import { describe, expect, it } from "vitest";
import { generateBookingReference } from "../src/lib/reference.js";

describe("generateBookingReference", () => {
  it("matches the STY-XXXXXX shape", () => {
    expect(generateBookingReference()).toMatch(/^STY-[A-HJ-NP-Z2-9]{6}$/);
  });

  it("avoids ambiguous characters", () => {
    for (let index = 0; index < 200; index += 1) {
      expect(generateBookingReference()).not.toMatch(/[OI01]/);
    }
  });

  it("does not repeat itself", () => {
    const references = new Set(Array.from({ length: 500 }, () => generateBookingReference()));
    expect(references.size).toBe(500);
  });
});
