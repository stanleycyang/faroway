import type { Metadata } from "next";
import { getAllGuides } from "@/lib/destination-guides";
import { buildHotelPartnerLinks } from "@/lib/affiliates/hotels";
import { buildFlightFallbackLinks } from "@/lib/affiliates/flights";
import {
  buildAiraloUrl,
  buildSafetyWingUrl,
  isEsimAndInsuranceEnabled,
} from "@/lib/affiliates/essentials";
import type { WorldMapAffiliateBundle } from "@/components/tools/world-map/world-map-affiliates";
import { WorldMapClient } from "./WorldMapClient";

export const metadata: Metadata = {
  title: "World Map Tracker — Pin Every Country You've Visited",
  description:
    "A beautiful, interactive world map to pin every country you've visited, with dates, notes, and photos. No sign-up, no backend — everything lives in your browser. Export JSON, share by URL, download as PNG.",
  alternates: { canonical: "/tools/world-map" },
  openGraph: {
    title: "World Map Tracker | Faroway",
    description:
      "Pin every country you've visited. Free, private, and shareable — no account needed.",
    url: "/tools/world-map",
  },
};

export default function WorldMapPage() {
  const guides = getAllGuides();
  const showEsimAndInsurance = isEsimAndInsuranceEnabled();
  const bundlesByCountryKey: Record<string, WorldMapAffiliateBundle> = {};

  for (const guide of guides) {
    const trackingId = `tool-world-map-${guide.slug}`;
    const hotels = buildHotelPartnerLinks({
      destination: `${guide.name}, ${guide.country}`,
      campaign: trackingId,
    });
    const flights = buildFlightFallbackLinks({
      destinationCity: guide.name,
      departureDate: "",
      trackingId,
    });
    const bundle: WorldMapAffiliateBundle = {
      stay: hotels.primary,
      flight: flights[0] ?? null,
      esim: showEsimAndInsurance
        ? buildAiraloUrl({
            countryOrDestination: guide.country,
            trackingId,
          })
        : null,
      insurance: showEsimAndInsurance
        ? buildSafetyWingUrl({ destination: guide.name, trackingId })
        : null,
    };
    bundlesByCountryKey[guide.country.toLowerCase()] = bundle;
    bundlesByCountryKey[guide.name.toLowerCase()] = bundle;
  }

  const defaultHotels = buildHotelPartnerLinks({
    destination: "world travel",
    campaign: "tool-world-map",
  });
  const defaultFlights = buildFlightFallbackLinks({
    departureDate: "",
    trackingId: "tool-world-map",
  });
  const defaultLinks: WorldMapAffiliateBundle = {
    stay: defaultHotels.primary,
    flight: defaultFlights[0] ?? null,
    esim: showEsimAndInsurance
      ? buildAiraloUrl({ trackingId: "tool-world-map" })
      : null,
    insurance: showEsimAndInsurance
      ? buildSafetyWingUrl({ trackingId: "tool-world-map" })
      : null,
  };

  const appSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "World Map Tracker",
    description:
      "Interactive travel map to pin every country you've visited, with dates, notes, and photos. Export JSON and share by URL.",
    url: "https://www.faroway.ai/tools/world-map",
    applicationCategory: "TravelApplication",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    operatingSystem: "All",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(appSchema).replace(/</g, "\\u003c"),
        }}
      />
      <main className="min-h-screen bg-paper pt-20 lg:pt-24 pb-16">
        <WorldMapClient
          bundlesByCountryKey={bundlesByCountryKey}
          defaultLinks={defaultLinks}
        />
      </main>
    </>
  );
}
