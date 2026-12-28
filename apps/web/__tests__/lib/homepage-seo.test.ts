import { describe, expect, it } from "vitest";
import {
  HOMEPAGE_DESCRIPTION,
  HOMEPAGE_METADATA,
  HOMEPAGE_TITLE,
  homepageH1Text,
} from "@/lib/seo/homepage";

describe("homepage SEO copy", () => {
  it("uses the 2027 travel credit card CFO homepage title", () => {
    expect(HOMEPAGE_TITLE).toBe(
      "Faroway — Travel Credit Card CFO, Annual Fee Auditor & 2027 Points Calculator",
    );
  });

  it("describes annual fee audits, statement credits, welcome bonuses, and free hotel nights cleanly", () => {
    expect(HOMEPAGE_DESCRIPTION).toContain("annual fees");
    expect(HOMEPAGE_DESCRIPTION).toContain("free Hilton, Hyatt, and Marriott");
    expect(HOMEPAGE_DESCRIPTION.length).toBeGreaterThanOrEqual(130);
    expect(HOMEPAGE_DESCRIPTION.length).toBeLessThanOrEqual(185);
  });

  it("puts annual fees, credits, and free nights in the H1 without unverified timing claims", () => {
    expect(homepageH1Text()).toContain("annual fees");
    expect(homepageH1Text()).toContain("free night");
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
          alt: "Faroway — Travel Credit Card CFO & 2027 Points Calculator",
        },
      ],
    });
  });
});
