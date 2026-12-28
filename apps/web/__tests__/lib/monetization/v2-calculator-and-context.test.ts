import { describe, expect, it } from "vitest";
import { isAllowedAffiliateUrl } from "@faroway/constants";
import {
  calculateCardMatches,
  isCardOfferCompliantSlug,
  parseCardOfferUrl,
  parseSafePublicHttpsUrl,
} from "@/lib/monetization/card-catalog";
import {
  BONUS_RADAR_2027,
  auditWallet,
  getDefaultCheckedCreditIds,
} from "@/lib/monetization/wallet-xray";
import { buildAiraloUrl } from "@/lib/affiliates/essentials";
import { extractBlogMonetizationContext } from "@/components/blog/blog-context";
import { splitArticleHtmlForMidInsert } from "@/lib/blog/split-html";

describe("v2 Travel Points Calculator, Compliance Guard & Asia Context", () => {
  it("calculates deterministic top 3 matches respecting annual fee cap and chain filter", () => {
    const { matches: hiltonNoFee, relaxedChainFilter } = calculateCardMatches({
      goal: "hotel_nights",
      preferredChain: "hilton",
      monthlyDining: 500,
      monthlyGroceries: 600,
      monthlyTravel: 300,
      monthlyOther: 1000,
      maxAnnualFee: 0,
    });
    expect(relaxedChainFilter).toBe(false);
    expect(hiltonNoFee.length).toBeGreaterThanOrEqual(1);
    expect(hiltonNoFee[0].card.id).toBe("hilton-no-fee");
    expect(hiltonNoFee[0].card.annualFee).toBe(0);
    expect(hiltonNoFee[0].estimatedFreeNights).toBeGreaterThanOrEqual(2);
    expect(hiltonNoFee[0].firstYearNetValueUsd).toBeGreaterThan(0);

    const { matches: loungeCards } = calculateCardMatches({
      goal: "lounge_perks",
      preferredChain: "any",
      monthlyDining: 600,
      monthlyGroceries: 500,
      monthlyTravel: 800,
      monthlyOther: 1500,
      maxAnnualFee: 1000,
    });
    expect(loungeCards).toHaveLength(3);
    expect(["amex-platinum", "venture-x"]).toContain(loungeCards[0].card.id);

    const { relaxedChainFilter: hyattZeroFeeRelaxed } = calculateCardMatches({
      goal: "hotel_nights",
      preferredChain: "hyatt",
      monthlyDining: 500,
      monthlyGroceries: 500,
      monthlyTravel: 200,
      monthlyOther: 500,
      maxAnnualFee: 0,
    });
    expect(hyattZeroFeeRelaxed).toBe(true);
  });

  it("handles zero, negative, or NaN spend honestly without awarding unearned welcome bonuses", () => {
    const { matches } = calculateCardMatches({
      goal: "hotel_nights",
      preferredChain: "hyatt",
      monthlyDining: -500,
      monthlyGroceries: Number.NaN,
      monthlyTravel: 0,
      monthlyOther: 0,
      maxAnnualFee: 150,
    });
    expect(matches.length).toBeGreaterThan(0);
    expect(matches[0].effectiveWelcomePoints).toBe(0);
    expect(matches[0].estimatedFreeNights).toBe(0);
    expect(matches[0].firstYearNetValueUsd).toBe(-matches[0].card.annualFee);
  });

  it("strictly blocks bank/card affiliate offers on manufactured-spending, velocity, and churning slugs", () => {
    expect(
      isCardOfferCompliantSlug("manufactured-spending-credit-cards-guide"),
    ).toBe(false);
    expect(
      isCardOfferCompliantSlug("credit-card-gift-card-purchase-strategy"),
    ).toBe(false);
    expect(
      isCardOfferCompliantSlug("credit-card-churning-guide-beginners"),
    ).toBe(false);
    expect(
      isCardOfferCompliantSlug("credit-card-velocity-rules-avoid-shutdown"),
    ).toBe(false);
    expect(isCardOfferCompliantSlug("chase-5-24-rule-guide")).toBe(false);

    expect(
      isCardOfferCompliantSlug("hilton-honors-credit-card-benefits-comparison"),
    ).toBe(true);
    expect(isCardOfferCompliantSlug("hotel-loyalty-programs-ranked")).toBe(
      true,
    );
  });

  it("extracts China Tier-2 cities without false-positive card detection on 'points of interest' or 'miles'", () => {
    const shenzhen = extractBlogMonetizationContext({
      slug: "where-to-stay-in-shenzhen-first-time-visitors",
      title: "Where to Stay in Shenzhen for First-Time Visitors",
      description:
        "Top points of interest just 5 miles from Futian and Pearl River Delta.",
      category: "Guides",
      tags: ["china", "shenzhen"],
    });
    expect(shenzhen.asiaCluster).toBe("china");
    expect(shenzhen.destinationLabel).toBe("Shenzhen");
    expect(shenzhen.country).toBe("China");
    expect(shenzhen.cardTopic).toBeNull();

    const hilton = extractBlogMonetizationContext({
      slug: "hilton-honors-credit-card-benefits-comparison",
      title: "Hilton Honors Credit Cards: Full Benefits Comparison Guide",
      description: "Compare Hilton Surpass and Aspire.",
      category: "Money",
      tags: ["credit-cards", "hilton"],
    });
    expect(hilton.isFinancialContent).toBe(true);
    expect(hilton.cardTopic).toBe("hilton");

    const chinaPayments = extractBlogMonetizationContext({
      slug: "alipay-wechat-pay-china-guide",
      title: "How to Use Alipay and WeChat Pay in China",
      description: "Link foreign Visa or Mastercard debit and credit cards.",
      category: "Money",
      tags: ["china", "payments"],
    });
    expect(chinaPayments.asiaCluster).toBe("china");
    expect(chinaPayments.cardTopic).toBeNull();

    const transitTokyo = extractBlogMonetizationContext({
      slug: "flying-via-china-to-tokyo-layover",
      title: "Flying via China to Tokyo: Transit & Layover Tips",
      description: "Best tips when landing in Tokyo after a Shanghai transfer.",
      category: "Guides",
      tags: ["tokyo", "japan"],
    });
    expect(transitTokyo.destinationLabel).toBe("Tokyo");
    expect(transitTokyo.country).toBe("Japan");
  });

  it("splits long article HTML cleanly before the 2nd h2 and never splits inside blockquotes", () => {
    const html =
      "<p>Intro paragraph one with lots of helpful detail.</p>".repeat(8) +
      "<h2>Section One</h2><p>Body text for section one.</p>" +
      "<h2>Section Two</h2>" +
      "<p>Detailed body text for section two and remaining guide content.</p>".repeat(
        18,
      );
    const { before, after } = splitArticleHtmlForMidInsert(html);
    expect(before.length).toBeGreaterThan(400);
    expect(after.startsWith("<h2>Section Two</h2>")).toBe(true);
    expect(before + after).toBe(html);

    const quoteHtml =
      "<p>First paragraph with plenty of intro context.</p>" +
      "<blockquote><p>Quoted line one inside blockquote.</p><p>Quoted line two inside blockquote.</p></blockquote>" +
      "<p>Second top-level paragraph.</p>" +
      "<p>Third top-level paragraph right before split.</p>" +
      "<p>Remaining article content that goes on for a long time to exceed length threshold.</p>".repeat(
        20,
      );
    const splitQuote = splitArticleHtmlForMidInsert(quoteHtml);
    expect(splitQuote.before).toContain("</blockquote>");
    expect(splitQuote.before + splitQuote.after).toBe(quoteHtml);
  });

  it("validates public HTTPS offer URLs strictly and resolves China/Laos Airalo eSIM slugs safely", () => {
    expect(parseSafePublicHttpsUrl("https://seats.aero/?ref=faroway")).toBe(
      "https://seats.aero/?ref=faroway",
    );
    expect(parseSafePublicHttpsUrl("javascript:alert(1)")).toBeNull();
    expect(parseSafePublicHttpsUrl("http://example.com")).toBeNull();
    expect(parseSafePublicHttpsUrl("https://user:pass@example.com")).toBeNull();
    expect(parseSafePublicHttpsUrl("https://localhost/test")).toBeNull();
    expect(parseSafePublicHttpsUrl("https://127.0.0.1/test")).toBeNull();
    expect(
      parseSafePublicHttpsUrl("https://example.com:8443/offer"),
    ).toBeNull();
    expect(parseSafePublicHttpsUrl("https://example.com./offer")).toBeNull();

    const prevRef = process.env.AIRALO_AFFILIATE_ID;
    process.env.AIRALO_AFFILIATE_ID = "test-ref";
    try {
      const chinaEsim = buildAiraloUrl({ countryOrDestination: "China" });
      expect(chinaEsim.url).toContain("china-esim");

      const vientianeEsim = buildAiraloUrl({
        countryOrDestination: "Vientiane, LA",
      });
      expect(vientianeEsim.url).toContain("laos-esim");

      const newOrleansEsim = buildAiraloUrl({
        countryOrDestination: "New Orleans, LA",
      });
      expect(newOrleansEsim.url).not.toContain("laos-esim");
    } finally {
      if (prevRef === undefined) delete process.env.AIRALO_AFFILIATE_ID;
      else process.env.AIRALO_AFFILIATE_ID = prevRef;
    }

    const tpTrip =
      "https://tp.media/r?marker=12345&p=4110&u=https%3A%2F%2Fwww.trip.com%2Fhotels%2Flist%3Fkeyword%3DShenzhen";
    expect(isAllowedAffiliateUrl(tpTrip)).toBe(true);
  });

  it("audits credit card annual fees honestly (Keep vs Optimize vs Cancel) and flags unused credits", () => {
    const defaultAudit = auditWallet({
      selectedCardIds: ["amex-platinum", "chase-sapphire-preferred"],
      checkedCreditIds: getDefaultCheckedCreditIds(),
      monthlyWalletSpendUsd: 2500,
    });
    expect(defaultAudit.cards).toHaveLength(2);
    expect(defaultAudit.totalAnnualFeesUsd).toBe(790);

    const plat = defaultAudit.cards.find((c) => c.card.id === "amex-platinum")!;
    expect(plat.verdict).toBe("cancel_or_downgrade");
    expect(plat.netAnnualValueUsd).toBeLessThan(0);
    expect(plat.unusedCreditsUsd).toBeGreaterThan(0);
    expect(plat.replacementCard?.id).toBe("venture-x");

    const csp = defaultAudit.cards.find(
      (c) => c.card.id === "chase-sapphire-preferred",
    )!;
    expect(csp.verdict).toBe("keep");
    expect(csp.netAnnualValueUsd).toBeGreaterThan(0);

    const emptyAudit = auditWallet({
      selectedCardIds: [],
      checkedCreditIds: [],
      monthlyWalletSpendUsd: 2000,
    });
    expect(emptyAudit.totalAnnualFeesUsd).toBe(0);
    expect(emptyAudit.walletScore).toBe(0);

    expect(BONUS_RADAR_2027.some((b) => b.status === "apply_now")).toBe(true);
    expect(BONUS_RADAR_2027.some((b) => b.status === "wait")).toBe(true);
  });

  it("never claims free hotel nights for Delta SkyMiles, detects Hyatt points slugs, and allowlists card offer hosts", () => {
    const { matches: deltaMatches } = calculateCardMatches({
      goal: "hotel_nights",
      preferredChain: "delta",
      monthlyDining: 500,
      monthlyGroceries: 500,
      monthlyTravel: 400,
      monthlyOther: 1000,
      maxAnnualFee: 1000,
    });
    expect(deltaMatches[0].card.id).toBe("delta-skymiles-gold");
    expect(deltaMatches[0].estimatedFreeNights).toBeNull();
    expect(deltaMatches[0].whyItFits).not.toMatch(/free hotel nights/i);

    const hyattGuide = extractBlogMonetizationContext({
      slug: "hyatt-points-best-redemptions-sweet-spots",
      title: "Hyatt Points Best Redemptions & Sweet Spots",
      description: "Top redemptions across Asia and Europe.",
      category: "Guides",
      tags: ["hyatt", "points"],
    });
    expect(hyattGuide.cardTopic).toBe("hyatt");

    expect(
      parseCardOfferUrl("https://creditcards.chase.com/rewards-credit-cards"),
    ).toBe("https://creditcards.chase.com/rewards-credit-cards");
    expect(parseCardOfferUrl("https://evil.example/apply")).toBeNull();

    const listHtml =
      "<p>Intro paragraph one.</p>" +
      "<ul><li><p>Item one inside list.</p></li><li><p>Item two inside list.</p></li><li><p>Item three inside list.</p></li></ul>" +
      "<p>Top level two.</p>" +
      "<p>Top level three.</p>" +
      "<p>Trailing detail paragraph to exceed minimum length.</p>".repeat(25);
    const splitList = splitArticleHtmlForMidInsert(listHtml);
    expect(splitList.before).toContain("</ul>");
    expect(splitList.before + splitList.after).toBe(listHtml);
  });
});
