/**
 * Pure client-safe 2027 travel credit card catalog, valuation calculator engine,
 * issuer compliance guardrails, and public URL helpers.
 * Zero server-only imports so Client Components stay clean and hydration-identical.
 */

export type CardChain = "hilton" | "marriott" | "hyatt" | "delta" | "flexible";
export type CalculatorGoal = "hotel_nights" | "flights" | "lounge_perks";
export type CardTopic =
  | "hilton"
  | "marriott"
  | "hyatt"
  | "amex"
  | "chase"
  | "delta"
  | "hotel_loyalty"
  | "general_cards";

export interface TravelCardOffer {
  id: string;
  name: string;
  issuer: "American Express" | "Chase" | "Capital One";
  chain: CardChain;
  annualFee: number;
  pointCurrency: string;
  centsPerPoint: number;
  typicalWelcomePoints: number;
  welcomeSpendRequirementUsd: number;
  welcomeBonusLabel: string;
  avgPointsPerNight: number;
  recurringPerkValueUsd: number;
  multipliers: {
    dining: number;
    groceries: number;
    travel: number;
    other: number;
  };
  bestFor: string;
  highlights: readonly string[];
  guideSlug: string;
  offerEnvVar: string;
  ratesAndFeesEnvVar?: string;
}

export const AMEX_REQUIRED_DISCLAIMER =
  "Terms apply to American Express benefits and offers. Enrollment may be required for select benefits.";

export function getIssuerDisclaimer(
  issuer: TravelCardOffer["issuer"],
): string | null {
  if (issuer === "American Express") return AMEX_REQUIRED_DISCLAIMER;
  return null;
}

export function parseSafePublicHttpsUrl(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed || /\s/.test(trimmed)) return null;
  for (let i = 0; i < trimmed.length; i++) {
    const code = trimmed.charCodeAt(i);
    if (code <= 0x1f || code === 0x7f) return null;
  }
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    if (
      parsed.protocol !== "https:" ||
      parsed.username ||
      parsed.password ||
      parsed.port ||
      !host ||
      host.endsWith(".") ||
      host === "localhost" ||
      host.endsWith(".localhost") ||
      host.endsWith(".local") ||
      /^\d{1,3}(?:\.\d{1,3}){3}$/.test(host) ||
      host.startsWith("[") ||
      !host.includes(".")
    ) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export const ALLOWED_CARD_OFFER_HOSTS: readonly string[] = [
  "americanexpress.com",
  "chase.com",
  "capitalone.com",
  "hilton.com",
  "hyatt.com",
  "marriott.com",
  "delta.com",
  "cardratings.com",
  "creditcards.com",
  "bankrate.com",
  "quinstreet.com",
  "cj.com",
  "anrdoezrs.net",
  "dpbolvw.net",
  "jdoqocy.com",
  "kqzyfj.com",
  "tkqlhce.com",
  "flexoffers.com",
  "impact.com",
  "sjv.io",
  "pxf.io",
  "evyy.net",
  "sovrn.co",
  "howl.me",
];

function hostMatchesAllowlist(
  hostname: string,
  allowedHosts: readonly string[],
): boolean {
  const lower = hostname.toLowerCase();
  return allowedHosts.some(
    (allowed) => lower === allowed || lower.endsWith(`.${allowed}`),
  );
}

/**
 * Validates that a configured affiliate or card-offer URL is a safe public HTTPS
 * URL whose hostname matches an explicit allowlist of partner/issuer domains.
 */
export function parseAllowedOfferUrl(
  raw: string | null | undefined,
  allowedHosts: readonly string[],
): string | null {
  const safe = parseSafePublicHttpsUrl(raw);
  if (!safe) return null;
  try {
    const parsed = new URL(safe);
    return hostMatchesAllowlist(parsed.hostname, allowedHosts) ? safe : null;
  } catch {
    return null;
  }
}

