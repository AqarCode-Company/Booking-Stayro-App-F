/**
 * Stayro API contracts.
 *
 * These types are the single source of truth for the shape of the JSON the API
 * returns, so the guest site (apps/web) and any future dashboard can type
 * against the same definitions instead of re-declaring them.
 */

/** Saudi Arabia VAT, applied to the accommodation subtotal. */
export const VAT_RATE = 0.15;

/** Every price in the API is in Saudi riyals, stored to two decimals. */
export const CURRENCY = "SAR";

/** Prefix of the human-readable booking reference, e.g. STY-7QK4M2. */
export const BOOKING_REFERENCE_PREFIX = "STY";

export const BOOKING_REFERENCE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** Upper bound on a single stay, so a typo cannot book a decade. */
export const MAX_STAY_NIGHTS = 30;

export const AMENITY_KEYS = [
  "wifi",
  "pool",
  "spa",
  "gym",
  "restaurant",
  "parking",
  "breakfast",
  "shuttle",
  "kids",
] as const;

export type AmenityKey = (typeof AMENITY_KEYS)[number];

export type BookingStatus = "confirmed" | "cancelled";

export interface LocalizedText {
  ar: string;
  en: string;
}

export interface HotelSummary {
  id: string;
  slug: string;
  name: string;
  city: string;
  district: LocalizedText;
  stars: number;
  rating: number;
  reviewsCount: number;
  priceFromSar: number;
  amenities: AmenityKey[];
  images: string[];
  description: LocalizedText;
  featured: boolean;
}

export interface RatePlan {
  id: string;
  code: string;
  name: LocalizedText;
  pricePerNightSar: number;
  minNights: number;
  refundable: boolean;
  breakfastIncluded: boolean;
  cancellationPolicy: string | null;
}

export interface Room {
  id: string;
  slug: string;
  name: LocalizedText;
  capacity: number;
  bedType: string;
  sizeSqm: number | null;
  amenities: AmenityKey[];
  images: string[];
  ratePlans: RatePlan[];
}

export interface HotelDetail extends HotelSummary {
  rooms: Room[];
}

export interface StayWindow {
  checkIn: string;
  checkOut: string;
  nights: number;
}

/** A rate plan priced by the server for one specific stay window. */
export interface PricedRatePlan extends RatePlan {
  subtotalSar: number;
  vatSar: number;
  totalSar: number;
}

export interface AvailableRoom {
  room: Omit<Room, "ratePlans">;
  available: boolean;
  ratePlans: PricedRatePlan[];
}

export interface AvailabilityResponse {
  hotel: { id: string; slug: string; name: string };
  stay: StayWindow;
  guests: number;
  rooms: AvailableRoom[];
}

/**
 * App-level role, stored on public.guests. It is not the Supabase token claim
 * `role: "authenticated"`, which only says the caller signed in through Auth.
 */
export type GuestRole = "guest" | "staff";

export interface Guest {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  role: GuestRole;
  createdAt: string;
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
  currency: typeof CURRENCY;
  pricePerNightSar: number;
  subtotalSar: number;
  vatSar: number;
  totalSar: number;
  specialRequests: string | null;
  createdAt: string;
  cancelledAt: string | null;
}

/**
 * Supabase Auth session. The API relays these tokens to the client and verifies
 * the access token on every authenticated request; it never stores them.
 */
export interface AuthSession {
  accessToken: string;
  refreshToken: string;
  /** Lifetime of the access token in seconds. */
  expiresIn: number;
  tokenType: string;
  guest: Guest;
}

export interface SignUpResult {
  guest: Guest;
  /** Null when the project requires email confirmation before a session exists. */
  session: AuthSession | null;
  message: string;
}

export interface HealthStatus {
  status: "ok" | "degraded";
  uptime: number;
  timestamp: string;
  version: string;
  database?: "up" | "down";
}

/** Error body every non-2xx response carries. */
export interface ApiErrorBody {
  statusCode: number;
  error: string;
  message: string;
  details?: unknown;
}

/** Success body for collection endpoints. */
export interface Paginated<T> {
  data: T[];
  meta: { count: number; total: number; limit: number; offset: number };
}

export interface Single<T> {
  data: T;
}

/** A guest as the staff area sees it: profile plus how many bookings they hold. */
export interface AdminGuest extends Guest {
  bookingsCount: number;
}

/** A booking with the guest attached, for the staff bookings table. */
export interface AdminBooking extends Booking {
  guest: { id: string; email: string; fullName: string; phone: string | null };
}

/** Catalog row as the staff area lists it, with its child counts. */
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

/** Numbers a dashboard shows on its landing screen. */
export interface AdminOverview {
  hotels: number;
  rooms: number;
  ratePlans: number;
  guests: number;
  bookings: { total: number; confirmed: number; cancelled: number; upcoming: number };
  revenue: { confirmedTotalSar: number; next30DaysSar: number };
  generatedAt: string;
}
