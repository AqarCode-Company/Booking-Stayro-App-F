"use client";

import type { Session } from "@supabase/supabase-js";
import { getSupabaseBrowserClient } from "./client";

/**
 * Thin wrapper over Supabase Auth for the guest site.
 *
 * The site signs guests in with Supabase directly (email + password, password
 * reset, email verification), then sends the access token to the Express API as
 * a Bearer token. Express verifies that token and owns every booking write.
 */
function requireClient() {
  const client = getSupabaseBrowserClient();
  if (!client) {
    throw new Error(
      "Supabase is not configured: set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    );
  }
  return client;
}

export async function signUpWithPassword(email: string, password: string, fullName: string) {
  return requireClient().auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName } },
  });
}

export async function signInWithPassword(email: string, password: string) {
  return requireClient().auth.signInWithPassword({ email, password });
}

export async function sendPasswordReset(email: string, redirectTo?: string) {
  return requireClient().auth.resetPasswordForEmail(email, { redirectTo });
}

export async function signOut() {
  return requireClient().auth.signOut();
}

export async function getSession(): Promise<Session | null> {
  const client = getSupabaseBrowserClient();
  if (!client) return null;
  const { data } = await client.auth.getSession();
  return data.session;
}

/** Bearer header for the Express API, or an empty object when signed out. */
export async function authHeader(): Promise<Record<string, string>> {
  const session = await getSession();
  return session ? { Authorization: `Bearer ${session.access_token}` } : {};
}

export function onAuthStateChange(callback: (session: Session | null) => void) {
  const client = getSupabaseBrowserClient();
  if (!client) return () => {};
  const { data } = client.auth.onAuthStateChange((_event, session) => callback(session));
  return () => data.subscription.unsubscribe();
}
