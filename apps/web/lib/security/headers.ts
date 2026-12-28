/**
 * Security Headers Configuration
 * Applied via next.config.ts
 */

export function getPinnedSupabaseOrigin(
  rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL,
  nodeEnv: string | undefined = process.env.NODE_ENV,
): string | null {
  if (!rawUrl) return null;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.username || parsed.password) return null;
    if (parsed.protocol === "https:") return parsed.origin;
    if (
      nodeEnv !== "production" &&
      parsed.protocol === "http:" &&
      ["localhost", "127.0.0.1", "[::1]"].includes(parsed.hostname)
    ) {
      return parsed.origin;
    }
    return null;
  } catch {
    return null;
  }
}

export const DEFAULT_TRAVELPAYOUTS_DRIVE_URL =
  "https://emrldtp.cc/NjA5OTU4.js?t=609958";

const ALLOWED_TRAVELPAYOUTS_DRIVE_HOSTS = new Set([
  "emrldtp.cc",
  "emrld.cc",
  "emrld.co",
  "emrld.ltd",
]);

export function getTravelpayoutsDriveScriptUrl(
  env: Record<string, string | undefined> = process.env,
): string | null {
  // Opt-in only: keep third-party affiliate script injection disabled by default
  // until explicitly enabled after legal/entity & consent review.
  if (env.NEXT_PUBLIC_TRAVELPAYOUTS_DRIVE_ENABLED !== "true") {
    return null;
  }
  const raw =
    env.NEXT_PUBLIC_TRAVELPAYOUTS_DRIVE_URL?.trim() ||
    DEFAULT_TRAVELPAYOUTS_DRIVE_URL;
  try {
    const parsed = new URL(raw);
    if (
      parsed.protocol !== "https:" ||
      parsed.username ||
      parsed.password ||
      parsed.port ||
      !ALLOWED_TRAVELPAYOUTS_DRIVE_HOSTS.has(parsed.hostname.toLowerCase())
    ) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function buildSecurityHeaders(
  env: {
    NEXT_PUBLIC_SUPABASE_URL?: string;
    NODE_ENV?: string;
    NEXT_PUBLIC_TRAVELPAYOUTS_DRIVE_URL?: string;
    NEXT_PUBLIC_TRAVELPAYOUTS_DRIVE_ENABLED?: string;
  } = process.env,
  options: { includeTravelpayoutsDrive?: boolean } = {},
) {
  const developmentScriptSource =
    env.NODE_ENV === "development" ? " 'unsafe-eval'" : "";
  const supabaseOrigin = getPinnedSupabaseOrigin(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NODE_ENV,
  );
  const supabaseDirective = supabaseOrigin ? ` ${supabaseOrigin}` : "";
  const driveUrl = options.includeTravelpayoutsDrive
    ? getTravelpayoutsDriveScriptUrl(env)
    : null;
  const driveOrigin = driveUrl ? new URL(driveUrl).origin : null;
  const travelpayoutsScriptDirective = driveOrigin
    ? ` ${driveOrigin} https://tp.media`
    : "";
  const travelpayoutsConnectDirective = driveOrigin
    ? ` ${driveOrigin} https://tp.media https://www.travelpayouts.com`
    : "";

  return [
    {
      key: "X-DNS-Prefetch-Control",
      value: "on",
    },
    {
      key: "Strict-Transport-Security",
      value: "max-age=63072000; includeSubDomains; preload",
    },
    {
      key: "X-Frame-Options",
      value: "SAMEORIGIN",
    },
    {
      key: "X-Content-Type-Options",
      value: "nosniff",
    },
    {
      key: "Referrer-Policy",
      value: "strict-origin-when-cross-origin",
    },
    {
      key: "Permissions-Policy",
      value: "camera=(), microphone=(), geolocation=(self), interest-cohort=()",
    },
    {
      key: "Content-Security-Policy",
      value: [
        "default-src 'self'",
        // TODO: Replace 'unsafe-inline' with nonce-based CSP
        `script-src 'self' 'unsafe-inline'${developmentScriptSource}${travelpayoutsScriptDirective}`,
        "style-src 'self' 'unsafe-inline'",
        `img-src 'self' data: blob: https://images.unsplash.com${supabaseDirective} https://*.tile.openstreetmap.org https://hare-media-cdn.tripadvisor.com https://media-cdn.tripadvisor.com https://media.tacdn.com`,
        "font-src 'self' https://fonts.gstatic.com",
        `connect-src 'self'${supabaseDirective} https://ai-gateway.vercel.sh${travelpayoutsConnectDirective}`,
        "frame-ancestors 'self'",
        "base-uri 'self'",
        "form-action 'self'",
      ].join("; "),
    },
  ];
}

export const securityHeaders = buildSecurityHeaders();