export function parseCardOfferUrl(raw?: string | null): string | null {
  return parseAllowedOfferUrl(raw, ALLOWED_CARD_OFFER_HOSTS);
}

export const TRAVEL_CARDS_2027: readonly TravelCardOffer[] = [
  {
    id: "hilton-surpass",
    name: "Hilton Honors American Express Surpass",
    issuer: "American Express",
    chain: "hilton",
    annualFee: 150,
    pointCurrency: "Hilton Honors",
    centsPerPoint: 0.6,
    typicalWelcomePoints: 130_000,
    welcomeSpendRequirementUsd: 3_000,
    welcomeBonusLabel: "~130,000 pts (typical range)",
    avgPointsPerNight: 45_000,
    recurringPerkValueUsd: 200,
    multipliers: { dining: 6, groceries: 6, travel: 12, other: 3 },
    bestFor: "Best overall Hilton earner for everyday dining & groceries",
    highlights: [
      "Automatic Hilton Gold status (daily food & beverage credit)",
      "Up to $200/yr in Hilton statement credits ($50/quarter)",
      "6x at U.S. restaurants, U.S. supermarkets & U.S. gas stations",
    ],
    guideSlug: "hilton-honors-credit-card-benefits-comparison",
    offerEnvVar: "NEXT_PUBLIC_CARD_OFFER_HILTON_SURPASS",
    ratesAndFeesEnvVar: "NEXT_PUBLIC_CARD_RATES_HILTON_SURPASS",
  },
  {
    id: "hilton-aspire",
    name: "Hilton Honors American Express Aspire",
    issuer: "American Express",
    chain: "hilton",
    annualFee: 550,
    pointCurrency: "Hilton Honors",
    centsPerPoint: 0.6,
    typicalWelcomePoints: 150_000,
    welcomeSpendRequirementUsd: 6_000,
    welcomeBonusLabel: "~150,000 pts + Free Night Reward",
    avgPointsPerNight: 55_000,
    recurringPerkValueUsd: 650,
    multipliers: { dining: 7, groceries: 3, travel: 14, other: 3 },
    bestFor:
      "Luxury Hilton stays with top-tier Diamond status & annual Free Night",
    highlights: [
      "1 uncapped Annual Free Night Reward (worth $400–$900+ at resorts)",
      "Automatic Hilton Diamond status + up to $400/yr Hilton resort credits",
      "Up to $200/yr flight credit ($50/quarter) + CLEAR Plus credit",
    ],
    guideSlug: "hilton-honors-credit-card-benefits-comparison",
    offerEnvVar: "NEXT_PUBLIC_CARD_OFFER_HILTON_ASPIRE",
    ratesAndFeesEnvVar: "NEXT_PUBLIC_CARD_RATES_HILTON_ASPIRE",
  },
  {
    id: "hilton-no-fee",
    name: "Hilton Honors American Express Card",
    issuer: "American Express",
    chain: "hilton",
    annualFee: 0,
    pointCurrency: "Hilton Honors",
    centsPerPoint: 0.6,
    typicalWelcomePoints: 80_000,
    welcomeSpendRequirementUsd: 2_000,
    welcomeBonusLabel: "~80,000 pts (typical range)",
    avgPointsPerNight: 40_000,
    recurringPerkValueUsd: 0,
    multipliers: { dining: 5, groceries: 5, travel: 7, other: 3 },
    bestFor: "Zero annual fee starter card for 2 free mid-tier Hilton nights",
    highlights: [
      "$0 annual fee with no foreign transaction fees",
      "5x at U.S. restaurants, U.S. supermarkets & U.S. gas stations",
      "Automatic Hilton Silver status (5th night free on award stays)",
    ],
    guideSlug: "hilton-honors-credit-card-benefits-comparison",
    offerEnvVar: "NEXT_PUBLIC_CARD_OFFER_HILTON_NO_FEE",
    ratesAndFeesEnvVar: "NEXT_PUBLIC_CARD_RATES_HILTON_NO_FEE",
  },
  {
    id: "world-of-hyatt",
    name: "World of Hyatt Credit Card",
    issuer: "Chase",
    chain: "hyatt",
    annualFee: 95,
    pointCurrency: "World of Hyatt",
    centsPerPoint: 1.8,
    typicalWelcomePoints: 60_000,
    welcomeSpendRequirementUsd: 3_000,
    welcomeBonusLabel: "Up to 60,000 pts (typical tier)",
    avgPointsPerNight: 15_000,
    recurringPerkValueUsd: 180,
    multipliers: { dining: 2, groceries: 1, travel: 4, other: 1 },
    bestFor: "Highest value-per-point hotel currency for free nights",
    highlights: [
      "Category 1–4 Free Night Award every account anniversary",
      "Fixed award chart starts as low as 5,000–15,000 pts/night",
      "Discoverist status + 5 qualifying night credits annually",
    ],
    guideSlug: "hyatt-points-best-redemptions-sweet-spots",
    offerEnvVar: "NEXT_PUBLIC_CARD_OFFER_WORLD_OF_HYATT",
  },
  {
    id: "marriott-boundless",
    name: "Marriott Bonvoy Boundless Credit Card",
    issuer: "Chase",
    chain: "marriott",
    annualFee: 95,
    pointCurrency: "Marriott Bonvoy",
    centsPerPoint: 0.8,
    typicalWelcomePoints: 100_000,
    welcomeSpendRequirementUsd: 3_000,
    welcomeBonusLabel: "~3–5 Free Night Awards / 100k pts",
    avgPointsPerNight: 35_000,
    recurringPerkValueUsd: 175,
    multipliers: { dining: 3, groceries: 3, travel: 6, other: 2 },
    bestFor:
      "Largest global hotel footprint with an easy anniversary free night",
    highlights: [
      "Annual 35,000-point Free Night Award every cardmember anniversary",
      "3x on first $6,000 combined spend at grocery stores, gas & dining",
      "15 Elite Night Credits each calendar year toward Silver/Gold",
    ],
    guideSlug: "marriott-bonvoy-credit-card-free-night-guide",
    offerEnvVar: "NEXT_PUBLIC_CARD_OFFER_MARRIOTT_BOUNDLESS",
  },
  {
    id: "chase-sapphire-preferred",
    name: "Chase Sapphire Preferred Card",
    issuer: "Chase",
    chain: "flexible",
    annualFee: 95,
    pointCurrency: "Chase Ultimate Rewards",
    centsPerPoint: 1.9,
    typicalWelcomePoints: 60_000,
    welcomeSpendRequirementUsd: 4_000,
    welcomeBonusLabel: "~60,000–75,000 pts (typical range)",
    avgPointsPerNight: 15_000,
    recurringPerkValueUsd: 50,
    multipliers: { dining: 3, groceries: 3, travel: 2, other: 1 },
    bestFor:
      "Best flexible starter card (1:1 transfer to Hyatt, United & Air France)",
    highlights: [
      "1:1 transfers to World of Hyatt, United, Southwest, Aeroplan & more",
      "$50 annual Chase Travel hotel credit + primary rental car CDW",
      "3x dining, online groceries, and select streaming services",
    ],
    guideSlug: "chase-travel-portal-vs-transfer-partners",
    offerEnvVar: "NEXT_PUBLIC_CARD_OFFER_CHASE_SAPPHIRE_PREFERRED",
  },
  {
    id: "amex-gold",
    name: "American Express Gold Card",
    issuer: "American Express",
    chain: "flexible",
    annualFee: 325,
    pointCurrency: "Membership Rewards",
    centsPerPoint: 1.8,
    typicalWelcomePoints: 60_000,
    welcomeSpendRequirementUsd: 6_000,
    welcomeBonusLabel: "~60,000–90,000 pts (typical range)",
    avgPointsPerNight: 25_000,
    recurringPerkValueUsd: 240,
    multipliers: { dining: 4, groceries: 4, travel: 3, other: 1 },
    bestFor: "Powerhouse earner for high dining & supermarket spenders",
    highlights: [
      "4x at restaurants worldwide and U.S. supermarkets (up to annual caps)",
      "Up to $120 Uber Cash + $120 dining credit + Resy credits (enrollment req.)",
      "Transfers to ANA, Aeroplan, Air France/KLM, Singapore & Hilton",
    ],
    guideSlug: "amex-gold-card-complete-guide-rewards-benefits",
    offerEnvVar: "NEXT_PUBLIC_CARD_OFFER_AMEX_GOLD",
    ratesAndFeesEnvVar: "NEXT_PUBLIC_CARD_RATES_AMEX_GOLD",
  },
  {
    id: "amex-platinum",
    name: "The Platinum Card from American Express",
    issuer: "American Express",
    chain: "flexible",
    annualFee: 695,
    pointCurrency: "Membership Rewards",
    centsPerPoint: 1.8,
    typicalWelcomePoints: 80_000,
    welcomeSpendRequirementUsd: 8_000,
    welcomeBonusLabel: "~80,000–125,000 pts (typical range)",
    avgPointsPerNight: 25_000,
    recurringPerkValueUsd: 700,
    multipliers: { dining: 1, groceries: 1, travel: 5, other: 1 },
    bestFor: "Best airport lounge access + Fine Hotels + Resorts luxury stays",
    highlights: [
      "Centurion Lounge, Priority Pass & Delta Sky Club access (terms apply)",
      "Fine Hotels + Resorts ($200 credit, daily breakfast, 4pm late checkout)",
      "Up to $240 digital entertainment credit + $200 Uber + $200 airline fee",
    ],
    guideSlug: "fine-hotels-resorts-amex-platinum-guide",
    offerEnvVar: "NEXT_PUBLIC_CARD_OFFER_AMEX_PLATINUM",
    ratesAndFeesEnvVar: "NEXT_PUBLIC_CARD_RATES_AMEX_PLATINUM",
  },
  {
    id: "venture-x",
    name: "Capital One Venture X Rewards Credit Card",
    issuer: "Capital One",
    chain: "flexible",
    annualFee: 395,
    pointCurrency: "Capital One Miles",
    centsPerPoint: 1.6,
    typicalWelcomePoints: 75_000,
    welcomeSpendRequirementUsd: 4_000,
    welcomeBonusLabel: "~75,000 miles (typical range)",
    avgPointsPerNight: 25_000,
    recurringPerkValueUsd: 400,
    multipliers: { dining: 2, groceries: 2, travel: 5, other: 2 },
    bestFor:
      "Simplest premium lounge card — credits effectively offset the fee",
    highlights: [
      "$300 annual Capital One Travel credit + 10,000 anniversary bonus miles",
      "Capital One Lounges & Priority Pass lounge access",
      "Flat 2x miles on every single purchase with zero category tracking",
    ],
    guideSlug: "best-credit-cards-airport-lounge-access",
    offerEnvVar: "NEXT_PUBLIC_CARD_OFFER_VENTURE_X",
  },
  {
    id: "delta-skymiles-gold",
    name: "Delta SkyMiles Gold American Express Card",
    issuer: "American Express",
    chain: "delta",
    annualFee: 150,
    pointCurrency: "Delta SkyMiles",
    centsPerPoint: 1.2,
    typicalWelcomePoints: 50_000,
    welcomeSpendRequirementUsd: 2_000,
    welcomeBonusLabel: "~50,000–70,000 miles (typical range)",
    avgPointsPerNight: 25_000,
    recurringPerkValueUsd: 140,
    multipliers: { dining: 2, groceries: 2, travel: 2, other: 1 },
    bestFor:
      "Frequent Delta flyers wanting free checked bags & 15% off award flights",
    highlights: [
      "TakeOff 15: 15% off award flights booked with SkyMiles on Delta",
      "First checked bag free on Delta flights for you + up to 8 companions",
      "$100 Delta Stays credit annually + $0 intro annual fee first year (often)",
    ],
    guideSlug: "delta-skymiles-credit-card-best-choice",
    offerEnvVar: "NEXT_PUBLIC_CARD_OFFER_DELTA_GOLD",
    ratesAndFeesEnvVar: "NEXT_PUBLIC_CARD_RATES_DELTA_GOLD",
  },
];

