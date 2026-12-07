import { describe, expect, it } from "vitest";
import { VAT_RATE } from "@stayro/shared";
import { priceStay } from "../src/lib/pricing.js";

describe("priceStay", () => {
  it("adds 15% VAT to the subtotal", () => {
    const price = priceStay(1000, 3);
    expect(price.subtotalSar).toBe(3000);
    expect(price.vatSar).toBe(3000 * VAT_RATE);
    expect(price.totalSar).toBe(3450);
  });

  it("rounds VAT once, on the whole subtotal", () => {
    const price = priceStay(328.5, 3);
    expect(price.subtotalSar).toBe(985.5);
    expect(price.vatSar).toBe(147.83);
    expect(price.totalSar).toBe(1133.33);
  });

  it("keeps money exact for awkward nightly rates", () => {
    const price = priceStay(0.1, 3);
    expect(price.subtotalSar).toBe(0.3);
    expect(price.totalSar).toBe(0.35);
  });

  it("refuses a non-positive price or night count", () => {
    expect(() => priceStay(0, 2)).toThrowError(/Invalid nightly price/);
    expect(() => priceStay(500, 0)).toThrowError(/Invalid night count/);
    expect(() => priceStay(500, 1.5)).toThrowError(/Invalid night count/);
  });
});
