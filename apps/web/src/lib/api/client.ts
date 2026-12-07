import { authHeader } from "@/lib/supabase/auth";

/**
 * Client for the Stayro API (apps/api). The guest site does not read or write
 * bookings through Supabase; it calls Express, which holds the privileged
 * database connection and enforces pricing and availability.
 */
const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000").replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly body: unknown,
  ) {
    super(
      typeof body === "object" && body && "message" in body
        ? String((body as { message: unknown }).message)
        : `API error ${status}`,
    );
    this.name = "ApiError";
  }
}

export async function apiFetch<T>(
  path: string,
  init: RequestInit & { authenticated?: boolean } = {},
): Promise<T> {
  const { authenticated = false, headers, ...rest } = init;
  const response = await fetch(`${API_URL}${path.startsWith("/") ? path : `/${path}`}`, {
    ...rest,
    headers: {
      "Content-Type": "application/json",
      ...(authenticated ? await authHeader() : {}),
      ...headers,
    },
  });

  const text = await response.text();
  const payload: unknown = text ? JSON.parse(text) : null;

  if (!response.ok) throw new ApiError(response.status, payload);
  return payload as T;
}
