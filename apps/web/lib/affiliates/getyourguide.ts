/**
 * GetYourGuide Partner API Client
 *
 * GetYourGuide provides tours, activities, and attractions worldwide.
 * Commission: 8% CPA per booking
 * Strong European coverage, complements Viator.
 *
 * @see https://partner.getyourguide.com/
 */

import { providerAmount, currencyCode, formatPrice } from "@faroway/constants";
import { isValidDateOnly } from "@/lib/api/date-range";
import { fetchWithTimeout, getEnvNumber } from "@/lib/search/runtime";
import { finalizeAffiliateLink, type AffiliateLinkResult } from "./types";

function getGygTimeoutMs(): number {
  return getEnvNumber("ITINERARY_GYG_TIMEOUT_MS", 15000, {
    min: 1000,
    max: 30000,
  });
}

function getGygApiKey(): string | undefined {
  return process.env.GETYOURGUIDE_API_KEY?.trim() || undefined;
}

function getGygPartnerId(): string | undefined {
  return process.env.GETYOURGUIDE_PARTNER_ID?.trim() || undefined;
}

const GYG_API_BASE = "https://api.getyourguide.com/1";

// Types
export interface GYGSearchParams {
  destination: string;
  startDate?: string;
  endDate?: string;
  categories?: string[];
  priceRange?: { min: number; max: number };
  rating?: number;
  limit?: number;
  coordinates?: { lat: number; lng: number };
  signal?: AbortSignal;
}

export interface GYGActivity {
  activityId: string;
  title: string;
  description: string;
  shortDescription: string;
  rating: number;
  reviewCount: number;
  price: {
    amount: number;
    currencyCode: string;
    formattedPrice: string;
  };
  duration: {
    fixedDurationInMinutes?: number;
    variableDurationFromMinutes?: number;
    variableDurationToMinutes?: number;
  };
  images: Array<{
    url: string;
    caption?: string;
  }>;
  categories: string[];
  location: {
    address?: string;
    city?: string;
    country?: string;
    coordinates?: {
      latitude: number;
      longitude: number;
    };
  };
  bookingInfo: {
    confirmationType: string;
    cancellationPolicy: string;
    mobileTicket: boolean;
    instantConfirmation: boolean;
  };
  highlights: string[];
}

export interface GYGAvailability {
  activityId: string;
  date: string;
  available: boolean;
  startTimes: string[];
  pricing: {
    amount: number;
    currencyCode: string;
  };
}

/**
 * Check if GetYourGuide API is configured
 */
export function isGYGConfigured(): boolean {
  return !!(getGygApiKey() && getGygPartnerId());
}

/**
 * Search for activities at a destination
 */
export async function searchGYGActivities(
  params: GYGSearchParams,
): Promise<GYGActivity[]> {
  if (!isGYGConfigured()) {
    console.warn("[GYG] API not configured, returning empty results");
    return [];
  }

  try {
    const queryParams = new URLSearchParams({
      q: params.destination,
      cnt_language: "en",
      currency: "USD",
      preformatted: "teaser",
      ...(params.limit && { limit: params.limit.toString() }),
    });

    if (params.startDate && params.endDate) {
      queryParams.append("date[]", `${params.startDate}T00:00:00`);
      queryParams.append("date[]", `${params.endDate}T23:59:59`);
    } else if (params.startDate) {
      queryParams.append("date[]", `${params.startDate}T00:00:00`);
    }

    if (params.rating) {
      queryParams.append("rating[]", params.rating.toString());
    }

    if (params.priceRange) {
      queryParams.append("price[]", params.priceRange.min.toString());
      queryParams.append("price[]", params.priceRange.max.toString());
    }

    if (params.coordinates) {
      queryParams.delete("q");
      queryParams.append("coordinates[]", params.coordinates.lat.toString());
      queryParams.append("coordinates[]", params.coordinates.lng.toString());
      queryParams.append("coordinates[]", "10");
    }

    if (params.categories?.length) {
      for (const category of params.categories) {
        const categoryId = Number(category);
        if (Number.isFinite(categoryId)) {
          queryParams.append("categories[]", String(categoryId));
        }
      }
    }

    const apiKey = getGygApiKey() ?? "";
    const response = await fetchWithTimeout(
      `${GYG_API_BASE}/tours?${queryParams}`,
      {
        headers: {
          Accept: "application/json",
          "X-ACCESS-TOKEN": apiKey,
        },
        signal: params.signal,
      },
      getGygTimeoutMs(),
    );

    if (!response.ok) {
      await response.text().catch(() => {});
      console.error("[GYG] API error:", response.status);
      return [];
    }

    const data = await response.json();
    return (data.data?.tours || data.tours || []).map(normalizeGYGActivity);
  } catch (error) {
    console.error("[GYG] Search error:", error);
    return [];
  }
}

/**
 * Get detailed activity information
 */
