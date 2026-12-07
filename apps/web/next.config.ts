import path from "node:path";
import type { NextConfig } from "next";

/**
 * Catalog images live in Supabase Storage once the project is configured, so
 * next/image needs the project host in its allow-list. When the environment
 * variable is absent the site keeps serving the files from public/.
 */
function supabaseImageHost(): { protocol: "https" | "http"; hostname: string } | null {
  const raw = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!raw) return null;
  try {
    const url = new URL(raw);
    return { protocol: url.protocol === "http:" ? "http" : "https", hostname: url.hostname };
  } catch {
    return null;
  }
}

const imageHost = supabaseImageHost();

// pnpm keeps the real packages in <repo>/node_modules/.pnpm and symlinks them
// into each workspace, so Turbopack has to treat the repo root as its root;
// otherwise the Next.js package looks like it lives outside the app.
const monorepoRoot = path.resolve(import.meta.dirname ?? ".", "../..");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Must match turbopack.root (Next warns and overrides otherwise).
  outputFileTracingRoot: monorepoRoot,
  turbopack: {
    root: monorepoRoot,
  },
  // Routes with loading.js are prefetched only up to the loading boundary and
  // have a client-cache TTL of 0 by default — that makes "back to home" refetch
  // the page and replay the skeleton. Keep segments warm instead.
  experimental: {
    staleTimes: { dynamic: 30, static: 300 },
  },
  images: {
    formats: ["image/avif", "image/webp"],
    // Cap AVIF/WebP quality at 80 — higher values add bytes with no visible gain.
    qualities: [75, 80],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    // Catalog images come from Supabase Storage once the project is configured.
    remotePatterns: imageHost
      ? [
          {
            protocol: imageHost.protocol,
            hostname: imageHost.hostname,
            pathname: "/storage/v1/object/public/**",
          },
        ]
      : [],
  },
  async headers() {
    return [
      {
        source: "/images/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/icon.svg",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
