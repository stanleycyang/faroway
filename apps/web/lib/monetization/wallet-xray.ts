/**
 * Pure client-safe Wallet X-Ray ("Keep, Downgrade, or Cancel?") Annual Fee Auditor
 * and 2027 Apply-Now-vs-Wait Welcome Bonus Radar.
 *
 * All calculations are deterministic, conservative, and zero-hallucination.
 */

import {
  TRAVEL_CARDS_2027,
  sanitizeSpend,
  type TravelCardOffer,
} from "./card-catalog";

export type CreditCadence = "monthly" | "quarterly" | "semiannual" | "annual";

export interface CardStatementCredit {
  id: string;
  label: string;
  cadence: CreditCadence;
  annualFaceValueUsd: number;
  note: string;
  /** Whether a typical cardholder actually remembers to use this credit */
  commonlyUsed: boolean;
}

export interface AuditableCard {
  id: string;
  name: string;
  shortName: string;
  issuer: "American Express" | "Chase" | "Capital One";
  annualFee: number;
  pointCurrency: string;
  centsPerPoint: number;
  /** Blended ongoing points per $1 for a cardholder using this card intentionally */
  blendedMultiplier: number;
  credits: readonly CardStatementCredit[];
  downgradePath: string;
  replacementCardId: string;
  guideSlug: string;
  offerEnvVar: string;
  ratesAndFeesEnvVar?: string;
}

