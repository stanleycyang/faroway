import type { Metadata } from "next";

/**
 * Homepage document title, meta description, and H1.
 * "Free" matches the product: generating an itinerary requires a free account
 * and is not a paid planner. Timing stays "in minutes", which is the claim
 * the homepage already makes ("Usually a few minutes").
 *
 * Open Graph and Twitter are restated in full. Next.js replaces those objects
 * instead of merging them, so a partial override would drop the large card
 * and share image inherited from the root layout.
 */
export const HOMEPAGE_TITLE =
  "Faroway - Free AI Trip Planner | Plan Your Trip in Minutes";

export const HOMEPAGE_DESCRIPTION =
  "Faroway is a free AI trip planner that builds a personalized day-by-day itinerary in minutes, with places to stay, eat, and explore. A free account saves it.";

export const HOMEPAGE_H1_LEAD = "Your AI trip planner,";
export const HOMEPAGE_H1_TAIL = "planned around";
export const HOMEPAGE_H1_EMPHASIS = "your style";

export function homepageH1Text(): string {
  return `${HOMEPAGE_H1_LEAD} ${HOMEPAGE_H1_TAIL} ${HOMEPAGE_H1_EMPHASIS}`;
}

const shareImage = {
  url: "/api/og",
  width: 1200,
  height: 630,
  alt: "Faroway - Plan a Trip with AI",
} as const;

export const HOMEPAGE_METADATA = {
  title: { absolute: HOMEPAGE_TITLE },
  description: HOMEPAGE_DESCRIPTION,
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "Faroway",
    title: HOMEPAGE_TITLE,
    description: HOMEPAGE_DESCRIPTION,
    images: [shareImage],
  },
  twitter: {
    card: "summary_large_image",
    title: HOMEPAGE_TITLE,
    description: HOMEPAGE_DESCRIPTION,
    images: [shareImage.url],
  },
} satisfies Metadata;
