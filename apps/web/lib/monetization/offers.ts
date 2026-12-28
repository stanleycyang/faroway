/**
 * Server-only Asia/China monetization bundle builder.
 * Never import this module from Client Components—import pure card math from
 * `@/lib/monetization/card-catalog` instead.
 */

import type { AffiliateLinkResult } from "@/lib/affiliates/types";
import { buildTravelpayoutsLink } from "@/lib/affiliates/travelpayouts";
import { buildStay22Url } from "@/lib/affiliates/hotels";
import { buildKlookActivitySearchUrl } from "@/lib/affiliates/activities";
import {
  buildAiraloUrl,
  isEsimAndInsuranceEnabled,
} from "@/lib/affiliates/essentials";

export * from "./card-catalog";

export interface AsiaEssentialsBundle {
  cityLabel: string;
  countryLabel: string;
  isMainlandChina: boolean;
  hotelLink: AffiliateLinkResult | null;
  tripComHotelLink: AffiliateLinkResult | null;
  chinaTrainLink: AffiliateLinkResult | null;
  esimLink: AffiliateLinkResult | null;
  klookLink: AffiliateLinkResult | null;
}

/**
 * Builds high-intent Asia / China booking links using Trip.com (Travelpayouts),
 * Stay22 (live in prod), Klook (Travelpayouts), and Airalo eSIM.
 */
export function buildAsiaEssentialsBundle(params: {
  cityLabel: string;
  countryLabel: string;
  isMainlandChina: boolean;
  trackingId: string;
}): AsiaEssentialsBundle {
  const { cityLabel, countryLabel, isMainlandChina, trackingId } = params;
  const cleanCity = cityLabel.trim();
  const cleanCountry = countryLabel.trim();
  const destination =
    cleanCity.toLowerCase() === cleanCountry.toLowerCase()
      ? cleanCountry
      : `${cleanCity}, ${cleanCountry}`;

  const stay22 = buildStay22Url({
    destination,
    campaign: trackingId,
  });

  const tripProgramId =
    process.env.TRAVELPAYOUTS_TRIPCOM_PROGRAM_ID?.trim() || "";
  const tripComHotelLink = tripProgramId
    ? buildTravelpayoutsLink({
        targetUrl: `https://www.trip.com/hotels/list?keyword=${encodeURIComponent(cityLabel)}`,
        programId: tripProgramId,
        subId: trackingId,
        label: `Search ${cityLabel} Hotels on Trip.com`,
        vertical: "hotels",
      })
    : null;

  const chinaTrainLink =
    isMainlandChina && tripProgramId
      ? buildTravelpayoutsLink({
          targetUrl: "https://www.trip.com/trains/china/",
          programId: tripProgramId,
          subId: trackingId,
          label: "Book China High-Speed Rail on Trip.com",
          vertical: "flights",
        })
      : null;

  const airaloBuilt = isEsimAndInsuranceEnabled()
    ? buildAiraloUrl({
        countryOrDestination: countryLabel,
        trackingId,
      })
    : null;

  const klookBuilt = buildKlookActivitySearchUrl({
    destination: cityLabel,
    trackingId,
  });

  return {
    cityLabel,
    countryLabel,
    isMainlandChina,
    hotelLink: stay22.url ? stay22 : null,
    tripComHotelLink: tripComHotelLink?.url ? tripComHotelLink : null,
    chinaTrainLink: chinaTrainLink?.url ? chinaTrainLink : null,
    esimLink: airaloBuilt?.url ? airaloBuilt : null,
    klookLink: klookBuilt.url ? klookBuilt : null,
  };
}
