#!/usr/bin/env bun

/**
 * Environment variable validator for Faroway monorepo.
 * Run with: bun run env:check
 */

import { readFileSync, existsSync } from "fs";
import { resolve } from "path";

const ROOT = resolve(import.meta.dirname, "..");
const args = new Set(process.argv.slice(2));
const mobileReleaseMode = args.has("--mobile-release");

interface EnvVar {
  name: string;
  required: boolean;
  description: string;
}

const SHARED: EnvVar[] = [
  {
    name: "NEXT_PUBLIC_SUPABASE_URL",
    required: true,
    description: "Supabase project URL",
  },
  {
    name: "NEXT_PUBLIC_SUPABASE_ANON_KEY",
    required: true,
    description: "Supabase anonymous API key",
  },
];

const WEB: EnvVar[] = [
  {
    name: "SUPABASE_SERVICE_ROLE_KEY",
    required: true,
    description: "Supabase service role key (server-only)",
  },
  {
    name: "AI_GATEWAY_API_KEY",
    required: false,
    description: "Vercel AI Gateway API key for itinerary generation",
  },
  {
    name: "VERCEL_AI_GATEWAY_API_KEY",
    required: false,
    description: "Fallback Vercel AI Gateway API key for itinerary generation",
  },
  {
    name: "NEXT_PUBLIC_APP_URL",
    required: false,
    description: "Public app URL",
  },
  {
    name: "NEXT_PUBLIC_BASE_URL",
    required: false,
    description: "Canonical public web URL for OG tags and share links",
  },
  {
    name: "NEXT_PUBLIC_SITE_URL",
    required: false,
    description: "Fallback public site URL",
  },
  {
    name: "NEXT_PUBLIC_APP_STORE_URL",
    required: false,
    description: "Published iOS App Store listing URL",
  },
  {
    name: "NEXT_PUBLIC_PLAY_STORE_URL",
    required: false,
    description: "Published Google Play Store listing URL",
  },
  {
    name: "IP_HASH_SALT",
    required: false,
    description: "HMAC salt for rate-limit and analytics identifier hashing",
  },
  {
    name: "CRON_SECRET",
    required: false,
    description: "Bearer secret authorizing /api/cron/cleanup",
  },
  {
    name: "SHARED_REACTIONS_SECRET",
    required: false,
    description: "HMAC secret for shared itinerary stop reaction voter hashes",
  },
  {
    name: "ALLOWED_ORIGINS",
    required: false,
    description: "Comma-separated CORS allowlist for API requests",
  },
  {
    name: "FAROWAY_BOOKING_CHECKLIST_ENABLED",
    required: false,
    description: "Feature flag enabling traveler booking checklist",
  },
  {
    name: "FAROWAY_PLAN_EDITING_ENABLED",
    required: false,
    description: "Feature flag enabling itinerary plan editing",
  },
  {
    name: "FAROWAY_PLANNING_PAUSED",
    required: false,
    description: "Emergency kill switch pausing new itinerary generation",
  },
  {
    name: "PUSH_CONSENT_V2_ENABLED",
    required: false,
    description: "Feature flag enabling push notification consent v2",
  },
  {
    name: "PUSH_DELIVERY_ENABLED",
    required: false,
    description: "Feature flag enabling Expo push notification dispatch",
  },
  {
    name: "ACCOUNT_DELETION_ENABLED",
    required: false,
    description: "Feature flag enabling in-app account deletion workflow",
  },
  {
    name: "APPLE_DELETION_CLIENT_ID",
    required: false,
    description: "Apple Sign-In client ID for token revocation on deletion",
  },
  {
    name: "APPLE_DELETION_CLIENT_SECRET",
    required: false,
    description: "Apple Sign-In JWT secret for token revocation on deletion",
  },
  {
    name: "ACCOUNT_DELETION_ENCRYPTION_KEY",
    required: false,
    description: "Encryption key for Apple refresh tokens during deletion",
  },
  {
    name: "GOOGLE_SITE_VERIFICATION",
    required: false,
    description: "Google Search Console site verification token",
  },
  {
    name: "IMPACT_SITE_VERIFICATION",
    required: false,
    description: "Impact affiliate network site verification token",
  },
  {
    name: "GOOGLE_PLACES_API_KEY",
    required: false,
    description:
      "Google Places API key for itinerary activity and dining enrichment",
  },
  {
    name: "GOOGLE_PLACES_LIVE_ENABLED",
    required: false,
    description: "Feature flag enabling live Google Places API queries",
  },
  {
    name: "GOOGLE_PLACES_ACCESSIBILITY_ENABLED",
    required: false,
    description: "Feature flag requesting Google Places accessibility fields",
  },
  {
    name: "MET_WEATHER_ENABLED",
    required: false,
    description: "Feature flag enabling MET Norway weather forecasts",
  },
  {
    name: "MET_USER_AGENT",
    required: false,
    description: "Faroway business contact User-Agent for MET Norway requests",
  },
  {
    name: "VIATOR_API_KEY",
    required: false,
    description: "Viator Partner API key for activities",
  },
  {
    name: "VIATOR_PARTNER_ID",
    required: false,
    description: "Viator partner ID for affiliate tracking",
  },
  {
    name: "VIATOR_MCID",
    required: false,
    description: "Viator campaign attribution MCID",
  },
  {
    name: "VIATOR_SANDBOX",
    required: false,
    description: "Route Viator Partner API calls to sandbox environment",
  },
  {
    name: "VIATOR_CONTENT_ENABLED",
    required: false,
    description: "Viator commercial content display gate",
  },
  {
    name: "VIATOR_CONTENT_APPROVAL_REF",
    required: false,
    description: "Viator commercial approval reference",
  },
  {
    name: "VIATOR_EXTERNAL_PROCESSING_ENABLED",
    required: false,
    description: "Viator external processing approval gate",
  },
  {
    name: "VIATOR_EXTERNAL_PROCESSING_APPROVAL_REF",
    required: false,
    description: "Viator external processing approval reference",
  },
  {
    name: "VIATOR_HOSTED_CHECKOUT_ENABLED",
    required: false,
    description: "Enable server-verified Viator hosted checkout handoff",
  },
  {
    name: "DUFFEL_API_TOKEN",
    required: false,
    description: "Duffel token for flight search and links",
  },
  {
    name: "DUFFEL_SUPPLIER_TIMEOUT_MS",
    required: false,
    description: "Timeout in ms for Duffel offer requests",
  },
  {
    name: "DUFFEL_LINK_TIMEOUT_MS",
    required: false,
    description: "Timeout in ms for Duffel Links session creation",
  },
  {
    name: "NEXT_PUBLIC_HOTEL_SEARCH_ENABLED",
    required: false,
    description: "Feature flag enabling LiteAPI hotel quote panel",
  },
  {
    name: "LITEAPI_API_KEY",
    required: false,
    description: "LiteAPI key for sandbox hotel/flight integration",
  },
  {
    name: "LITEAPI_SANDBOX_ENABLED",
    required: false,
    description: "Enable LiteAPI sandbox hotel quotes",
  },
  {
    name: "LITEAPI_FLIGHTS_ENABLED",
    required: false,
    description: "Enable LiteAPI flight search integration",
  },
  {
    name: "LITEAPI_FLIGHTS_PRODUCTION_APPROVED",
    required: false,
    description: "Supplier approval gate for production LiteAPI flights",
  },
  {
    name: "LITEAPI_FLIGHTS_SANDBOX_ENABLED",
    required: false,
    description: "Enable LiteAPI sandbox flight search",
  },
  {
    name: "TRIPADVISOR_API_KEY",
    required: false,
    description: "TripAdvisor Content API key for enrichment",
  },
  {
    name: "GETYOURGUIDE_API_KEY",
    required: false,
    description: "GetYourGuide Partner API key for activities",
  },
  {
    name: "GETYOURGUIDE_PARTNER_ID",
    required: false,
    description: "GetYourGuide partner ID for affiliate tracking",
  },
  {
    name: "TAVILY_API_KEY",
    required: false,
    description: "Tavily key for local non-affiliate enrichment",
  },
  {
    name: "TRAVELPAYOUTS_MARKER",
    required: false,
    description: "Travelpayouts affiliate marker ID",
  },
  {
    name: "TRAVELPAYOUTS_TRS",
    required: false,
    description: "Travelpayouts campaign/TRS ID",
  },
  {
    name: "TRAVELPAYOUTS_KLOOK_PROGRAM_ID",
    required: false,
    description: "Travelpayouts numeric program ID override for Klook",
  },
  {
    name: "TRAVELPAYOUTS_TIQETS_PROGRAM_ID",
    required: false,
    description:
      "Travelpayouts numeric program ID required for Tiqets fallback links",
  },
  {
    name: "TRAVELPAYOUTS_AVIASALES_PROGRAM_ID",
    required: false,
    description: "Travelpayouts numeric program ID override for Aviasales",
  },
  {
    name: "TRAVELPAYOUTS_HOTELLOOK_PROGRAM_ID",
    required: false,
    description: "Travelpayouts numeric program ID override for Hotellook",
  },
  {
    name: "TRAVELPAYOUTS_DISCOVERCARS_PROGRAM_ID",
    required: false,
    description:
      "Travelpayouts numeric program ID required for DiscoverCars wrapper links",
  },
  {
    name: "TRAVELPAYOUTS_AIRALO_PROGRAM_ID",
    required: false,
    description:
      "Travelpayouts numeric program ID required for Airalo wrapper links",
  },
  {
    name: "TRAVELPAYOUTS_SAFETYWING_PROGRAM_ID",
    required: false,
    description:
      "Travelpayouts numeric program ID required for SafetyWing wrapper links",
  },
  {
    name: "TRAVELPAYOUTS_SHERPA_PROGRAM_ID",
    required: false,
    description:
      "Travelpayouts numeric program ID required for Sherpa visa links",
  },
  {
    name: "STAY22_AID",
    required: false,
    description: "Stay22 affiliate ID for accommodation links",
  },
  {
    name: "BOOKING_AFFILIATE_ID",
    required: false,
    description: "Booking.com affiliate aid",
  },
  {
    name: "EXPEDIA_AFFCID",
    required: false,
    description: "Expedia affiliate affcid",
  },
  {
    name: "EXPEDIA_CAMREF",
    required: false,
    description: "Expedia Partnerize camref",
  },
  {
    name: "HOSTELWORLD_AFFILIATE_ID",
    required: false,
    description: "Hostelworld affiliate source ID",
  },
  {
    name: "KLOOK_AFFILIATE_ID",
    required: false,
    description: "Klook affiliate aid",
  },
  {
    name: "KLOOK_AD_ID",
    required: false,
    description: "Klook affiliate ad ID (aff_adid)",
  },
  {
    name: "OPENTABLE_AFFILIATE_ID",
    required: false,
    description: "OpenTable affiliate aid",
  },
  {
    name: "SKYSCANNER_ASSOCIATE_ID",
    required: false,
    description: "Skyscanner associate ID",
  },
  {
    name: "ESSENTIALS_ESIM_INSURANCE_ENABLED",
    required: false,
    description:
      "Post-MVP feature flag enabling eSIM (Airalo) and Travel Insurance (SafetyWing) essentials",
  },
  {
    name: "SAFETYWING_REFERENCE_ID",
    required: false,
    description: "SafetyWing affiliate referenceID",
  },
  {
    name: "SAFETYWING_AMBASSADOR_ID",
    required: false,
    description: "SafetyWing ambassador identifier",
  },
  {
    name: "AIRALO_AFFILIATE_ID",
    required: false,
    description: "Airalo affiliate ref ID",
  },
  {
    name: "AIRALO_IR_CLICK_ID",
    required: false,
    description: "Airalo Impact tracking click ID",
  },
  {
    name: "DISCOVERCARS_AFFILIATE_ID",
    required: false,
    description: "DiscoverCars affiliate a_aid",
  },
  {
    name: "DISCOVERCARS_BID",
    required: false,
    description: "DiscoverCars affiliate banner/campaign a_bid",
  },
  {
    name: "IVISA_AFFILIATE_ID",
    required: false,
    description: "iVisa affiliate affid",
  },
  {
    name: "IVISA_IR_CLICK_ID",
    required: false,
    description: "iVisa Impact tracking click ID",
  },
  {
    name: "WISE_AFFILIATE_ID",
    required: false,
    description: "Wise affiliate partner ID",
  },
  {
    name: "WISE_IR_CLICK_ID",
    required: false,
    description: "Wise Impact affiliate tracking ID",
  },
  {
    name: "VIATOR_WEBHOOK_SECRET",
    required: false,
    description: "Viator conversion webhook HMAC secret",
  },
  {
    name: "GYG_WEBHOOK_SECRET",
    required: false,
    description: "GetYourGuide conversion webhook HMAC secret",
  },
  {
    name: "KLOOK_WEBHOOK_SECRET",
    required: false,
    description: "Klook conversion webhook HMAC secret",
  },
  {
    name: "TRAVELPAYOUTS_WEBHOOK_SECRET",
    required: false,
    description: "Travelpayouts conversion webhook HMAC secret",
  },
  {
    name: "STAY22_WEBHOOK_SECRET",
    required: false,
    description: "Stay22 conversion webhook HMAC secret",
  },
  {
    name: "DUFFEL_WEBHOOK_SECRET",
    required: false,
    description: "Duffel conversion webhook HMAC secret",
  },
  {
    name: "SAFETYWING_WEBHOOK_SECRET",
    required: false,
    description: "SafetyWing conversion webhook HMAC secret",
  },
  {
    name: "AIRALO_WEBHOOK_SECRET",
    required: false,
    description: "Airalo conversion webhook HMAC secret",
  },
];

