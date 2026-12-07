import { supabase } from "@/integrations/supabase/client";
import type {
  AdminBooking,
  AdminGuest,
  AdminHotelSummary,
  AdminOverview,
  Paginated,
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
};
