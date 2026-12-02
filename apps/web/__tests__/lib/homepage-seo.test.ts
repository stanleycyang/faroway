import { describe, expect, it } from "vitest";
import {
  HOMEPAGE_DESCRIPTION,
  HOMEPAGE_METADATA,
  HOMEPAGE_TITLE,
  homepageH1Text,
} from "@/lib/seo/homepage";

describe("homepage SEO copy", () => {
  it("uses the exact homepage title", () => {
    expect(HOMEPAGE_TITLE).toBe(
      "Faroway - Free AI Trip Planner | Plan Your Trip in Minutes",
    );
  });

  it("describes an AI trip planner and an itinerary in about 150 characters", () => {
    expect(HOMEPAGE_DESCRIPTION).toContain("AI trip planner");
    expect(HOMEPAGE_DESCRIPTION.toLowerCase()).toContain("itinerary");
    expect(HOMEPAGE_DESCRIPTION.length).toBeGreaterThanOrEqual(140);
    expect(HOMEPAGE_DESCRIPTION.length).toBeLessThanOrEqual(165);
  });

  it("puts AI trip planner in the H1 and does not claim a 60-second plan", () => {
    expect(homepageH1Text()).toContain("AI trip planner");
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
          alt: "Faroway - Plan a Trip with AI",
        },
      ],
    });
  });
});
