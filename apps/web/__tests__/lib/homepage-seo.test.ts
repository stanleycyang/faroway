import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  HOMEPAGE_DESCRIPTION,
  HOMEPAGE_METADATA,
  HOMEPAGE_TITLE,
  homepageH1Text,
} from "@/lib/seo/homepage";
import {
  CALCULATOR_SOFTWARE_DESCRIPTION,
  CALCULATOR_SOFTWARE_NAME,
  SITEWIDE_JSONLD_DESCRIPTION,
  buildOrganizationJsonLd,
  buildSitewideJsonLd,
  buildSoftwareApplicationJsonLd,
  buildWebsiteJsonLd,
} from "@/lib/seo/sitewide-jsonld";

const BASE_URL = "https://www.faroway.ai";

function parseJsonLd(value: unknown) {
  return JSON.parse(JSON.stringify(value)) as Record<string, unknown>;
}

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

describe("sitewide JSON-LD", () => {
  it("reuses the homepage meta description and mentions the travel guides blog", () => {
    expect(SITEWIDE_JSONLD_DESCRIPTION.startsWith(HOMEPAGE_DESCRIPTION)).toBe(
      true,
    );
    expect(SITEWIDE_JSONLD_DESCRIPTION).toContain("travel guides");
    expect(SITEWIDE_JSONLD_DESCRIPTION).not.toMatch(
      /day-by-day itineraries|AI-powered travel planning/i,
    );
  });

  it("emits valid Organization, WebSite, and SoftwareApplication JSON-LD", () => {
    const [organization, website, software] =
      buildSitewideJsonLd(BASE_URL).map(parseJsonLd);

    expect(organization).toMatchObject({
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "Faroway",
      url: BASE_URL,
      description: SITEWIDE_JSONLD_DESCRIPTION,
    });
    expect(website).toMatchObject({
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "Faroway",
      url: BASE_URL,
      description: SITEWIDE_JSONLD_DESCRIPTION,
    });
    expect(software).toMatchObject({
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: CALCULATOR_SOFTWARE_NAME,
      url: `${BASE_URL}/calculator`,
      description: CALCULATOR_SOFTWARE_DESCRIPTION,
      applicationCategory: "FinanceApplication",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
    });
  });

  it("does not emit a SearchAction or the old trip-planner SoftwareApplication", () => {
    const website = parseJsonLd(buildWebsiteJsonLd(BASE_URL));
    const software = parseJsonLd(buildSoftwareApplicationJsonLd(BASE_URL));
    const serialized = JSON.stringify(buildSitewideJsonLd(BASE_URL));

    expect(website).not.toHaveProperty("potentialAction");
    expect(serialized).not.toContain("SearchAction");
    expect(serialized).not.toContain("/create");
    expect(serialized).not.toContain("TravelApplication");
    expect(software.url).toBe(`${BASE_URL}/calculator`);
  });

  it("keeps Organization publisher fields and a free SoftwareApplication offer", () => {
    expect(buildOrganizationJsonLd(BASE_URL)).toMatchObject({
      logo: `${BASE_URL}/icon.png`,
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer service",
        email: "support@faroway.ai",
      },
    });
    expect(
      buildSoftwareApplicationJsonLd(BASE_URL, "Web").operatingSystem,
    ).toBe("Web");
  });

  it("wires the root layout to the shared builders and leaves /calculator FAQPage-only", () => {
    const layoutSource = fs.readFileSync(
      path.resolve(process.cwd(), "app/layout.tsx"),
      "utf8",
    );
    const calculatorSource = fs.readFileSync(
      path.resolve(process.cwd(), "app/calculator/page.tsx"),
      "utf8",
    );

    expect(layoutSource).toContain("buildSitewideJsonLd");
    expect(layoutSource).not.toContain("SearchAction");
    expect(layoutSource).not.toContain(
      "AI-powered travel planning platform for personalized day-by-day itineraries",
    );
    expect(calculatorSource).toContain('"@type": "FAQPage"');
    expect(calculatorSource).not.toContain("SoftwareApplication");
  });
});
