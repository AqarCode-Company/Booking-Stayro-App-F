import { afterEach, describe, expect, it, vi } from "vitest";
import { HttpError } from "../src/lib/http-error.js";
import { supabaseAuth } from "../src/lib/supabase.js";

interface Call {
  url: string;
  init: RequestInit;
}

/** Stubs GoTrue so the client is exercised without the network. */
function stubFetch(status: number, body: unknown): Call[] {
  const calls: Call[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit = {}) => {
      calls.push({ url, init });
      return {
        ok: status >= 200 && status < 300,
        status,
        text: async () => JSON.stringify(body),
      } as Response;
    }),
  );
  return calls;
}

describe("supabaseAuth", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("keeps the session a password grant returns", async () => {
    // GoTrue answers with the tokens and the user in one flat object. Reading it
    // as { user, session } made every sign-in look session-less.
    const calls = stubFetch(200, {
      access_token: "access-token",
      refresh_token: "refresh-token",
      expires_in: 3600,
      token_type: "bearer",
      user: { id: "87800894-f22a-4092-ac6d-1c71ccee454f", email: "staff@example.com" },
    });

    const result = await supabaseAuth.signInWithPassword("staff@example.com", "secret-password");

    expect(result.user.id).toBe("87800894-f22a-4092-ac6d-1c71ccee454f");
    expect(result.session).not.toBeNull();
    expect(result.session?.access_token).toBe("access-token");
    expect(result.session?.refresh_token).toBe("refresh-token");
    expect(result.session?.expires_in).toBe(3600);
    expect(result.session?.token_type).toBe("bearer");

    expect(calls[0]!.url).toContain("/auth/v1/token?grant_type=password");
    expect(JSON.parse(String(calls[0]!.init.body))).toEqual({
      email: "staff@example.com",
      password: "secret-password",
    });
  });

  it("keeps the session a refresh returns", async () => {
    stubFetch(200, {
      access_token: "new-access",
      refresh_token: "new-refresh",
      expires_in: 3600,
      token_type: "bearer",
      user: { id: "u-1" },
    });

    const result = await supabaseAuth.refresh("old-refresh");

    expect(result.session?.access_token).toBe("new-access");
    expect(result.session?.refresh_token).toBe("new-refresh");
  });

  it("reports a sign-in with no tokens as no session", async () => {
    stubFetch(200, { user: { id: "u-2" } });

    const result = await supabaseAuth.signInWithPassword("staff@example.com", "secret-password");

    expect(result.session).toBeNull();
  });

  it("turns rejected credentials into a 401", async () => {
    stubFetch(400, { error: "invalid_grant", error_description: "Invalid login credentials" });

    await expect(supabaseAuth.signInWithPassword("staff@example.com", "wrong")).rejects.toBeInstanceOf(
      HttpError,
    );
    await expect(supabaseAuth.signInWithPassword("staff@example.com", "wrong")).rejects.toMatchObject({
      statusCode: 401,
      message: "Invalid login credentials",
    });
  });
});
