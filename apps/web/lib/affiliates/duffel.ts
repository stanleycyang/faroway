/**
 * Duffel API Client — Flight Search & Duffel Links
 *
 * Duffel Links provides hosted search and checkout with a configurable markup.
 * Faroway's merchant and support obligations require account/contract review;
 * hosted checkout does not by itself transfer those obligations to Duffel.
 *
 * Endpoints used:
 * - POST /air/offer_requests   — search for flight offers
 * - POST /links/sessions       — generate a hosted booking session
 *
 * @see https://duffel.com/docs/api
 */

import {
  providerAmount,
  currencyCode,
  isAllowedAffiliateUrl,
  resolveAffiliatePartnerByUrl,
} from "@faroway/constants";
import { fetchWithTimeout, getEnvNumber } from "@/lib/search/runtime";

const DUFFEL_API_BASE = "https://api.duffel.com";

function getDuffelApiToken(): string | undefined {
  return process.env.DUFFEL_API_TOKEN?.trim() || undefined;
}

function getDuffelSupplierTimeoutMs(): number {
  return getEnvNumber("DUFFEL_SUPPLIER_TIMEOUT_MS", 8000, {
    min: 2000,
    max: 60000,
  });
}

function getDuffelLinkTimeoutMs(): number {
  return getEnvNumber("DUFFEL_LINK_TIMEOUT_MS", 2500, {
    min: 250,
    max: 10000,
  });
}

// ── Types ───────────────────────────────────────────────────────────────────

export interface DuffelFlightSearchParams {
  origin: string;
  destination: string;
  departureDate: string;
  returnDate?: string;
  passengers: {
    type?: "adult";
    age?: number;
    count: number;
  }[];
  cabinClass?: "economy" | "premium_economy" | "business" | "first";
  maxConnections?: number;
  limit?: number;
}

export interface DuffelOfferSlice {
  departure: {
    airport: string;
    city: string;
    dateTime: string;
    terminal?: string;
  };
  arrival: {
    airport: string;
    city: string;
    dateTime: string;
    terminal?: string;
  };
  duration: number; // minutes
  stops: number;
  airlines: string[];
  cabinClass: string;
  segments: Array<{
    carrier: string;
    carrierName: string;
    flightNumber: string;
    departure: { airport: string; dateTime: string; terminal?: string };
    arrival: { airport: string; dateTime: string; terminal?: string };
    duration: number;
  }>;
}

export interface DuffelOffer extends DuffelOfferSlice {
  offerId: string;
  price: { amount: number; currency: string };
  expiresAt: string;
  duffelLinkUrl?: string;
  returnLeg?: DuffelOfferSlice;
}

export type DuffelReturnStatus = "success" | "failure" | "abandoned";

export function parseDuffelReturnStatus(
  value: unknown,
): DuffelReturnStatus | null {
  if (value === "success" || value === "failure" || value === "abandoned") {
    return value;
  }
  return null;
}

// ── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Build standard headers for all Duffel API requests.
 * Includes Bearer auth, API version, and JSON content type.
 */
function getHeaders(): Record<string, string> {
  return {
    Authorization: `Bearer ${getDuffelApiToken() ?? ""}`,
    "Duffel-Version": "v2",
    "Content-Type": "application/json",
    Accept: "application/json",
  };
}

/**
 * Parse an ISO 8601 duration string (e.g. "PT2H30M", "PT45M", "PT1H") to
 * total minutes. Returns 0 if the string cannot be parsed.
 */
