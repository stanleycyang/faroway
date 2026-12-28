import { describe, expect, it, vi } from "vitest";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { metadata as createLayoutMetadata } from "@/app/create/layout";
import AboutPage from "@/app/(marketing)/about/page";
import SupportPage from "@/app/(marketing)/support/page";
import DisclosurePage from "@/app/(marketing)/disclosure/page";
import TermsOfServicePage from "@/app/(marketing)/terms/page";
import {
  AMEX_REQUIRED_DISCLAIMER,
  getIssuerDisclaimer,
  getPointsToolOffers,
  isCardPromotionsEnabled,
} from "@/lib/monetization/card-catalog";
import { finalizeAffiliateLink } from "@/lib/affiliates/types";

vi.mock("@/lib/blog", () => ({
  getAllSitemapPostMetas: vi.fn().mockResolvedValue([]),
  getAllCategories: vi.fn().mockResolvedValue([]),
  getAllClusterSlugs: vi.fn().mockReturnValue([]),
}));

vi.mock("@/lib/destination-guides", () => ({
  getGuideSlugs: vi.fn().mockReturnValue([]),
}));

vi.mock("@/lib/tools/cost-data", () => ({
  getAllCostProfiles: vi.fn().mockReturnValue([]),
}));

vi.mock("@/components/Footer", () => ({
  Footer: () => React.createElement("footer", null, "Mock Footer"),
}));

describe("Legal compliance & legacy trip-planner de-indexing", () => {
  it("disallows /create in robots.ts and sets noindex on /create layout", () => {
    const config = robots();
    const rules = Array.isArray(config.rules) ? config.rules : [config.rules];
    const wildcard = rules[0];
    const disallow = Array.isArray(wildcard?.disallow)
      ? wildcard.disallow
      : wildcard?.disallow
        ? [wildcard.disallow]
        : [];
    expect(disallow).toContain("/create");
    expect(createLayoutMetadata.robots).toMatchObject({
      index: false,
      follow: false,
    });
  });

  it("excludes /create from sitemap and retains core financial & legal pages", async () => {
    const entries = await sitemap();
    const urls = entries.map((e) => e.url);
    expect(urls.some((u) => u.endsWith("/create"))).toBe(false);
    expect(urls.some((u) => u.endsWith("/calculator"))).toBe(true);
    expect(urls.some((u) => u.endsWith("/disclosure"))).toBe(true);
    expect(urls.some((u) => u.endsWith("/privacy"))).toBe(true);
    expect(urls.some((u) => u.endsWith("/terms"))).toBe(true);
  });

  it("provides the required American Express disclaimer for Amex cards only", () => {
    expect(getIssuerDisclaimer("American Express")).toBe(
      AMEX_REQUIRED_DISCLAIMER,
    );
    expect(AMEX_REQUIRED_DISCLAIMER).toMatch(/Terms apply/i);
    expect(AMEX_REQUIRED_DISCLAIMER).toMatch(/American Express/i);
    expect(getIssuerDisclaimer("Chase")).toBeNull();
  });

  it("keeps /about and /support free of legacy /create trip-planner CTAs", () => {
    const aboutHtml = renderToStaticMarkup(React.createElement(AboutPage));
    const supportHtml = renderToStaticMarkup(React.createElement(SupportPage));
    expect(aboutHtml).not.toContain('href="/create"');
    expect(aboutHtml).not.toMatch(/AI trip planner/i);
    expect(supportHtml).not.toContain('href="/create"');
    expect(supportHtml).not.toMatch(/AI trip planner/i);
  });

  it("renders FTC, Not Financial Advice, and Amex disclosures on /disclosure and /terms", () => {
    const disclosureHtml = renderToStaticMarkup(
      React.createElement(DisclosurePage),
    );
    expect(disclosureHtml).toMatch(/Not Financial Advice/i);
    expect(disclosureHtml).toMatch(
      /financial, investment, legal, or tax advice/i,
    );
    expect(disclosureHtml).toMatch(/American Express/i);
    expect(disclosureHtml).toMatch(/Terms apply/i);
    expect(disclosureHtml).toMatch(/FTC/i);

    const termsHtml = renderToStaticMarkup(
      React.createElement(TermsOfServicePage),
    );
    expect(termsHtml).toMatch(/16 CFR Part 255/i);
    expect(termsHtml).toMatch(/Not Financial, Legal, or Tax Advice/i);
  });

  it("suppresses all card promotions by default and all travel affiliate links when FAROWAY_AFFILIATES_PAUSED=true", () => {
    expect(isCardPromotionsEnabled()).toBe(false);
    vi.stubEnv(
      "NEXT_PUBLIC_AFFILIATE_SEATS_AERO_URL",
      "https://seats.aero/r/test",
    );
    expect(getPointsToolOffers().every((t) => t.url === null)).toBe(true);

    vi.stubEnv("FAROWAY_AFFILIATES_PAUSED", "true");
    const paused = finalizeAffiliateLink({
      partner: "stay22",
      label: "Check rates on Stay22",
      vertical: "hotels",
      url: "https://www.stay22.com/allez/roam?aid=faroway&address=Tokyo",
      configured: true,
      isSearchFallback: false,
    });
    expect(paused.url).toBeNull();
    expect(paused.configured).toBe(false);
    vi.unstubAllEnvs();
  });
});
