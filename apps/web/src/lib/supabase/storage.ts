import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/** Public bucket that holds the catalog photography (hotel and room images). */
export const CATALOG_BUCKET = process.env.NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET ?? "catalog";

let storageClient: SupabaseClient | null = null;

function getStorageClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;

  // No session is needed to build a public URL, so this client stays anonymous
  // and can be created on the server as well as in the browser.
  storageClient ??= createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return storageClient;
}

/**
 * Turns a catalog image path into its Supabase Storage public URL.
 *
 * The site's data files reference images the way the old public folder did
 * (`/images/hotels/room-suite.webp`). The bucket mirrors that tree without the
 * `/images` prefix (`hotels/room-suite.webp`). When Supabase is not configured
 * the path is returned untouched, so local development and previews keep
 * serving the files from `public/`.
 */
export function catalogImageUrl(path: string): string {
  if (!path || /^https?:\/\//i.test(path) || path.startsWith("data:")) return path;

  const client = getStorageClient();
  if (!client) return path;

  const objectPath = path.replace(/^\/+/, "").replace(/^images\//, "");
  return client.storage.from(CATALOG_BUCKET).getPublicUrl(objectPath).data.publicUrl;
}
