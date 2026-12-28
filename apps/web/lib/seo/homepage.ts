import type { Metadata } from "next";

/**
 * Homepage document title, meta description, and H1 for Faroway:
 * Travel Credit Card CFO, Annual Fee Auditor & 2027 Points Calculator.
 *
 * Open Graph and Twitter are restated in full because Next.js replaces those
 * objects instead of deep-merging with the root layout.
 */
export const HOMEPAGE_TITLE =
  "Faroway — Travel Credit Card CFO, Annual Fee Auditor & 2027 Points Calculator";

export const HOMEPAGE_DESCRIPTION =
  "Audit your travel credit card annual fees, uncover unused statement credits, track 2027 elevated welcome bonuses, and calculate free Hilton, Hyatt, and Marriott hotel nights.";

export const HOMEPAGE_H1_LEAD = "Stop overpaying annual fees.";
export const HOMEPAGE_H1_TAIL = "Keep every";
export const HOMEPAGE_H1_EMPHASIS = "credit & free night.";

export function homepageH1Text(): string {
  return `${HOMEPAGE_H1_LEAD} ${HOMEPAGE_H1_TAIL} ${HOMEPAGE_H1_EMPHASIS}`;
}

const shareImage = {
  url: "/api/og",
  width: 1200,
  height: 630,
  alt: "Faroway — Travel Credit Card CFO & 2027 Points Calculator",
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