/**
 * Strictly blocks bank/credit-card affiliate offers on manufactured spending,
 * gift-card churning, or velocity posts to stay 100% compliant with
 * CardRatings, FlexOffers, CJ, and bank issuer policies.
 */
const DISALLOWED_CARD_OFFER_SLUG_PATTERN =
  /manufactured-spending|gift-card-purchase|churning|velocity-rules?|plastiq|5-24-rule/i;

export function isCardOfferCompliantSlug(slug: string): boolean {
  return !DISALLOWED_CARD_OFFER_SLUG_PATTERN.test(slug);
}

export interface CalculatorInput {
  goal: CalculatorGoal;
  preferredChain: "any" | CardChain;
  monthlyDining: number;
  monthlyGroceries: number;
  monthlyTravel: number;
  monthlyOther: number;
  maxAnnualFee: 0 | 150 | 1000;
  includeWelcomeBonus?: boolean;
}

export interface CardMatchResult {
  card: TravelCardOffer;
  annualSpendPoints: number;
  effectiveWelcomePoints: number;
  meetsWelcomeSpendThreshold: boolean;
  totalFirstYearPoints: number;
  estimatedFreeNights: number | null;
  spendEarnValueUsd: number;
  welcomeBonusValueUsd: number;
  conservativePerksValueUsd: number;
  estimatedPointsValueUsd: number;
  firstYearNetValueUsd: number;
  ongoingAnnualNetValueUsd: number;
  whyItFits: string;
}