export const AUDITABLE_CARDS_2027: readonly AuditableCard[] = [
  {
    id: "amex-platinum",
    name: "The Platinum Card from American Express",
    shortName: "Amex Platinum",
    issuer: "American Express",
    annualFee: 695,
    pointCurrency: "Membership Rewards",
    centsPerPoint: 1.8,
    blendedMultiplier: 1.6,
    credits: [
      {
        id: "amex-plat-uber",
        label: "Uber Cash ($15/mo + $20 Dec)",
        cadence: "monthly",
        annualFaceValueUsd: 200,
        note: "Use-it-or-lose-it monthly Uber/Uber Eats balance",
        commonlyUsed: true,
      },
      {
        id: "amex-plat-digital",
        label: "Digital Entertainment Credit ($20/mo)",
        cadence: "monthly",
        annualFaceValueUsd: 240,
        note: "Disney+, Hulu, ESPN+, NYT, WSJ, Peacock (enrollment req.)",
        commonlyUsed: true,
      },
      {
        id: "amex-plat-airline",
        label: "Airline Fee Credit (1 selected airline)",
        cadence: "annual",
        annualFaceValueUsd: 200,
        note: "Seat fees, bags & incidentals—not airfare",
        commonlyUsed: false,
      },
      {
        id: "amex-plat-fhr",
        label: "Fine Hotels + Resorts / Hotel Collection",
        cadence: "annual",
        annualFaceValueUsd: 200,
        note: "Prepaid Amex Travel luxury booking credit",
        commonlyUsed: false,
      },
      {
        id: "amex-plat-clear",
        label: "CLEAR Plus Membership Credit",
        cadence: "annual",
        annualFaceValueUsd: 199,
        note: "Airport security lane membership",
        commonlyUsed: false,
      },
      {
        id: "amex-plat-saks",
        label: "Saks Fifth Avenue ($50 Jan–Jun + $50 Jul–Dec)",
        cadence: "semiannual",
        annualFaceValueUsd: 100,
        note: "Frequently forgotten semi-annual retail credit",
        commonlyUsed: false,
      },
    ],
    downgradePath:
      "Ask retention chat for a points offer, or downgrade to Amex Green ($150) / cancel after year 1 if credits feel like homework.",
    replacementCardId: "venture-x",
    guideSlug: "fine-hotels-resorts-amex-platinum-guide",
    offerEnvVar: "NEXT_PUBLIC_CARD_OFFER_AMEX_PLATINUM",
  },
  {
    id: "chase-sapphire-reserve",
    name: "Chase Sapphire Reserve",
    shortName: "Sapphire Reserve",
    issuer: "Chase",
    annualFee: 550,
    pointCurrency: "Chase Ultimate Rewards",
    centsPerPoint: 1.9,
    blendedMultiplier: 2.3,
    credits: [
      {
        id: "csr-travel",
        label: "Annual Travel Credit (automatic)",
        cadence: "annual",
        annualFaceValueUsd: 300,
        note: "Auto-triggers on flights, hotels, parking, tolls & rideshare",
        commonlyUsed: true,
      },
      {
        id: "csr-doordash",
        label: "DoorDash DashPass + Monthly Promos",
        cadence: "monthly",
        annualFaceValueUsd: 120,
        note: "Requires monthly activation and eligible grocery/non-restaurant orders",
        commonlyUsed: false,
      },
      {
        id: "csr-lyft",
        label: "Lyft Pink All Access / Bonus Value",
        cadence: "annual",
        annualFaceValueUsd: 100,
        note: "Only valuable if you regularly pay for Lyft rides or bikes",
        commonlyUsed: false,
      },
    ],
    downgradePath:
      "Product change to Chase Sapphire Preferred ($95) or Chase Freedom Unlimited ($0) to preserve your credit history and UR points.",
    replacementCardId: "chase-sapphire-preferred",
    guideSlug: "chase-travel-portal-vs-transfer-partners",
    offerEnvVar: "NEXT_PUBLIC_CARD_OFFER_CHASE_SAPPHIRE_RESERVE",
  },
  {
    id: "venture-x",
    name: "Capital One Venture X Rewards",
    shortName: "Venture X",
    issuer: "Capital One",
    annualFee: 395,
    pointCurrency: "Capital One Miles",
    centsPerPoint: 1.6,
    blendedMultiplier: 2.2,
    credits: [
      {
        id: "vx-travel",
        label: "Annual Capital One Travel Portal Credit",
        cadence: "annual",
        annualFaceValueUsd: 300,
        note: "Must book at least one flight, hotel, or rental via Capital One Travel",
        commonlyUsed: true,
      },
      {
        id: "vx-anniversary",
        label: "10,000 Anniversary Bonus Miles",
        cadence: "annual",
        annualFaceValueUsd: 160,
        note: "Automatic every cardmember anniversary (valued at 1.6¢/pt)",
        commonlyUsed: true,
      },
    ],
    downgradePath:
      "If you never book through Capital One Travel, downgrade to Capital One VentureOne ($0) to keep miles active.",
    replacementCardId: "chase-sapphire-preferred",
    guideSlug: "best-credit-cards-airport-lounge-access",
    offerEnvVar: "NEXT_PUBLIC_CARD_OFFER_VENTURE_X",
  },
  {
    id: "amex-gold",
    name: "American Express Gold Card",
    shortName: "Amex Gold",
    issuer: "American Express",
    annualFee: 325,
    pointCurrency: "Membership Rewards",
    centsPerPoint: 1.8,
    blendedMultiplier: 3.1,
    credits: [
      {
        id: "gold-uber",
        label: "Uber Cash ($10/mo)",
        cadence: "monthly",
        annualFaceValueUsd: 120,
        note: "Expires end of every month if unused",
        commonlyUsed: true,
      },
      {
        id: "gold-dining",
        label: "Dining Credit ($10/mo: Grubhub, Five Guys, Cheesecake Factory)",
        cadence: "monthly",
        annualFaceValueUsd: 120,
        note: "Enrollment required; easy to miss monthly window",
        commonlyUsed: false,
      },
      {
        id: "gold-resy",
        label: "Resy Dining Credit ($50 Jan–Jun + $50 Jul–Dec)",
        cadence: "semiannual",
        annualFaceValueUsd: 100,
        note: "Applies at U.S. Resy restaurants after enrollment",
        commonlyUsed: false,
      },
      {
        id: "gold-dunkin",
        label: "Dunkin' Credit ($7/mo)",
        cadence: "monthly",
        annualFaceValueUsd: 84,
        note: "Only counts if you naturally visit Dunkin'",
        commonlyUsed: false,
      },
    ],
    downgradePath:
      "Open a no-fee Amex Blue Business Plus (0 fee) to park Membership Rewards points before cancelling Amex Gold.",
    replacementCardId: "chase-sapphire-preferred",
    guideSlug: "amex-gold-card-complete-guide-rewards-benefits",
    offerEnvVar: "NEXT_PUBLIC_CARD_OFFER_AMEX_GOLD",
  },
  {
    id: "hilton-aspire",
    name: "Hilton Honors American Express Aspire",
    shortName: "Hilton Aspire",
    issuer: "American Express",
    annualFee: 550,
    pointCurrency: "Hilton Honors",
    centsPerPoint: 0.6,
    blendedMultiplier: 5.0,
    credits: [
      {
        id: "aspire-fna",
        label: "Annual Uncapped Free Night Reward",
        cadence: "annual",
        annualFaceValueUsd: 400,
        note: "Conservatively valued at $400 (can exceed $800 at luxury resorts)",
        commonlyUsed: true,
      },
      {
        id: "aspire-resort",
        label: "Hilton Resort Credit ($200 Jan–Jun + $200 Jul–Dec)",
        cadence: "semiannual",
        annualFaceValueUsd: 400,
        note: "Only triggers at participating Hilton Resort properties",
        commonlyUsed: false,
      },
      {
        id: "aspire-flight",
        label: "Flight Credit ($50/quarter)",
        cadence: "quarterly",
        annualFaceValueUsd: 200,
        note: "Direct airline purchases every calendar quarter",
        commonlyUsed: false,
      },
      {
        id: "aspire-clear",
        label: "CLEAR Plus Credit",
        cadence: "annual",
        annualFaceValueUsd: 199,
        note: "Skip if you already get CLEAR via Amex Platinum",
        commonlyUsed: false,
      },
    ],
    downgradePath:
      "Downgrade to Hilton Honors Surpass ($150) or Hilton Honors No-Fee ($0) to keep your Hilton points and credit line open.",
    replacementCardId: "hilton-surpass",
    guideSlug: "hilton-honors-credit-card-benefits-comparison",
    offerEnvVar: "NEXT_PUBLIC_CARD_OFFER_HILTON_ASPIRE",
  },
  {
    id: "marriott-brilliant",
    name: "Marriott Bonvoy Brilliant American Express",
    shortName: "Bonvoy Brilliant",
    issuer: "American Express",
    annualFee: 650,
    pointCurrency: "Marriott Bonvoy",
    centsPerPoint: 0.8,
    blendedMultiplier: 3.0,
    credits: [
      {
        id: "brilliant-dining",
        label: "Worldwide Dining Credit ($25/mo)",
        cadence: "monthly",
        annualFaceValueUsd: 300,
        note: "Auto-triggers at restaurants worldwide every month",
        commonlyUsed: true,
      },
      {
        id: "brilliant-fna",
        label: "Annual 85,000-pt Free Night Award",
        cadence: "annual",
        annualFaceValueUsd: 450,
        note: "High value only if you actually redeem before 12-month expiration",
        commonlyUsed: false,
      },
    ],
    downgradePath:
      "Downgrade to Marriott Bonvoy Bevy ($250) or switch to Chase Marriott Bonvoy Boundless ($95) for a cheaper anniversary night.",
    replacementCardId: "marriott-boundless",
    guideSlug: "marriott-bonvoy-credit-card-free-night-guide",
    offerEnvVar: "NEXT_PUBLIC_CARD_OFFER_MARRIOTT_BRILLIANT",
  },
  {
    id: "hilton-surpass",
    name: "Hilton Honors American Express Surpass",
    shortName: "Hilton Surpass",
    issuer: "American Express",
    annualFee: 150,
    pointCurrency: "Hilton Honors",
    centsPerPoint: 0.6,
    blendedMultiplier: 5.5,
    credits: [
      {
        id: "surpass-hilton",
        label: "Quarterly Hilton Statement Credit ($50/quarter)",
        cadence: "quarterly",
        annualFaceValueUsd: 200,
        note: "Triggers on Hilton stays/dining/gift purchases each quarter",
        commonlyUsed: false,
      },
      {
        id: "surpass-gold",
        label: "Hilton Gold Food & Beverage Credit (~2 stays/yr)",
        cadence: "annual",
        annualFaceValueUsd: 90,
        note: "Conservative value for daily breakfast/F&B credit on stays",
        commonlyUsed: true,
      },
    ],
    downgradePath:
      "Downgrade to the $0 Hilton Honors American Express Card if you aren't staying at Hilton at least twice a year.",
    replacementCardId: "hilton-no-fee",
    guideSlug: "hilton-honors-credit-card-benefits-comparison",
    offerEnvVar: "NEXT_PUBLIC_CARD_OFFER_HILTON_SURPASS",
    ratesAndFeesEnvVar: "NEXT_PUBLIC_CARD_RATES_HILTON_SURPASS",
  },
  {
    id: "chase-sapphire-preferred",
    name: "Chase Sapphire Preferred Card",
    shortName: "Sapphire Preferred",
    issuer: "Chase",
    annualFee: 95,
    pointCurrency: "Chase Ultimate Rewards",
    centsPerPoint: 1.9,
    blendedMultiplier: 2.0,
    credits: [
      {
        id: "csp-hotel",
        label: "Annual Chase Travel Hotel Credit",
        cadence: "annual",
        annualFaceValueUsd: 50,
        note: "Triggers on one hotel stay booked through Chase Travel per year",
        commonlyUsed: true,
      },
      {
        id: "csp-anniversary",
        label: "10% Annual Points Boost + Transfer Access",
        cadence: "annual",
        annualFaceValueUsd: 45,
        note: "Unlocks 1:1 transfers to World of Hyatt & airline partners",
        commonlyUsed: true,
      },
    ],
    downgradePath:
      "Downgrade to Chase Freedom Unlimited ($0) only if you never transfer points to Hyatt or airline partners.",
    replacementCardId: "world-of-hyatt",
    guideSlug: "chase-travel-portal-vs-transfer-partners",
    offerEnvVar: "NEXT_PUBLIC_CARD_OFFER_CHASE_SAPPHIRE_RESERVE",
  },
];

