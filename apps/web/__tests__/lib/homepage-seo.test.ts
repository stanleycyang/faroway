import { describe, expect, it } from "vitest";
import {
  HOMEPAGE_DESCRIPTION,
  HOMEPAGE_METADATA,
  HOMEPAGE_TITLE,
  homepageH1Text,
} from "@/lib/seo/homepage";

describe("homepage SEO copy", () => {
  it("uses the 2027 travel points & Asia guides homepage title", () => {
    expect(HOMEPAGE_TITLE).toBe(
      "Faroway — 2027 Travel Points Calculator, Free Hotel Nights & Asia Guides",
    );
  });

  it("describes free hotel nights, travel credit cards, and Asia guides cleanly", () => {
    expect(HOMEPAGE_DESCRIPTION).toContain("free Hilton, Hyatt, and Marriott");
    expect(HOMEPAGE_DESCRIPTION).toContain("China");
    expect(HOMEPAGE_DESCRIPTION.length).toBeGreaterThanOrEqual(130);
    expect(HOMEPAGE_DESCRIPTION.length).toBeLessThanOrEqual(180);
  });

  it("puts free hotel nights and Asia trips in the H1 without unverified timing claims", () => {
    expect(homepageH1Text()).toContain("free hotel nights");
    expect(homepageH1Text()).toContain("Asia trips");
    expect(HOMEPAGE_TITLE).not.toMatch(/60/);
    expect(HOMEPAGE_DESCRIPTION).not.toMatch(/60/);
    expect(homepageH1Text()).not.toMatch(/60/);
  });

  it("keeps the large share card and Open Graph image", () => {
    expect(HOMEPAGE_METADATA.twitter).toMatchObject({
      card: "summary_large_image",
      title: HOMEPAGE_TITLE,
      description: HOMEPAGE_DESCRIPTION,
      images: ["/api/og"],
    });
    expect(HOMEPAGE_METADATA.openGraph).toMatchObject({
      type: "website",
      locale: "en_US",
      siteName: "Faroway",
      title: HOMEPAGE_TITLE,
      description: HOMEPAGE_DESCRIPTION,
      images: [
        {
          url: "/api/og",
          width: 1200,
          height: 630,
          alt: "Faroway — Travel Points Calculator & Asia Guides",
        },
      ],
    });
  });
});
