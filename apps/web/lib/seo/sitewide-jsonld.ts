import { HOMEPAGE_DESCRIPTION } from "./homepage";

/**
 * Sitewide JSON-LD copy for the travel credit card / points product, plus the
 * travel-guides blog. Reuses the homepage meta description and adds the blog.
 */
export const SITEWIDE_JSONLD_DESCRIPTION = `${HOMEPAGE_DESCRIPTION} Faroway also publishes travel guides on points, hotel loyalty, and destinations.`;

export const CALCULATOR_SOFTWARE_NAME =
  "Faroway 2027 Free Hotel Nights & Travel Credit Card Calculator";

export const CALCULATOR_SOFTWARE_DESCRIPTION =
  "Calculate how many free Hilton, Hyatt, or Marriott nights your monthly spend unlocks in 2027. Compare Year-1 net value, welcome bonuses, and annual fee breakeven—no signup required.";

export function sitewideOperatingSystem(
  env: NodeJS.Dict<string> = process.env,
): string {
  return [
    "Web",
    ...(env.NEXT_PUBLIC_APP_STORE_URL ? ["iOS"] : []),
    ...(env.NEXT_PUBLIC_PLAY_STORE_URL ? ["Android"] : []),
  ].join(", ");
}

export function buildOrganizationJsonLd(baseUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Faroway",
    url: baseUrl,
    logo: `${baseUrl}/icon.png`,
    description: SITEWIDE_JSONLD_DESCRIPTION,
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      email: "support@faroway.ai",
    },
  };
}

export function buildWebsiteJsonLd(baseUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Faroway",
    url: baseUrl,
    description: SITEWIDE_JSONLD_DESCRIPTION,
  };
}

export function buildSoftwareApplicationJsonLd(
  baseUrl: string,
  operatingSystem: string = sitewideOperatingSystem(),
) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: CALCULATOR_SOFTWARE_NAME,
    url: `${baseUrl}/calculator`,
    description: CALCULATOR_SOFTWARE_DESCRIPTION,
    applicationCategory: "FinanceApplication",
    operatingSystem,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };
}

export function buildSitewideJsonLd(
  baseUrl: string,
  operatingSystem: string = sitewideOperatingSystem(),
) {
  return [
    buildOrganizationJsonLd(baseUrl),
    buildWebsiteJsonLd(baseUrl),
    buildSoftwareApplicationJsonLd(baseUrl, operatingSystem),
  ] as const;
}