export type CardAuditVerdict = "keep" | "optimize" | "cancel_or_downgrade";

export interface CardAuditResult {
  card: AuditableCard;
  claimedCreditsUsd: number;
  unusedCreditsUsd: number;
  totalCreditFaceValueUsd: number;
  estimatedSpendValueUsd: number;
  totalValueExtractedUsd: number;
  netAnnualValueUsd: number;
  verdict: CardAuditVerdict;
  actionHeadline: string;
  replacementCard: TravelCardOffer | null;
}

export interface WalletAuditSummary {
  cards: CardAuditResult[];
  totalAnnualFeesUsd: number;
  totalClaimedCreditsUsd: number;
  totalUnusedCreditsUsd: number;
  totalSpendValueUsd: number;
  totalValueExtractedUsd: number;
  totalNetValueUsd: number;
  walletScore: number;
  cardsToKeep: number;
  cardsToOptimize: number;
  cardsToCut: number;
}

export interface WalletAuditInput {
  selectedCardIds: readonly string[];
  checkedCreditIds: readonly string[];
  /** Total monthly spend distributed evenly across held cards */
  monthlyWalletSpendUsd: number;
}

export function getDefaultCheckedCreditIds(): string[] {
  const defaults: string[] = [];
  for (const card of AUDITABLE_CARDS_2027) {
    for (const credit of card.credits) {
      if (credit.commonlyUsed) {
        defaults.push(credit.id);
      }
    }
  }
  return defaults;
}