const MOBILE: EnvVar[] = [
  {
    name: "EXPO_PUBLIC_SUPABASE_URL",
    required: true,
    description: "Supabase project URL (Expo)",
  },
  {
    name: "EXPO_PUBLIC_SUPABASE_ANON_KEY",
    required: true,
    description: "Supabase anonymous key (Expo)",
  },
  {
    name: "EXPO_PUBLIC_API_URL",
    required: false,
    description: "Backend API URL",
  },
  {
    name: "EXPO_PUBLIC_WEB_URL",
    required: false,
    description: "Public web origin for shared links and legal views",
  },
  {
    name: "EXPO_PUBLIC_GOOGLE_PLACES_API_KEY",
    required: false,
    description: "Google Places API key",
  },
];

const MOBILE_RELEASE: EnvVar[] = [
  {
    name: "EXPO_PUBLIC_SUPABASE_URL",
    required: true,
    description: "Supabase project URL (Expo)",
  },
  {
    name: "EXPO_PUBLIC_SUPABASE_ANON_KEY",
    required: true,
    description: "Supabase anonymous key (Expo)",
  },
  {
    name: "EXPO_PUBLIC_API_URL",
    required: true,
    description: "Production web/API origin",
  },
  {
    name: "EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID",
    required: true,
    description: "Google OAuth web client ID",
  },
  {
    name: "EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID",
    required: true,
    description: "Google OAuth iOS client ID",
  },
  {
    name: "EXPO_PUBLIC_GOOGLE_IOS_URL_SCHEME",
    required: true,
    description: "Reversed Google iOS client ID URL scheme",
  },
  {
    name: "EXPO_PUBLIC_SENTRY_DSN",
    required: false,
    description: "Sentry DSN for mobile crash reporting",
  },
  {
    name: "EXPO_PUBLIC_GOOGLE_PLACES_API_KEY",
    required: false,
    description: "Google Places API key",
  },
];

