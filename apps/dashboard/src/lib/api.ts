import { supabase } from "@/integrations/supabase/client";
import type {
  AdminBooking,
  AdminGuest,
  AdminHotelSummary,
  AdminOverview,
  HotelDetail,
  LocalizedText,
  Paginated,
  RatePlan,
  Room,
  Single,
} from "./types";

const BASE_URL = (import.meta.env.VITE_API_URL ?? "http://localhost:4000").replace(/\/+$/, "");

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function accessToken(): Promise<string | null> {
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = await accessToken();
  const response = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init.headers ?? {}),
    },
  });

  const body: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      body && typeof body === "object" && "message" in body && typeof body.message === "string"
        ? body.message
        : `Request failed with status ${response.status}`;
    // A rejected token means the session is gone or the account was demoted.
    if (response.status === 401) await supabase.auth.signOut();
    throw new ApiError(response.status, message);
  }

  return body as T;
}

function query(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") search.set(key, String(value));
  }
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

export interface BookingsQuery {
  status?: string;
  hotelSlug?: string;
  q?: string;
  limit?: number;
  offset?: number;
}

export interface HotelInput {
  slug: string;
  name: string;
  city: string;
  district: LocalizedText;
  stars: number;
  priceFromSar: number;
  description: LocalizedText;
  amenities?: string[];
  images?: string[];
  featured?: boolean;
  rating?: number;
  reviewsCount?: number;
}

export interface RoomInput {
  slug: string;
  name: LocalizedText;
  capacity: number;
  bedType: string;
  sizeSqm?: number | null;
  amenities?: string[];
  images?: string[];
}

export interface RatePlanInput {
  code: string;
  name: LocalizedText;
  pricePerNightSar: number;
  minNights?: number;
  refundable?: boolean;
  breakfastIncluded?: boolean;
  cancellationPolicy?: string | null;
}

type HotelPatch = Partial<HotelInput>;
type RoomPatch = Partial<RoomInput>;
type RatePlanPatch = Partial<RatePlanInput>;

export const api = {
  overview: () => request<Single<AdminOverview>>("/api/admin/overview"),

  bookings: (params: BookingsQuery = {}) =>
    request<Paginated<AdminBooking>>(`/api/admin/bookings${query({ ...params })}`),

  booking: (reference: string) =>
    request<Single<AdminBooking>>(`/api/admin/bookings/${encodeURIComponent(reference)}`),

  cancelBooking: (reference: string) =>
    request<Single<AdminBooking>>(
      `/api/admin/bookings/${encodeURIComponent(reference)}/cancel`,
      { method: "POST" },
    ),

  guests: (params: { q?: string; limit?: number; offset?: number } = {}) =>
    request<Paginated<AdminGuest>>(`/api/admin/guests${query({ ...params })}`),

  hotels: (params: { q?: string; limit?: number; offset?: number } = {}) =>
    request<Paginated<AdminHotelSummary>>(`/api/admin/hotels${query({ ...params })}`),

  /** The public detail shape, which is what carries the rooms and their rate plans. */
  hotel: (slug: string) => request<Single<HotelDetail>>(`/api/hotels/${encodeURIComponent(slug)}`),

  createHotel: (body: HotelInput) =>
    request<Single<HotelDetail>>("/api/admin/catalog/hotels", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  updateHotel: (slug: string, body: HotelPatch) =>
    request<Single<HotelDetail>>(`/api/admin/catalog/hotels/${encodeURIComponent(slug)}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),

  deleteHotel: (slug: string) =>
    request<Single<{ slug: string }>>(`/api/admin/catalog/hotels/${encodeURIComponent(slug)}`, {
      method: "DELETE",
    }),

  createRoom: (hotelSlug: string, body: RoomInput) =>
    request<Single<Room>>(`/api/admin/catalog/hotels/${encodeURIComponent(hotelSlug)}/rooms`, {
      method: "POST",
      body: JSON.stringify(body),
    }),

  updateRoom: (id: string, body: RoomPatch) =>
    request<Single<Room>>(`/api/admin/catalog/rooms/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),

  deleteRoom: (id: string) =>
    request<Single<{ id: string }>>(`/api/admin/catalog/rooms/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }),

  createRatePlan: (roomId: string, body: RatePlanInput) =>
    request<Single<RatePlan>>(`/api/admin/catalog/rooms/${encodeURIComponent(roomId)}/rate-plans`, {
      method: "POST",
      body: JSON.stringify(body),
    }),

  updateRatePlan: (id: string, body: RatePlanPatch) =>
    request<Single<RatePlan>>(`/api/admin/catalog/rate-plans/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),

  deleteRatePlan: (id: string) =>
    request<Single<{ id: string }>>(`/api/admin/catalog/rate-plans/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }),
};