/**
 * Pure deterministic Wallet X-Ray math:
 * - Splits user's monthly spend across selected cards (conservative ongoing earn).
 * - Counts ONLY credits the user explicitly checks as genuinely used.
 * - Flags any card with negative net value as `cancel_or_downgrade`,
 *   marginal positive (< $75 net OR > $250 unused credits) as `optimize`,
 *   and clearly positive cards as `keep`.
 */
export function auditWallet(input: WalletAuditInput): WalletAuditSummary {
  const selectedSet = new Set(input.selectedCardIds);
  const checkedSet = new Set(input.checkedCreditIds);
  const activeCards = AUDITABLE_CARDS_2027.filter((c) => selectedSet.has(c.id));

  const safeMonthlySpend = sanitizeSpend(input.monthlyWalletSpendUsd);
  const perCardAnnualSpend =
    activeCards.length > 0 ? (safeMonthlySpend * 12) / activeCards.length : 0;

  const catalogById = new Map(TRAVEL_CARDS_2027.map((c) => [c.id, c]));

  const cards: CardAuditResult[] = activeCards.map((card) => {
    let claimedCreditsUsd = 0;
    let unusedCreditsUsd = 0;

    for (const credit of card.credits) {
      if (checkedSet.has(credit.id)) {
        claimedCreditsUsd += credit.annualFaceValueUsd;
      } else {
        unusedCreditsUsd += credit.annualFaceValueUsd;
      }
    }

    const totalCreditFaceValueUsd = claimedCreditsUsd + unusedCreditsUsd;
    // Compare incremental travel-card earn against a baseline 2% no-fee cash-back alternative
    // so annual fees aren't artificially subsidized by spend you'd earn 2% on anyway.
    const grossEarnUsd =
      (perCardAnnualSpend * card.blendedMultiplier * card.centsPerPoint) / 100;
    const baselineTwoPctUsd = perCardAnnualSpend * 0.02;
    const estimatedSpendValueUsd = Math.max(
      0,
      Math.round(grossEarnUsd - baselineTwoPctUsd),
    );

    const totalValueExtractedUsd = claimedCreditsUsd + estimatedSpendValueUsd;
    const netAnnualValueUsd = totalValueExtractedUsd - card.annualFee;

    let verdict: CardAuditVerdict;
    let actionHeadline: string;

    if (netAnnualValueUsd < 0) {
      verdict = "cancel_or_downgrade";
      actionHeadline = `Losing $${Math.abs(netAnnualValueUsd).toLocaleString("en-US")}/yr vs. a 2% no-fee card`;
    } else if (netAnnualValueUsd < 75 || unusedCreditsUsd >= 250) {
      verdict = "optimize";
      actionHeadline =
        netAnnualValueUsd >= 75
          ? `Net +$${netAnnualValueUsd.toLocaleString("en-US")}/yr, with $${unusedCreditsUsd.toLocaleString("en-US")} in unused credits still on the table`
          : unusedCreditsUsd >= 250
            ? `Barely ahead — $${unusedCreditsUsd.toLocaleString("en-US")} in unused credits on the table`
            : `Thin margin (+$${netAnnualValueUsd.toLocaleString("en-US")}/yr) — negotiate retention before renewal`;
    } else {
      verdict = "keep";
      actionHeadline = `Clearly paying for itself (+$${netAnnualValueUsd.toLocaleString("en-US")}/yr net)`;
    }

    const replacementCard =
      verdict === "cancel_or_downgrade"
        ? (catalogById.get(card.replacementCardId) ?? null)
        : null;

    return {
      card,
      claimedCreditsUsd,
      unusedCreditsUsd,
      totalCreditFaceValueUsd,
      estimatedSpendValueUsd,
      totalValueExtractedUsd,
      netAnnualValueUsd,
      verdict,
      actionHeadline,
      replacementCard,
    };
  });

  const totalAnnualFeesUsd = cards.reduce(
    (sum, c) => sum + c.card.annualFee,
    0,
  );
  const totalClaimedCreditsUsd = cards.reduce(
    (sum, c) => sum + c.claimedCreditsUsd,
    0,
  );
  const totalUnusedCreditsUsd = cards.reduce(
    (sum, c) => sum + c.unusedCreditsUsd,
    0,
  );
  const totalSpendValueUsd = cards.reduce(
    (sum, c) => sum + c.estimatedSpendValueUsd,
    0,
  );
  const totalValueExtractedUsd = totalClaimedCreditsUsd + totalSpendValueUsd;
  const totalNetValueUsd = totalValueExtractedUsd - totalAnnualFeesUsd;

  const cardsToKeep = cards.filter((c) => c.verdict === "keep").length;
  const cardsToOptimize = cards.filter((c) => c.verdict === "optimize").length;
  const cardsToCut = cards.filter(
    (c) => c.verdict === "cancel_or_downgrade",
  ).length;

  // Deterministic 0–100 Wallet Efficiency Score
  let walletScore = 0;
  if (cards.length > 0) {
    const feeCoverageRatio =
      totalAnnualFeesUsd > 0
        ? Math.min(1.5, totalValueExtractedUsd / totalAnnualFeesUsd)
        : 1.2;
    const creditTotal = totalClaimedCreditsUsd + totalUnusedCreditsUsd;
    const creditCaptureRatio =
      creditTotal > 0 ? totalClaimedCreditsUsd / creditTotal : 1;
    const rawScore = Math.round(
      feeCoverageRatio * 48 + creditCaptureRatio * 34 - cardsToCut * 12,
    );
    walletScore = Math.max(15, Math.min(99, rawScore));
  }

  return {
    cards,
    totalAnnualFeesUsd,
    totalClaimedCreditsUsd,
    totalUnusedCreditsUsd,
    totalSpendValueUsd,
    totalValueExtractedUsd,
    totalNetValueUsd,
    walletScore,
    cardsToKeep,
    cardsToOptimize,
    cardsToCut,
  };
}