function loadEnvFile(path: string): Record<string, string> {
  if (!existsSync(path)) return {};
  const content = readFileSync(path, "utf-8");
  const vars: Record<string, string> = {};
  for (const line of content.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const value = trimmed
      .slice(eqIndex + 1)
      .trim()
      .replace(/^["']|["']$/g, "");
    vars[key] = value;
  }
  return vars;
}

function loadEasProductionEnv(): Record<string, string> {
  const easPath = resolve(ROOT, "apps/mobile/eas.json");
  if (!existsSync(easPath)) return {};

  try {
    const eas = JSON.parse(readFileSync(easPath, "utf-8")) as {
      build?: { production?: { env?: Record<string, string> } };
    };
    return eas.build?.production?.env ?? {};
  } catch {
    return {};
  }
}

// Load env files from multiple locations
const envSources = [
  resolve(ROOT, ".env"),
  resolve(ROOT, ".env.local"),
  resolve(ROOT, "apps/web/.env"),
  resolve(ROOT, "apps/web/.env.local"),
  resolve(ROOT, "apps/mobile/.env"),
  resolve(ROOT, "apps/mobile/.env.local"),
];

const allVars: Record<string, string> = {};
for (const source of envSources) {
  Object.assign(allVars, loadEnvFile(source));
}
if (mobileReleaseMode) {
  Object.assign(allVars, loadEasProductionEnv());
}

// Also include process.env
Object.assign(allVars, process.env);

const RED = "\x1b[31m";
const GREEN = "\x1b[32m";
const YELLOW = "\x1b[33m";
const CYAN = "\x1b[36m";
const DIM = "\x1b[2m";
const BOLD = "\x1b[1m";
const RESET = "\x1b[0m";

function check(label: string, vars: EnvVar[]): number {
  let missing = 0;
  console.log(`\n${BOLD}${CYAN}  ${label}${RESET}`);
  console.log(`  ${"─".repeat(45)}`);

  for (const v of vars) {
    const value = allVars[v.name];
    if (value) {
      console.log(`  ${GREEN}✓${RESET} ${v.name} ${DIM}(configured)${RESET}`);
    } else if (v.required) {
      console.log(
        `  ${RED}✗${RESET} ${v.name} ${RED}(required)${RESET} ${DIM}— ${v.description}${RESET}`,
      );
      missing++;
    } else {
      console.log(
        `  ${YELLOW}○${RESET} ${v.name} ${DIM}(optional) — ${v.description}${RESET}`,
      );
    }
  }

  return missing;
}

console.log(`\n${BOLD}  Faroway Environment Check${RESET}`);
console.log(`  ${"═".repeat(45)}`);

let totalMissing = 0;
if (mobileReleaseMode && process.env.EXPO_PUBLIC_TEST_LOGIN === "true") {
  console.error("EXPO_PUBLIC_TEST_LOGIN must be disabled for mobile releases.");
  process.exit(1);
}
if (mobileReleaseMode) {
  totalMissing += check("Mobile Release", MOBILE_RELEASE);
} else {
  totalMissing += check("Shared (Supabase)", SHARED);
  totalMissing += check("Web App", WEB);
  totalMissing += check("Mobile App", MOBILE);
}

console.log(`\n  ${"═".repeat(45)}`);
if (totalMissing === 0) {
  console.log(`  ${GREEN}${BOLD}All required variables are set!${RESET}\n`);
  process.exit(0);
} else {
  console.log(
    `  ${RED}${BOLD}${totalMissing} required variable(s) missing.${RESET}`,
  );
  console.log(
    `  ${DIM}Add them to .env.local at the root or in the app directory.${RESET}\n`,
  );
  process.exit(1);
}