function parseDuration(isoDuration: string): number {
  if (!isoDuration) return 0;

  const match = isoDuration.match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
  if (!match) return 0;

  const hours = parseInt(match[1] || "0", 10);
  const minutes = parseInt(match[2] || "0", 10);
  const seconds = parseInt(match[3] || "0", 10);

  return hours * 60 + minutes + Math.ceil(seconds / 60);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalizeSlice(slice: any): DuffelOfferSlice {
  const segments = slice?.segments || [];
  const firstSegment = segments[0];
  const lastSegment = segments[segments.length - 1] || firstSegment;

  const airlineSet = new Set<string>();
  for (const seg of segments) {
    const name =
      seg.marketing_carrier?.name ||
      seg.operating_carrier?.name ||
      seg.marketing_carrier?.iata_code ||
      "Unknown";
    airlineSet.add(name);
  }

  return {
    airlines: Array.from(airlineSet),
    departure: {
      airport: firstSegment?.origin?.iata_code || "",
      city:
        firstSegment?.origin?.city_name ||
        firstSegment?.origin?.city?.name ||
        "",
      dateTime: firstSegment?.departing_at || "",
      terminal: firstSegment?.origin_terminal || undefined,
    },
    arrival: {
      airport: lastSegment?.destination?.iata_code || "",
      city:
        lastSegment?.destination?.city_name ||
        lastSegment?.destination?.city?.name ||
        "",
      dateTime: lastSegment?.arriving_at || "",
      terminal: lastSegment?.destination_terminal || undefined,
    },
    duration: parseDuration(slice?.duration || ""),
    stops: Math.max(0, segments.length - 1),
    cabinClass:
      firstSegment?.passengers?.[0]?.cabin_class_marketing_name ||
      firstSegment?.passengers?.[0]?.cabin_class ||
      "economy",
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    segments: segments.map((seg: any) => ({
      carrier:
        seg.marketing_carrier?.iata_code ||
        seg.operating_carrier?.iata_code ||
        "",
      carrierName:
        seg.marketing_carrier?.name || seg.operating_carrier?.name || "",
      flightNumber: `${seg.marketing_carrier?.iata_code || ""}${seg.marketing_carrier_flight_number || ""}`,
      departure: {
        airport: seg.origin?.iata_code || "",
        dateTime: seg.departing_at || "",
        terminal: seg.origin_terminal || undefined,
      },
      arrival: {
        airport: seg.destination?.iata_code || "",
        dateTime: seg.arriving_at || "",
        terminal: seg.destination_terminal || undefined,
      },
      duration: parseDuration(seg.duration || ""),
    })),
  };
}

/**
 * Normalize a raw Duffel offer from the API response into our DuffelOffer shape.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalizeOffer(raw: any): DuffelOffer {
  const outbound = normalizeSlice(raw.slices?.[0]);
  const secondSlice = raw.slices?.[1];
  const returnLeg =
    Array.isArray(secondSlice?.segments) && secondSlice.segments.length > 0
      ? normalizeSlice(secondSlice)
      : undefined;

  return {
    offerId: raw.id,
    ...outbound,
    price: {
      amount: providerAmount(raw.total_amount)!,
      currency: currencyCode(raw.total_currency)!,
    },
    expiresAt: raw.expires_at || "",
    duffelLinkUrl: undefined,
    ...(returnLeg ? { returnLeg } : {}),
  };
}

// ── Public API ──────────────────────────────────────────────────────────────

/**
 * Check if the Duffel API is configured with a valid token.
 */
export function isDuffelConfigured(): boolean {
  return !!getDuffelApiToken();
}

/**
 * Search for flight offers via the Duffel Offer Requests API.
 *
 * Creates an offer request with the given parameters and returns normalized
 * offers sorted by price (ascending), limited to `params.limit` results.
 *
 * @param params - Flight search parameters (origin, destination, dates, passengers, etc.)
 * @returns Array of normalized flight offers, sorted by price ascending
 */
export async function searchDuffelFlights(
  params: DuffelFlightSearchParams,
): Promise<DuffelOffer[]> {
  if (!isDuffelConfigured()) {
    console.warn("[Duffel] API not configured, returning empty results");
    return [];
  }

  try {
    // Build slices — outbound is required, return is optional
    const slices: Array<{
      origin: string;
      destination: string;
      departure_date: string;
    }> = [
      {
        origin: params.origin,
        destination: params.destination,
        departure_date: params.departureDate,
      },
    ];

    if (params.returnDate) {
      slices.push({
        origin: params.destination,
        destination: params.origin,
        departure_date: params.returnDate,
      });
    }

    // Expand passenger counts into individual passenger objects
    const passengers: Array<{ type: "adult" } | { age: number }> = [];
    for (const pax of params.passengers) {
      if (
        !Number.isInteger(pax.count) ||
        pax.count < 1 ||
        pax.count > 50 ||
        (pax.age !== undefined &&
          (!Number.isInteger(pax.age) ||
            pax.age < 0 ||
            pax.age > 17 ||
            pax.type !== undefined)) ||
        (pax.age === undefined && pax.type !== "adult")
      )
        throw new Error("Invalid flight passenger details");
      for (let i = 0; i < pax.count; i++) {
        passengers.push(
          pax.age === undefined ? { type: "adult" } : { age: pax.age },
        );
      }
    }
    if (!passengers.length || passengers.length > 50)
      throw new Error("Invalid flight passenger count");

    const body = {
      data: {
        slices,
        passengers,
        cabin_class: params.cabinClass || "economy",
        max_connections: params.maxConnections ?? 1,
      },
    };

    console.log(
      `[Duffel] Searching flights: ${params.origin} → ${params.destination} on ${params.departureDate}`,
    );

    const supplierTimeoutMs = getDuffelSupplierTimeoutMs();
    const offerRequestUrl = new URL(`${DUFFEL_API_BASE}/air/offer_requests`);
    offerRequestUrl.searchParams.set("return_offers", "true");
    offerRequestUrl.searchParams.set(
      "supplier_timeout",
      String(supplierTimeoutMs),
    );

    const response = await fetchWithTimeout(
      offerRequestUrl,
      {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(body),
      },
      supplierTimeoutMs + 500,
    );

    if (!response.ok) {
      await response.text().catch(() => {});
      console.error("[Duffel] offer_requests error:", response.status);
      return [];
    }

    const data = await response.json();
    const rawOffers = data.data?.offers || [];

    console.log(`[Duffel] offer_requests returned ${rawOffers.length} offers`);

    // Normalize, sort by price ascending, and limit
    const offers = rawOffers
      .filter(
        (offer: { total_amount?: unknown; total_currency?: unknown }) =>
          providerAmount(offer.total_amount) !== undefined &&
          currencyCode(offer.total_currency),
      )
      .map(normalizeOffer)
      .sort(
        (a: DuffelOffer, b: DuffelOffer) => a.price.amount - b.price.amount,
      );

    const limit = params.limit || 20;
    return offers.slice(0, limit);
  } catch (error) {
    console.error("[Duffel] Search error:", error);
    return [];
  }
}

/**
 * Generate a Duffel Links hosted booking page.
 *
 * Duffel Links currently creates a hosted search/booking session rather than
 * an offer-specific checkout URL. We still keep the offer ID in logs so click
 * tracking can tie the link back to the selected recommendation.
 *
 * @param offerId - The Duffel offer ID to create a booking link for
 * @param markupAmount - Markup amount to add (default: "5.00")
 * @param markupCurrency - Currency for the markup (default: "USD")
 * @param options - Optional tripId and clickId for return redirect and attribution
 * @returns The Duffel Link URL for the hosted booking page, or null on failure
 */
export async function generateDuffelLink(
  offerId: string,
  markupAmount = 5,
  markupCurrency = "USD",
  options?: { tripId?: string; clickId?: string },
): Promise<string | null> {
  if (!isDuffelConfigured()) {
    console.warn("[Duffel] API not configured, cannot generate link");
    return null;
  }

  try {
    const appUrl =
      process.env.NEXT_PUBLIC_APP_URL ||
      process.env.NEXT_PUBLIC_BASE_URL ||
      process.env.NEXT_PUBLIC_SITE_URL ||
      "https://www.faroway.ai";
    const tripPath =
      options?.tripId && /^[a-zA-Z0-9-]+$/.test(options.tripId)
        ? `/trips/${encodeURIComponent(options.tripId)}`
        : "/dashboard";
    const clickId = options?.clickId?.trim();
    const makeReturnUrl = (status: DuffelReturnStatus) => {
      const url = new URL(tripPath, appUrl);
      url.searchParams.set("duffel", status);
      if (clickId) {
        url.searchParams.set("click_id", clickId);
      }
      return url.toString();
    };
    const safeMarkup = Number.isFinite(markupAmount)
      ? Math.max(0, markupAmount)
      : 5;
    const body = {
      data: {
        reference: clickId || offerId,
        success_url: makeReturnUrl("success"),
        failure_url: makeReturnUrl("failure"),
        abandonment_url: makeReturnUrl("abandoned"),
        primary_color: "#0f172a",
        traveller_currency: markupCurrency,
        markup_amount: safeMarkup.toFixed(2),
        markup_currency: markupCurrency,
        flights: { enabled: "true" },
        stays: { enabled: "false" },
      },
    };

    console.log(`[Duffel] Generating link for offer ${offerId}`);

    const response = await fetchWithTimeout(
      `${DUFFEL_API_BASE}/links/sessions`,
      {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(body),
      },
      getDuffelLinkTimeoutMs(),
    );

    if (!response.ok) {
      await response.text().catch(() => {});
      console.error("[Duffel] links/sessions error:", response.status);
      return null;
    }

    const data = await response.json();
    const rawUrl = data.data?.url || data.data?.link_url || null;
    const url =
      typeof rawUrl === "string" &&
      isAllowedAffiliateUrl(rawUrl) &&
      resolveAffiliatePartnerByUrl(rawUrl) === "duffel"
        ? rawUrl
        : null;

    if (url) {
      console.log(`[Duffel] Generated link for offer ${offerId}`);
    } else if (rawUrl) {
      console.warn(
        `[Duffel] Rejected disallowed link URL in links/sessions response for offer ${offerId}`,
      );
    } else {
      console.warn(
        `[Duffel] No URL returned in links/sessions response for offer ${offerId}`,
      );
    }

    return url;
  } catch (error) {
    console.error("[Duffel] Generate link error:", error);
    return null;
  }
}