export const MAX_MONTHLY_CATEGORY_SPEND = 25_000;

export function sanitizeSpend(value: number): number {
  if (!Number.isFinite(value) || value < 0) return 0;
  return Math.min(Math.round(value), MAX_MONTHLY_CATEGORY_SPEND);
}

export function calculateCardMatches(input: CalculatorInput): {
  matches: CardMatchResult[];
  relaxedChainFilter: boolean;
} {
  const dining = sanitizeSpend(input.monthlyDining);
  const groceries = sanitizeSpend(input.monthlyGroceries);
  const travel = sanitizeSpend(input.monthlyTravel);
  const other = sanitizeSpend(input.monthlyOther);
  const totalMonthlySpend = dining + groceries + travel + other;
  const threeMonthSpend = totalMonthlySpend * 3;
  const includeWelcomeBonus = input.includeWelcomeBonus ?? true;

  const filtered = TRAVEL_CARDS_2027.filter((card) => {
    if (card.annualFee > input.maxAnnualFee) return false;
    if (input.preferredChain !== "any" && card.chain !== input.preferredChain) {
      return false;
    }
    return true;
  });

  const relaxedChainFilter =
    filtered.length === 0 && input.preferredChain !== "any";
  const pool =
    filtered.length > 0
      ? filtered
      : TRAVEL_CARDS_2027.filter((c) => c.annualFee <= input.maxAnnualFee);

  const scored = pool.map((card) => {
    const annualSpendPoints = Math.round(
      12 *
        (dining * card.multipliers.dining +
          groceries * card.multipliers.groceries +
          travel * card.multipliers.travel +
          other * card.multipliers.other),
    );
    const meetsWelcomeSpendThreshold =
      threeMonthSpend >= card.welcomeSpendRequirementUsd;
    const effectiveWelcomePoints =
      includeWelcomeBonus && meetsWelcomeSpendThreshold
        ? card.typicalWelcomePoints
        : 0;
    const totalFirstYearPoints = annualSpendPoints + effectiveWelcomePoints;
    const spendEarnValueUsd = Math.round(
      (annualSpendPoints * card.centsPerPoint) / 100,
    );
    const welcomeBonusValueUsd = Math.round(
      (effectiveWelcomePoints * card.centsPerPoint) / 100,
    );
    const estimatedPointsValueUsd = spendEarnValueUsd + welcomeBonusValueUsd;

    // Conservative 60% haircut on recurring perk credits (0 when user models $0 spend)
    const conservativePerksValueUsd =
      totalMonthlySpend > 0 ? Math.round(card.recurringPerkValueUsd * 0.6) : 0;
    const firstYearNetValueUsd =
      estimatedPointsValueUsd + conservativePerksValueUsd - card.annualFee;
    const ongoingAnnualNetValueUsd =
      spendEarnValueUsd + conservativePerksValueUsd - card.annualFee;

    const estimatedFreeNights =
      card.chain === "delta"
        ? null
        : totalFirstYearPoints === 0
          ? 0
          : Math.round((totalFirstYearPoints / card.avgPointsPerNight) * 10) /
            10;

    let goalBonus = 0;
    if (input.goal === "hotel_nights" && card.chain !== "delta") {
      goalBonus += card.chain === "flexible" ? 120 : 220;
    } else if (
      input.goal === "flights" &&
      (card.chain === "flexible" || card.chain === "delta")
    ) {
      goalBonus += 250;
    } else if (
      input.goal === "lounge_perks" &&
      (card.id === "amex-platinum" || card.id === "venture-x")
    ) {
      goalBonus += 350;
    }

    const whyItFits =
      totalMonthlySpend === 0
        ? "Enter monthly spend above $0 to model earned points and welcome-offer eligibility."
        : !meetsWelcomeSpendThreshold && includeWelcomeBonus
          ? `Requires ~$${card.welcomeSpendRequirementUsd.toLocaleString("en-US")} in 3-month spend for welcome offer (showing ongoing earn only).`
          : input.goal === "hotel_nights" && estimatedFreeNights !== null
            ? `Unlocks ~${estimatedFreeNights} free hotel nights in Year 1 based on your spend.`
            : input.goal === "flights" &&
                (card.chain === "flexible" || card.chain === "delta")
              ? `Generates ~${totalFirstYearPoints.toLocaleString("en-US")} ${card.pointCurrency} in Year 1 for flights & transfers.`
              : `Generates ~${totalFirstYearPoints.toLocaleString("en-US")} ${card.pointCurrency} in Year 1 based on your spend.`;

    return {
      score: firstYearNetValueUsd + goalBonus,
      result: {
        card,
        annualSpendPoints,
        effectiveWelcomePoints,
        meetsWelcomeSpendThreshold,
        totalFirstYearPoints,
        estimatedFreeNights,
        spendEarnValueUsd,
        welcomeBonusValueUsd,
        conservativePerksValueUsd,
        estimatedPointsValueUsd,
        firstYearNetValueUsd,
        ongoingAnnualNetValueUsd,
        whyItFits,
      },
    };
  });

  scored.sort((a, b) => b.score - a.score);
  return {
    matches: scored.slice(0, 3).map((item) => item.result),
    relaxedChainFilter,
  };
}