export async function getGYGActivity(
  activityId: string,
): Promise<GYGActivity | null> {
  if (!isGYGConfigured() || !/^[A-Za-z0-9_-]{1,64}$/.test(activityId)) {
    return null;
  }

  try {
    const response = await fetchWithTimeout(
      `${GYG_API_BASE}/tours/${encodeURIComponent(activityId)}?cnt_language=en&currency=USD`,
      {
        headers: {
          Accept: "application/json",
          "X-ACCESS-TOKEN": getGygApiKey() ?? "",
        },
      },
      getGygTimeoutMs(),
    );

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    return normalizeGYGActivity(data.data?.tours?.[0] || data.tour || data);
  } catch (error) {
    console.error("[GYG] Get activity error:", error);
    return null;
  }
}

/**
 * Check availability for an activity on a specific date
 */
export async function checkGYGAvailability(
  activityId: string,
  date: string,
): Promise<GYGAvailability[]> {
  if (!isGYGConfigured() || !/^[A-Za-z0-9_-]{1,64}$/.test(activityId)) {
    return [];
  }

  try {
    const response = await fetchWithTimeout(
      `${GYG_API_BASE}/tours/${encodeURIComponent(activityId)}/availability?cnt_language=en&date[]=${encodeURIComponent(`${date}T00:00:00`)}`,
      {
        headers: {
          Accept: "application/json",
          "X-ACCESS-TOKEN": getGygApiKey() ?? "",
        },
      },
      getGygTimeoutMs(),
    );

    if (!response.ok) {
      return [];
    }

    const data = await response.json();
    const availabilities =
      data.data?.availabilities || data.availabilities || [];

    return availabilities.map(
      (avail: {
        date?: string;
        available?: boolean;
        start_times?: string[];
        startTimes?: string[];
        price?: { amount?: number; currency?: string };
        retail_price?: { amount?: number; currency?: string };
      }) => {
        const source = [avail.price, avail.retail_price].find(
          (price) =>
            providerAmount(price?.amount) !== undefined &&
            currencyCode(price?.currency),
        );
        return {
          activityId,
          date: avail.date || date,
          available: avail.available ?? true,
          startTimes: avail.start_times || avail.startTimes || [],
          pricing: {
            amount: providerAmount(source?.amount) ?? 0,
            currencyCode: currencyCode(source?.currency) ?? "",
          },
        };
      },
    );
  } catch (error) {
    console.error("[GYG] Availability check error:", error);
    return [];
  }
}

/**
 * Generate affiliate booking URL with tracking
 */
/** Public deep link. An absent partner id must not invent one. */
export function buildGYGAffiliateUrl(
  activityId: string,
  trackingId: string,
  partnerId: string | undefined,
  date?: string,
): string {
  if (!partnerId || !/^[A-Za-z0-9_-]{1,40}$/.test(partnerId)) return "";
  if (!/^\d{1,12}$/.test(activityId)) return "";
  const campaign = trackingId.replace(/[^a-zA-Z0-9-]/g, "").slice(0, 64);
  if (!campaign) return "";
  const params = new URLSearchParams({
    partner_id: partnerId,
    cmp: campaign,
  });
  if (date && isValidDateOnly(date)) params.set("date", date);
  return `https://www.getyourguide.com/activity-t${activityId}/?${params}`;
}

export function generateGYGAffiliateUrl(
  activityId: string,
  trackingId: string,
  options?: {
    date?: string;
  },
): string {
  return buildGYGAffiliateUrl(
    activityId,
    trackingId,
    getGygPartnerId(),
    options?.date,
  );
}

function validActivitySearchDates(startDate?: string, endDate?: string) {
  const validStart =
    startDate && isValidDateOnly(startDate) ? startDate : undefined;
  const validEnd = endDate && isValidDateOnly(endDate) ? endDate : undefined;
  if (validStart && validEnd && validEnd < validStart) {
    return { startDate: validStart, endDate: undefined };
  }
  return { startDate: validStart, endDate: validEnd };
}

export function buildGYGSearchUrl(params: {
  destination: string;
  query?: string;
  startDate?: string;
  endDate?: string;
  trackingId?: string;
  partnerId?: string;
}): AffiliateLinkResult {
  const q = params.query?.trim()
    ? `${params.query.trim()} ${params.destination.trim()}`
    : params.destination.trim();
  if (!q) {
    return finalizeAffiliateLink({
      partner: "getyourguide",
      label: "Explore tours on GetYourGuide",
      vertical: "activities",
      url: null,
      configured: false,
      isSearchFallback: true,
    });
  }

  const rawPartnerId = (params.partnerId ?? getGygPartnerId())?.trim();
  const validPartnerId =
    rawPartnerId && /^[A-Za-z0-9_-]{1,40}$/.test(rawPartnerId)
      ? rawPartnerId
      : undefined;

  const url = new URL("https://www.getyourguide.com/s/");
  url.searchParams.set("q", q);
  const { startDate, endDate } = validActivitySearchDates(
    params.startDate,
    params.endDate,
  );
  if (startDate) {
    url.searchParams.set("date_from", startDate);
  }
  if (endDate) {
    url.searchParams.set("date_to", endDate);
  }
  if (validPartnerId) {
    url.searchParams.set("partner_id", validPartnerId);
  }
  if (params.trackingId) {
    const campaign = params.trackingId
      .replace(/[^a-zA-Z0-9-]/g, "")
      .slice(0, 64);
    if (campaign) url.searchParams.set("cmp", campaign);
  }

  return finalizeAffiliateLink({
    partner: "getyourguide",
    label: "Explore tours on GetYourGuide",
    vertical: "activities",
    url: url.toString(),
    configured: Boolean(validPartnerId),
    isSearchFallback: true,
  });
}