export type BonusRadarStatus = "apply_now" | "solid" | "wait";

export interface BonusRadarEntry {
  cardId: string;
  name: string;
  issuer: "American Express" | "Chase" | "Capital One";
  annualFee: number;
  currentOfferLabel: string;
  historicalHighLabel: string;
  estimatedBonusValueUsd: number;
  status: BonusRadarStatus;
  verdictNote: string;
  guideSlug: string;
  offerEnvVar: string;
  ratesAndFeesEnvVar?: string;
}

export const BONUS_RADAR_2027: readonly BonusRadarEntry[] = [
  {
    cardId: "hilton-surpass",
    name: "Hilton Honors Amex Surpass",
    issuer: "American Express",
    annualFee: 150,
    currentOfferLabel: "130,000 pts + Free Night (tiered)",
    historicalHighLabel: "150,000–170,000 pts",
    estimatedBonusValueUsd: 980,
    status: "apply_now",
    verdictNote:
      "Elevated public tier — strong Year-1 value on just $3k spend.",
    guideSlug: "hilton-honors-credit-card-benefits-comparison",
    offerEnvVar: "NEXT_PUBLIC_CARD_OFFER_HILTON_SURPASS",
    ratesAndFeesEnvVar: "NEXT_PUBLIC_CARD_RATES_HILTON_SURPASS",
  },
  {
    cardId: "venture-x",
    name: "Capital One Venture X",
    issuer: "Capital One",
    annualFee: 395,
    currentOfferLabel: "75,000 miles ($4k spend)",
    historicalHighLabel: "90,000–100,000 miles",
    estimatedBonusValueUsd: 1200,
    status: "solid",
    verdictNote:
      "Consistent standard offer; $300 credit + 10k miles make it easy to hold.",
    guideSlug: "best-credit-cards-airport-lounge-access",
    offerEnvVar: "NEXT_PUBLIC_CARD_OFFER_VENTURE_X",
  },
  {
    cardId: "chase-sapphire-preferred",
    name: "Chase Sapphire Preferred",
    issuer: "Chase",
    annualFee: 95,
    currentOfferLabel: "60,000 pts ($4k spend)",
    historicalHighLabel: "80,000–100,000 pts",
    estimatedBonusValueUsd: 1140,
    status: "wait",
    verdictNote:
      "Baseline offer — set a spike alert unless you need Hyatt transfers this month.",
    guideSlug: "chase-travel-portal-vs-transfer-partners",
    offerEnvVar: "NEXT_PUBLIC_CARD_OFFER_CHASE_SAPPHIRE_PREFERRED",
  },
  {
    cardId: "amex-platinum",
    name: "Amex Platinum Card",
    issuer: "American Express",
    annualFee: 695,
    currentOfferLabel: "80,000–125,000 pts (targeted)",
    historicalHighLabel: "150,000–175,000 pts",
    estimatedBonusValueUsd: 1800,
    status: "wait",
    verdictNote:
      "Never accept 80k — hold out for a 150k+ elevated offer before paying $695.",
    guideSlug: "fine-hotels-resorts-amex-platinum-guide",
    offerEnvVar: "NEXT_PUBLIC_CARD_OFFER_AMEX_PLATINUM",
    ratesAndFeesEnvVar: "NEXT_PUBLIC_CARD_RATES_AMEX_PLATINUM",
  },
  {
    cardId: "world-of-hyatt",
    name: "World of Hyatt Credit Card",
    issuer: "Chase",
    annualFee: 95,
    currentOfferLabel: "Up to 60,000 pts (2-tier)",
    historicalHighLabel: "60,000 pts / 5 Free Nights",
    estimatedBonusValueUsd: 1080,
    status: "solid",
    verdictNote:
      "Best ongoing $95 hotel keeper card; watch for 5 Free Night promo windows.",
    guideSlug: "hyatt-points-best-redemptions-sweet-spots",
    offerEnvVar: "NEXT_PUBLIC_CARD_OFFER_WORLD_OF_HYATT",
  },
  {
    cardId: "marriott-boundless",
    name: "Marriott Bonvoy Boundless",
    issuer: "Chase",
    annualFee: 95,
    currentOfferLabel: "3 Free Night Awards (150k value)",
    historicalHighLabel: "5 Free Night Awards (250k value)",
    estimatedBonusValueUsd: 960,
    status: "wait",
    verdictNote:
      "Chase rotates the 5 Free Nights promo ~twice a year — worth waiting for.",
    guideSlug: "marriott-bonvoy-credit-card-free-night-guide",
    offerEnvVar: "NEXT_PUBLIC_CARD_OFFER_MARRIOTT_BOUNDLESS",
  },
  {
    cardId: "amex-gold",
    name: "American Express Gold Card",
    issuer: "American Express",
    annualFee: 325,
    currentOfferLabel: "60,000–90,000 pts (varies)",
    historicalHighLabel: "100,000 pts",
    estimatedBonusValueUsd: 1350,
    status: "apply_now",
    verdictNote:
      "Worth grabbing if you see 90k+ and spend $800+/mo on dining & groceries.",
    guideSlug: "amex-gold-card-complete-guide-rewards-benefits",
    offerEnvVar: "NEXT_PUBLIC_CARD_OFFER_AMEX_GOLD",
    ratesAndFeesEnvVar: "NEXT_PUBLIC_CARD_RATES_AMEX_GOLD",
  },
];