export function getCardsForBlogTopic(topic: CardTopic): TravelCardOffer[] {
  switch (topic) {
    case "hilton":
      return TRAVEL_CARDS_2027.filter((c) => c.chain === "hilton");
    case "marriott":
      return TRAVEL_CARDS_2027.filter(
        (c) => c.chain === "marriott" || c.id === "chase-sapphire-preferred",
      );
    case "hyatt":
      return TRAVEL_CARDS_2027.filter(
        (c) => c.chain === "hyatt" || c.id === "chase-sapphire-preferred",
      );
    case "amex":
      return TRAVEL_CARDS_2027.filter((c) =>
        ["amex-gold", "amex-platinum", "hilton-surpass"].includes(c.id),
      );
    case "chase":
      return TRAVEL_CARDS_2027.filter((c) => c.issuer === "Chase");
    case "delta":
      return TRAVEL_CARDS_2027.filter((c) =>
        ["delta-skymiles-gold", "amex-platinum", "amex-gold"].includes(c.id),
      );
    case "hotel_loyalty":
      return TRAVEL_CARDS_2027.filter((c) =>
        ["hilton-surpass", "world-of-hyatt", "marriott-boundless"].includes(
          c.id,
        ),
      );
    default:
      return TRAVEL_CARDS_2027.filter((c) =>
        ["chase-sapphire-preferred", "hilton-surpass", "venture-x"].includes(
          c.id,
        ),
      );
  }
}