/**
 * Normalize GetYourGuide API response to our internal format
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalizeGYGActivity(raw: any): GYGActivity {
  const candidates = [raw.price?.values, raw.retail_price, raw.price];
  const source = candidates.find(
    (value) =>
      providerAmount(value?.amount) !== undefined &&
      currencyCode(value?.currency ?? value?.currencyCode),
  );
  const amount = providerAmount(source?.amount);
  const currency = currencyCode(source?.currency ?? source?.currencyCode);
  return {
    activityId: String(
      raw.tour_id || raw.tourId || raw.activity_id || raw.activityId || raw.id,
    ),
    title: raw.title || raw.name,
    description: raw.description || raw.abstract || "",
    shortDescription:
      raw.abstract ||
      raw.shortDescription ||
      raw.description?.substring(0, 200) ||
      "",
    rating: raw.overall_rating || raw.rating || raw.reviews?.rating || 0,
    reviewCount:
      raw.number_of_ratings || raw.reviewCount || raw.reviews?.count || 0,
    price: {
      amount: amount ?? 0,
      currencyCode: currency ?? "",
      formattedPrice: formatPrice(amount, currency) ?? "",
    },
    duration: {
      fixedDurationInMinutes: raw.duration?.value
        ? raw.duration.value * (raw.duration.unit === "hour" ? 60 : 1)
        : raw.duration_in_minutes || raw.duration?.fixedDurationInMinutes,
      variableDurationFromMinutes:
        raw.duration_from_minutes || raw.duration?.variableDurationFromMinutes,
      variableDurationToMinutes:
        raw.duration_to_minutes || raw.duration?.variableDurationToMinutes,
    },
    images: (raw.pictures || raw.images || []).map(
      (img: {
        url?: string;
        ssl_url?: string;
        variants?: Array<{ url?: string }>;
        caption?: string;
        alt?: string;
      }) => ({
        url: img.url || img.ssl_url || img.variants?.[0]?.url,
        caption: img.caption || img.alt,
      }),
    ),
    categories: (raw.categories || []).map(
      (cat: string | { name?: string; title?: string }) =>
        typeof cat === "string" ? cat : cat.name || cat.title,
    ),
    location: {
      address: raw.location?.address || raw.meeting_point,
      city: raw.location?.city || raw.locations?.[0]?.city,
      country: raw.location?.country || raw.locations?.[0]?.country,
      coordinates:
        raw.location?.coordinates || raw.coordinates || raw.geo
          ? {
              latitude:
                raw.location?.coordinates?.latitude ||
                raw.coordinates?.lat ||
                raw.geo?.lat ||
                0,
              longitude:
                raw.location?.coordinates?.longitude ||
                raw.coordinates?.lng ||
                raw.geo?.lng ||
                0,
            }
          : undefined,
    },
    bookingInfo: {
      confirmationType:
        raw.confirmation_type || raw.bookingInfo?.confirmationType || "INSTANT",
      cancellationPolicy:
        raw.cancellation_policy?.description ||
        raw.cancellation_text ||
        "Check cancellation terms with GetYourGuide",
      mobileTicket:
        raw.has_mobile_ticket ?? raw.bookingInfo?.mobileTicket ?? true,
      instantConfirmation:
        raw.instant_confirmation ??
        raw.bookingInfo?.instantConfirmation ??
        true,
    },
    highlights:
      raw.highlights ||
      raw.inclusions?.map((i: string | { text?: string }) =>
        typeof i === "string" ? i : i.text,
      ) ||
      [],
  };
}

/**
 * Map GetYourGuide categories to our vibe system
 */
export function mapGYGCategoryToVibe(category: string): string[] {
  const mappings: Record<string, string[]> = {
    "City Tours": ["Cultural", "Explorer"],
    "Food & Gourmet Tours": ["Foodie", "Cultural"],
    "Outdoor Activities": ["Adventure", "Nature"],
    "Water Activities": ["Adventure", "Beach"],
    "Day Trips": ["Explorer", "Nature"],
    "Nightlife & Shows": ["Nightlife", "Social"],
    "Museums & Exhibitions": ["Cultural", "Art"],
    "Walking Tours": ["Cultural", "Adventure"],
    "Classes & Workshops": ["Cultural", "Creative"],
    "Wellness & Spas": ["Wellness", "Relaxation"],
    "Hop-on Hop-off": ["Explorer", "Family"],
    "Tickets & Passes": ["Explorer", "Cultural"],
    "Private Tours": ["Luxury", "Romantic"],
    "Boat Tours": ["Adventure", "Nature"],
    "Photography Tours": ["Creative", "Cultural"],
  };

  return mappings[category] || ["Explorer"];
}
