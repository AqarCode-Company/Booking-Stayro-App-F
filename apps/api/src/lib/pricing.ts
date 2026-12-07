import { VAT_RATE } from "@stayro/shared";

export interface StayPrice {
  nights: number;
  pricePerNightSar: number;
  subtotalSar: number;
  vatSar: number;
  totalSar: number;
}

const toHalalas = (sar: number): number => Math.round(sar * 100);
const toSar = (halalas: number): number => Number((halalas / 100).toFixed(2));

/**
 * Prices a stay on the server. Money is handled in halalas (integer cents) so
 * floating point never reaches the database, and VAT is rounded once, on the
 * whole subtotal.
 */
export function priceStay(pricePerNightSar: number, nights: number): StayPrice {
  if (!Number.isFinite(pricePerNightSar) || pricePerNightSar <= 0) {
    throw new Error(`Invalid nightly price: ${pricePerNightSar}`);
  }
  if (!Number.isInteger(nights) || nights <= 0) {
    throw new Error(`Invalid night count: ${nights}`);
  }

  const nightly = toHalalas(pricePerNightSar);
  const subtotal = nightly * nights;
  const vat = Math.round(subtotal * VAT_RATE);

  return {
    nights,
    pricePerNightSar: toSar(nightly),
    subtotalSar: toSar(subtotal),
    vatSar: toSar(vat),
    totalSar: toSar(subtotal + vat),
  };
}
