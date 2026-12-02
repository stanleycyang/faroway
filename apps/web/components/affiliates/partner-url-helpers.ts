import {
  isAllowedAffiliateUrl,
  resolveAffiliatePartnerByUrl,
} from "@faroway/constants";

const OPENTABLE_AID_RE = /^[A-Za-z0-9_-]{1,64}$/;
const DATE_ONLY_RE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Inject a specific hotel name (+ destination) into a partner hotel search URL
 * while preserving existing dates, occupancy, and affiliate attribution params.
 * Supports Stay22, Booking.com, Expedia, and Hostelworld.
 */
export function parameterizeHotelUrl(
  baseUrl: string | null | undefined,
  hotelName: string,
  destination?: string,
): { url: string; partner: string } | null {
  if (!baseUrl || !isAllowedAffiliateUrl(baseUrl)) return null;
  const trimmedName = hotelName.trim();
  const trimmedDest = destination?.trim() ?? "";
  if (!trimmedName) {
    return {
      url: baseUrl,
      partner: resolveAffiliatePartnerByUrl(baseUrl) ?? "stay22",
    };
  }

  try {
    const parsed = new URL(baseUrl);
    const host = parsed.hostname.toLowerCase();
    const commaQuery = trimmedDest
      ? `${trimmedName}, ${trimmedDest}`
      : trimmedName;
    const spaceQuery = trimmedDest
      ? `${trimmedName} ${trimmedDest}`
      : trimmedName;

    if (host.includes("stay22.com")) {
      parsed.searchParams.set("address", commaQuery);
    } else if (host.includes("booking.com")) {
      parsed.searchParams.set("ss", spaceQuery);
    } else if (host.includes("expedia.com")) {
      parsed.searchParams.set("destination", commaQuery);
    } else if (host.includes("hostelworld.com")) {
      parsed.searchParams.set("q", spaceQuery);
    }

    const adjusted = parsed.toString();
    if (isAllowedAffiliateUrl(adjusted)) {
      return {
        url: adjusted,
        partner: resolveAffiliatePartnerByUrl(adjusted) ?? "stay22",
      };
    }
  } catch {
    // Fall back to the validated base URL below.
  }

  return {
    url: baseUrl,
    partner: resolveAffiliatePartnerByUrl(baseUrl) ?? "stay22",
  };
}

/**
 * Build an OpenTable search URL with restaurant query, party size (`covers`),
 * target dinner `dateTime`, and optional server-provided affiliate ID (`aid`).
 */
export function buildClientOpenTableSearchUrl(params: {
  restaurantName: string;
  destination?: string;
  date?: string;
  partySize?: number;
  affiliateId?: string;
}): string | undefined {
  const name = params.restaurantName.trim();
  const dest = params.destination?.trim();
  const query = name && dest ? `${name} ${dest}` : name;
  if (!query) return undefined;

  const url = new URL("https://www.opentable.com/s");
  url.searchParams.set("term", query);

  if (
    typeof params.partySize === "number" &&
    Number.isInteger(params.partySize) &&
    params.partySize >= 1
  ) {
    url.searchParams.set("covers", String(Math.min(20, params.partySize)));
  }

  if (params.date && DATE_ONLY_RE.test(params.date.trim())) {
    url.searchParams.set("dateTime", `${params.date.trim()}T19:00`);
  }

  const aid = params.affiliateId?.trim();
  if (aid && OPENTABLE_AID_RE.test(aid)) {
    url.searchParams.set("aid", aid);
  }

  const result = url.toString();
  return isAllowedAffiliateUrl(result) ? result : undefined;
}

/**
 * Patch the traveler/guest count on an allowlisted hotel or flight affiliate URL
 * so client-side traveler pickers stay in sync with SSR-generated partner links.
 */
export function patchAffiliateTravelers(
  rawUrl: string,
  travelers: number,
): string {
  if (!isAllowedAffiliateUrl(rawUrl)) return rawUrl;
  const count = Math.max(1, Math.min(20, Math.round(travelers)));
  if (!Number.isFinite(count)) return rawUrl;

  try {
    const parsed = new URL(rawUrl);
    const host = parsed.hostname.toLowerCase();
    const countStr = String(count);

    if (host.includes("booking.com")) {
      parsed.searchParams.set("group_adults", countStr);
    } else if (host.includes("hostelworld.com")) {
      parsed.searchParams.set("number_of_guests", countStr);
    } else if (
      host.includes("stay22.com") ||
      host.includes("expedia.com") ||
      host.includes("skyscanner.") ||
      host.includes("aviasales.")
    ) {
      parsed.searchParams.set("adults", countStr);
    } else if (parsed.searchParams.has("adults")) {
      parsed.searchParams.set("adults", countStr);
    } else if (parsed.searchParams.has("group_adults")) {
      parsed.searchParams.set("group_adults", countStr);
    } else if (parsed.searchParams.has("number_of_guests")) {
      parsed.searchParams.set("number_of_guests", countStr);
    }

    const updated = parsed.toString();
    return isAllowedAffiliateUrl(updated) ? updated : rawUrl;
  } catch {
    return rawUrl;
  }
}