export interface PointsToolOffer {
  id: string;
  name: string;
  tagline: string;
  bestFor: string;
  url: string | null;
  isAffiliate: boolean;
}

/**
 * Master opt-in switch for credit card & companion tool affiliate links.
 * Defaults to false so zero promotional links render until explicitly enabled.
 */
export function isCardPromotionsEnabled(): boolean {
  return process.env.NEXT_PUBLIC_CARD_PROMOTIONS_ENABLED === "true";
}

/**
 * Client-safe points companion tools (reads only validated NEXT_PUBLIC_* env vars
 * so SSR and client hydration always produce identical HTML).
 */
export function getPointsToolOffers(): PointsToolOffer[] {
  const promotionsEnabled = isCardPromotionsEnabled();
  const seatsUrl = promotionsEnabled
    ? parseAllowedOfferUrl(process.env.NEXT_PUBLIC_AFFILIATE_SEATS_AERO_URL, [
        "seats.aero",
      ])
    : null;
  const cardPointersUrl = promotionsEnabled
    ? parseAllowedOfferUrl(process.env.NEXT_PUBLIC_AFFILIATE_CARDPOINTERS_URL, [
        "cardpointers.com",
      ])
    : null;
  const pointMeUrl = promotionsEnabled
    ? parseAllowedOfferUrl(process.env.NEXT_PUBLIC_AFFILIATE_POINTME_URL, [
        "point.me",
      ])
    : null;
  const wiseUrl = promotionsEnabled
    ? parseAllowedOfferUrl(process.env.NEXT_PUBLIC_AFFILIATE_WISE_URL, [
        "wise.com",
        "wise.prf.hn",
      ])
    : null;

  return [
    {
      id: "seats-aero",
      name: "Seats.aero",
      tagline: "Instant award flight availability across 20+ airline programs",
      bestFor: "Finding business-class & Asia/Europe saver seats fast",
      url: seatsUrl,
      isAffiliate: Boolean(seatsUrl),
    },
    {
      id: "cardpointers",
      name: "CardPointers",
      tagline: "Auto-adds Amex/Chase offers & tracks monthly statement credits",
      bestFor: "Never forgetting $200+ in annual card credits",
      url: cardPointersUrl,
      isAffiliate: Boolean(cardPointersUrl),
    },
    {
      id: "point-me",
      name: "Point.me",
      tagline: "Step-by-step points transfer & booking search engine",
      bestFor: "Beginners turning Chase/Amex points into flights",
      url: pointMeUrl,
      isAffiliate: Boolean(pointMeUrl),
    },
    {
      id: "wise",
      name: "Wise Travel Card",
      tagline:
        "Real mid-market FX rates in 40+ currencies with zero hidden markup",
      bestFor: "Foreign ATM withdrawals & linking international spend",
      url: wiseUrl,
      isAffiliate: Boolean(wiseUrl),
    },
  ];
}
