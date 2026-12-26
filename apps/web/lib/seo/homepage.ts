import type { Metadata } from "next";

/**
 * Homepage document title, meta description, and H1 for Faroway v2:
 * Free Hotel Nights & Travel Card Calculator + First-Timer Asia Guides.
 *
 * Open Graph and Twitter are restated in full because Next.js replaces those
 * objects instead of deep-merging with the root layout.
 */
export const HOMEPAGE_TITLE =
  "Faroway — 2027 Travel Points Calculator, Free Hotel Nights & Asia Guides";

export const HOMEPAGE_DESCRIPTION =
  "Calculate free Hilton, Hyatt, and Marriott hotel nights from your monthly spend, compare 2027 travel credit cards, and read first-timer guides for China, Taiwan, and East Asia.";

export const HOMEPAGE_H1_LEAD = "Turn everyday spend into";
export const HOMEPAGE_H1_TAIL = "free hotel nights &";
export const HOMEPAGE_H1_EMPHASIS = "smarter Asia trips";

export function homepageH1Text(): string {
  return `${HOMEPAGE_H1_LEAD} ${HOMEPAGE_H1_TAIL} ${HOMEPAGE_H1_EMPHASIS}`;
}

const shareImage = {
  url: "/api/og",
  width: 1200,
  height: 630,
  alt: "Faroway — Travel Points Calculator & Asia Guides",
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
