import { beforeEach, describe, expect, it, vi } from "vitest";

const auth = vi.hoisted(() => ({
  getSession: vi.fn(),
  signOut: vi.fn(),
}));

vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth } }));

import { ApiError, api } from "./api";

interface Call {
  url: string;
  init: RequestInit;
}

function mockFetch(status: number, body: unknown): Call[] {
  const calls: Call[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit = {}) => {
      calls.push({ url, init });
      return {
        ok: status >= 200 && status < 300,
        status,
        json: async () => body,
      } as Response;
    }),
  );
  return calls;
}

const hotelInput = {
  slug: "riyadh-olaya",
  name: "Olaya Suites",
  city: "Riyadh",
  district: { ar: "العليا", en: "Olaya" },
  stars: 4,
  priceFromSar: 480,
  description: { ar: "وصف", en: "Description" },
};

describe("api client", () => {
  beforeEach(() => {
    auth.getSession.mockResolvedValue({ data: { session: { access_token: "token-1" } } });
    auth.signOut.mockResolvedValue({});
  });

  it("posts a new hotel with the session token", async () => {
    const calls = mockFetch(201, { data: { ...hotelInput, rooms: [] } });

    const created = await api.createHotel(hotelInput);

    expect(created.data.slug).toBe("riyadh-olaya");
    expect(calls).toHaveLength(1);
    expect(calls[0]!.url).toContain("/api/admin/catalog/hotels");
    expect(calls[0]!.init.method).toBe("POST");
    expect((calls[0]!.init.headers as Record<string, string>).Authorization).toBe("Bearer token-1");
    expect(JSON.parse(String(calls[0]!.init.body))).toEqual(hotelInput);
  });

  it("patches a room through its id", async () => {
    const calls = mockFetch(200, { data: { id: "room-1" } });

    await api.updateRoom("room-1", { capacity: 3 });

    expect(calls[0]!.url).toContain("/api/admin/catalog/rooms/room-1");
    expect(calls[0]!.init.method).toBe("PATCH");
    expect(JSON.parse(String(calls[0]!.init.body))).toEqual({ capacity: 3 });
  });

  it("turns a conflict into an ApiError carrying the server message", async () => {
    mockFetch(409, { message: "That slug or code is already used here." });

    await expect(api.createHotel(hotelInput)).rejects.toBeInstanceOf(ApiError);
    await expect(api.createHotel(hotelInput)).rejects.toMatchObject({
      status: 409,
      message: "That slug or code is already used here.",
    });
  });

  it("signs the session out when the API rejects the token", async () => {
    mockFetch(401, { message: "Authentication required." });

    await expect(api.hotels()).rejects.toMatchObject({ status: 401 });
    expect(auth.signOut).toHaveBeenCalled();
  });
});
