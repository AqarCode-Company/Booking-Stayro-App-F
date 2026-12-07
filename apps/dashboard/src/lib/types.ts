/**
 * Mirrors the DTOs in packages/shared that /api/admin returns. Kept local so the
 * dashboard does not need packages/shared built before it typechecks.
 */
export type BookingStatus = "confirmed" | "cancelled" | "completed";
export type GuestRole = "guest" | "staff";

export interface LocalizedText {
  ar: string;
  en: string;
}

export interface StayWindow {
  checkIn: string;
  checkOut: string;
  nights: number;
}

export interface Booking {
  id: string;
  reference: string;
  status: BookingStatus;
  hotel: { id: string; slug: string; name: string; city: string };
  room: { id: string; slug: string; name: LocalizedText };
  ratePlan: { code: string; name: LocalizedText };
  stay: StayWindow;
  guests: number;
  currency: string;
  pricePerNightSar: number;
  subtotalSar: number;
  vatSar: number;
  totalSar: number;
  specialRequests: string | null;
  createdAt: string;
  cancelledAt: string | null;
}

export interface AdminBooking extends Booking {
  guest: { id: string; email: string; fullName: string; phone: string | null };
}

export interface AdminGuest {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  role: GuestRole;
  createdAt: string;
  bookingsCount: number;
}

export interface AdminHotelSummary {
  id: string;
  slug: string;
  name: string;
  city: string;
  stars: number;
  featured: boolean;
  roomsCount: number;
  ratePlansCount: number;
  bookingsCount: number;
}

export interface AdminOverview {
  hotels: number;
  rooms: number;
  ratePlans: number;
  guests: number;
  bookings: { total: number; confirmed: number; cancelled: number; upcoming: number };
  revenue: { confirmedTotalSar: number; next30DaysSar: number };
  generatedAt: string;
}

export interface Paginated<T> {
  data: T[];
  meta: { count: number; total: number; limit: number; offset: number };
}

export interface Single<T> {
  data: T;
}
