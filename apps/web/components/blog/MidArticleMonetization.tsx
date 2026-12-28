"use client";

import React, { useState, useRef, useEffect, FormEvent } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  ArrowRight,
  BedDouble,
  Check,
  ChevronDown,
  ChevronUp,
  Compass,
  CreditCard,
  ExternalLink,
  FileText,
  ShieldCheck,
  TrainFront,
  Wifi,
} from "lucide-react";
import {
  isAllowedAffiliateUrl,
  itemTypeForAffiliatePartner,
} from "@faroway/constants";
import { TrackedAffiliateButton } from "@/components/affiliates/TrackedAffiliateButton";

const HotelPointsCalculator = dynamic(
  () =>
    import("@/components/calculator/HotelPointsCalculator").then(
      (mod) => mod.HotelPointsCalculator,
    ),
  { ssr: true },
);
import {
  AMEX_REQUIRED_DISCLAIMER,
  getCardsForBlogTopic,
  getPointsToolOffers,
  isCardOfferCompliantSlug,
  type CardChain,
  type CardTopic,
} from "@/lib/monetization/card-catalog";
import type { AsiaEssentialsBundle } from "@/lib/monetization/offers";
import type { AsiaCluster } from "./blog-context";
import { useHydrated } from "@/hooks/useHydrated";

export interface MidArticleMonetizationProps {
  postSlug: string;
  cardTopic: CardTopic | null;
  asiaCluster: AsiaCluster | null;
  asiaEssentials: AsiaEssentialsBundle | null;
}

const CHINA_SURVIVAL_CHECKLIST = [
  "Install Alipay & WeChat Pay before flying and link your Visa/Mastercard (foreign cards work cleanly for purchases under ¥200 with zero fee).",
  "Buy a roaming China eSIM before departure (Airalo/Hong Kong-routed eSIMs bypass the Great Firewall natively—so Google Maps, Gmail, and WhatsApp work on arrival).",
  "Download Amap (Gaode Maps) or Apple Maps for accurate walking & subway routing—Google Maps coordinates are offset in mainland China.",
  "Book high-speed bullet trains 14 days in advance using your passport number (your passport acts directly as your station ticket).",
];

function topicToDefaultChain(topic: CardTopic): "any" | CardChain {
  if (topic === "hilton") return "hilton";
  if (topic === "marriott") return "marriott";
  if (topic === "hyatt") return "hyatt";
  if (topic === "delta") return "delta";
  if (topic === "amex" || topic === "chase") return "flexible";
  return "any";
}

function topicHeading(topic: CardTopic): string {
  switch (topic) {
    case "hilton":
      return "2027 Hilton Honors Cards at a Glance";
    case "marriott":
      return "2027 Marriott Bonvoy Free-Night Comparison";
    case "hyatt":
      return "2027 World of Hyatt & Flexible Points Comparison";
    case "amex":
      return "2027 American Express Travel Cards Compared";
    case "chase":
      return "2027 Chase Ultimate Rewards Cards Compared";
    case "delta":
      return "2027 Delta & Transferable Airline Cards Compared";
    case "hotel_loyalty":
      return "2027 Top Hotel Loyalty Cards Side by Side";
    default:
      return "2027 Best Travel Rewards Cards at a Glance";
  }
}

export function MidArticleMonetization({
  postSlug,
  cardTopic,
  asiaCluster,
  asiaEssentials,
}: MidArticleMonetizationProps) {
  const hydrated = useHydrated();
  const [showCheatSheet, setShowCheatSheet] = useState(false);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const submittingRef = useRef(false);
  const activeRef = useRef(true);
  const successRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    activeRef.current = true;
    return () => {
      activeRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (status === "success") {
      successRef.current?.focus();
    }
  }, [status]);

  const handleLeadCapture = async (
    e: FormEvent,
    source: "blog" | "landing",
  ) => {
    e.preventDefault();
    if (!hydrated || submittingRef.current) return;
    const cleaned = email.trim();
    if (!cleaned) return;
    submittingRef.current = true;
    setStatus("loading");
    try {
      const res = await fetch("/api/blog/newsletter", {
        method: "POST",
        signal: AbortSignal.timeout(15_000),
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleaned, source }),
      });
      const data = await res.json().catch(() => null);
      if (!activeRef.current) return;
      if (res.ok && data?.success === true) {
        setStatus("success");
        setEmail("");
      } else {
        setStatus("error");
      }
    } catch {
      if (activeRef.current) setStatus("error");
    } finally {
      submittingRef.current = false;
    }
  };

  // ── Mode A & B: Credit Card & Hotel Points Cluster ──────────────────────
  if (cardTopic) {
    const isCompliant = isCardOfferCompliantSlug(postSlug);

    if (!isCompliant) {
      // Strictly NO bank/card offers on manufactured-spending or churning posts
      const tools = getPointsToolOffers();
      return (
        <aside
          aria-label="Points optimization tools and bonus alerts"
          className="my-10 rounded-2xl border border-[#DCE5E3] bg-[#EFF5F3] p-6"
        >
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0F766E]">
            <CreditCard className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Points Optimization Toolkit</span>
          </div>
          <h2 className="font-editorial mt-2 text-2xl font-bold text-slate-900">
            Track Credits &amp; Find Award Seats Without Spreadsheets
          </h2>
          <p className="mt-1.5 text-sm text-[#53676C]">
            Independent tools our readers pair with points strategies—plus
            instant alerts when 30%+ transfer bonuses go live.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {tools.slice(0, 2).map((tool) => (
              <div
                key={tool.id}
                className="rounded-xl border border-[#DCE5E3] bg-white p-4"
              >
                <p className="text-sm font-bold text-slate-900">{tool.name}</p>
                <p className="mt-1 text-xs text-[#53676C]">{tool.tagline}</p>
                {tool.url ? (
                  <a
                    href={tool.url}
                    target="_blank"
                    rel={
                      tool.isAffiliate
                        ? "sponsored noopener noreferrer"
                        : "noopener noreferrer"
                    }
                    className="mt-3 inline-flex min-h-11 lg:min-h-9 items-center gap-1.5 rounded-full bg-[#143D46] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#0E2C33]"
                  >
                    <span>Try {tool.name}</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                ) : (
                  <Link
                    href="/blog/category/money"
                    className="mt-3 inline-flex min-h-11 lg:min-h-9 items-center gap-1.5 rounded-full bg-[#EFF5F3] px-4 py-1.5 text-xs font-semibold text-[#143D46] hover:bg-[#DCE5E3]"
                  >
                    <span>Read Points Guides</span>
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </Link>
                )}
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#DCE5E3] pt-3">
            <Link
              href="/calculator"
              className="inline-flex min-h-11 items-center -my-2 gap-1.5 text-xs font-semibold text-[#143D46] hover:text-primary-700"
            >
              <span>Run the 2027 Free Hotel Nights Calculator</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </Link>
            <Link
              href="/disclosure"
              className="inline-flex min-h-11 items-center -my-2 text-[11px] font-medium text-[#53676C] underline hover:text-[#143D46]"
            >
              Advertiser Disclosure
            </Link>
          </div>
        </aside>
      );
    }

    const cards = getCardsForBlogTopic(cardTopic);
    return (
      <div className="my-10 space-y-6">
        {/* Clean 2027 Quick Comparison Table (GEO + Conversion Friendly) */}
        <aside
          aria-label="2027 card comparison summary"
          className="rounded-2xl border border-[#DCE5E3] bg-[#FAF8F3] p-5 sm:p-6 shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#0F766E]">
                2027 Editorial Quick Comparison
              </p>
              <h2 className="font-editorial mt-1 text-xl sm:text-2xl font-bold text-slate-900">
                {topicHeading(cardTopic)}
              </h2>
            </div>
            <Link
              href="/disclosure"
              className="inline-flex min-h-11 items-center -my-2 gap-1 text-[11px] font-semibold text-[#53676C] hover:text-[#143D46]"
            >
              <ShieldCheck
                className="h-3.5 w-3.5 shrink-0 text-[#0F766E]"
                aria-hidden="true"
              />
              <span>Advertiser Disclosure</span>
            </Link>
          </div>

          <div
            tabIndex={0}
            role="region"
            aria-label={`${topicHeading(cardTopic)} comparison table`}
            className="overflow-x-auto rounded-xl border border-[#C9D6D4] bg-white"
          >
            <table className="w-full min-w-[540px] text-left text-xs sm:text-sm">
              <caption className="sr-only">{topicHeading(cardTopic)}</caption>
              <thead className="border-b border-[#DCE5E3] bg-[#EFF5F3] text-[11px] font-semibold uppercase tracking-wider text-[#143D46]">
                <tr>
                  <th scope="col" className="px-3.5 py-3">
                    Card
                  </th>
                  <th scope="col" className="px-3.5 py-3 whitespace-nowrap">
                    Annual Fee
                  </th>
                  <th scope="col" className="px-3.5 py-3 whitespace-nowrap">
                    Typical Welcome Est.
                  </th>
                  <th scope="col" className="px-3.5 py-3">
                    Best For
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE5E3]/70">
                {cards.map((card) => (
                  <tr key={card.id}>
                    <td className="px-3.5 py-3 font-semibold text-slate-900">
                      {card.name}
                    </td>
                    <td className="px-3.5 py-3 whitespace-nowrap tabular-nums font-medium text-slate-800">
                      ${card.annualFee}
                    </td>
                    <td className="px-3.5 py-3 whitespace-nowrap text-slate-700">
                      {card.welcomeBonusLabel}
                    </td>
                    <td className="px-3.5 py-3 text-xs text-[#53676C]">
                      {card.bestFor}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="mt-3 text-[11px] leading-relaxed text-[#53676C]">
            Card terms, annual fees, and welcome bonuses change frequently and
            are provided for informational purposes only—not financial, legal,
            or tax advice. {AMEX_REQUIRED_DISCLAIMER}{" "}
            <Link
              href="/calculator"
              className="font-semibold text-[#143D46] underline hover:text-primary-700"
            >
              Model your exact spend in our full 2027 Calculator
            </Link>
            .
          </p>
        </aside>

        {/* Compact Interactive Calculator right inside the article */}
        <HotelPointsCalculator
          variant="compact"
          defaultChain={topicToDefaultChain(cardTopic)}
          heading="Calculate Your Free Nights on This Card"
          subheading="Enter your monthly dining, grocery, and travel spend to see real Year-1 net value after annual fees."
          newsletterSource="blog"
        />
      </div>
    );
  }

  // ── Mode C: China, Taiwan & East/SE Asia Essentials + Lead Magnet ───────
  if (asiaCluster && asiaEssentials) {
    const campaign = `blog-mid-${postSlug}`;
    const primaryHotel =
      asiaEssentials.tripComHotelLink?.url &&
      isAllowedAffiliateUrl(asiaEssentials.tripComHotelLink.url)
        ? asiaEssentials.tripComHotelLink
        : asiaEssentials.hotelLink?.url &&
            isAllowedAffiliateUrl(asiaEssentials.hotelLink.url)
          ? asiaEssentials.hotelLink
          : null;
    const secondaryHotel =
      asiaEssentials.tripComHotelLink?.url &&
      asiaEssentials.hotelLink?.url &&
      isAllowedAffiliateUrl(asiaEssentials.hotelLink.url)
        ? asiaEssentials.hotelLink
        : null;
    const trainLink =
      asiaEssentials.chinaTrainLink?.url &&
      isAllowedAffiliateUrl(asiaEssentials.chinaTrainLink.url)
        ? asiaEssentials.chinaTrainLink
        : null;
    const esimLink =
      asiaEssentials.esimLink?.url &&
      isAllowedAffiliateUrl(asiaEssentials.esimLink.url)
        ? asiaEssentials.esimLink
        : null;
    const klookLink =
      asiaEssentials.klookLink?.url &&
      isAllowedAffiliateUrl(asiaEssentials.klookLink.url)
        ? asiaEssentials.klookLink
        : null;

    const hasAnyPartnerLink = Boolean(
      primaryHotel || trainLink || esimLink || klookLink,
    );

    return (
      <aside
        aria-label={`Before you go to ${asiaEssentials.cityLabel}`}
        className="my-10 space-y-4 rounded-2xl border border-[#DCE5E3] bg-[#EFF5F3] p-5 sm:p-6 shadow-sm"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#0F766E]">
              {asiaEssentials.isMainlandChina
                ? "2027 China First-Timer Essentials"
                : `2027 ${asiaEssentials.countryLabel} Trip Essentials`}
            </p>
            <h2 className="font-editorial mt-1 text-xl sm:text-2xl font-bold text-slate-900">
              Before You Go to {asiaEssentials.cityLabel}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#53676C]">
              {asiaEssentials.isMainlandChina
                ? "Set up a roaming eSIM (for Google & WhatsApp), lock in passport-friendly hotels, and book bullet trains before landing."
                : `Compare verified hotels, local activities, and instant data for ${asiaEssentials.cityLabel}.`}
            </p>
          </div>
          <Link
            href="/disclosure"
            className="inline-flex min-h-11 items-center -my-2 text-[11px] font-semibold text-[#53676C] underline hover:text-[#143D46]"
          >
            Affiliate Disclosure
          </Link>
        </div>

        {/* High-Intent Partner Cards */}
        {hasAnyPartnerLink && (
          <div className="grid gap-3 sm:grid-cols-2">
            {primaryHotel && primaryHotel.url && (
              <div className="flex flex-col justify-between rounded-xl border border-[#DCE5E3] bg-white p-4">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold text-[#143D46]">
                    <BedDouble
                      className="h-4 w-4 shrink-0 text-primary-700"
                      aria-hidden="true"
                    />
                    <span>{asiaEssentials.cityLabel} Hotels</span>
                  </div>
                  <p className="mt-1 text-xs text-[#53676C]">
                    {asiaEssentials.isMainlandChina
                      ? "Foreigner-friendly hotels with English check-in and flexible cancellation."
                      : `Compare central neighborhoods and live nightly rates in ${asiaEssentials.cityLabel}.`}
                  </p>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <TrackedAffiliateButton
                    label={primaryHotel.label}
                    variant="primary"
                    className="inline-flex min-h-11 lg:min-h-10 items-center justify-center gap-1.5 rounded-full bg-primary-700 px-4 py-2 text-xs font-semibold text-white hover:bg-primary-800"
                    source="blog"
                    placement="blog_mid_asia_hotel"
                    campaign={campaign}
                    itemId={`mid-${postSlug}-hotel`}
                    itemName={`${asiaEssentials.cityLabel} Hotels`}
                    itemType="hotel"
                    affiliateUrl={primaryHotel.url}
                    partner={primaryHotel.partner}
                  />
                  {secondaryHotel && secondaryHotel.url && (
                    <TrackedAffiliateButton
                      label="Compare Map Rates"
                      variant="subtle"
                      source="blog"
                      placement="blog_mid_asia_hotel_alt"
                      campaign={campaign}
                      itemId={`mid-${postSlug}-hotel-alt`}
                      itemName={`${asiaEssentials.cityLabel} Hotel Map`}
                      itemType="hotel"
                      affiliateUrl={secondaryHotel.url}
                      partner={secondaryHotel.partner}
                    />
                  )}
                </div>
              </div>
            )}

            {esimLink && esimLink.url && (
              <div className="flex flex-col justify-between rounded-xl border border-[#DCE5E3] bg-white p-4">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold text-[#143D46]">
                    <Wifi
                      className="h-4 w-4 shrink-0 text-[#0F766E]"
                      aria-hidden="true"
                    />
                    <span>
                      {asiaEssentials.isMainlandChina
                        ? "China eSIM (Google & WhatsApp Ready)"
                        : `${asiaEssentials.countryLabel} Travel eSIM`}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#53676C]">
                    {asiaEssentials.isMainlandChina
                      ? "Install before takeoff—roaming eSIMs bypass local blocks without juggling a separate VPN."
                      : "Land connected with instant QR data—no airport SIM queue."}
                  </p>
                </div>
                <div className="mt-3">
                  <TrackedAffiliateButton
                    label={esimLink.label}
                    variant="secondary"
                    className="inline-flex min-h-11 lg:min-h-10 items-center justify-center gap-1.5 rounded-full border border-[#143D46] bg-[#143D46] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0E2C33]"
                    source="blog"
                    placement="blog_mid_asia_esim"
                    campaign={campaign}
                    itemId={`mid-${postSlug}-esim`}
                    itemName={`${asiaEssentials.countryLabel} eSIM`}
                    itemType={itemTypeForAffiliatePartner(esimLink.partner)}
                    affiliateUrl={esimLink.url}
                    partner={esimLink.partner}
                  />
                </div>
              </div>
            )}

            {trainLink && trainLink.url && (
              <div className="flex flex-col justify-between rounded-xl border border-[#DCE5E3] bg-white p-4">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold text-[#143D46]">
                    <TrainFront
                      className="h-4 w-4 shrink-0 text-primary-700"
                      aria-hidden="true"
                    />
                    <span>China High-Speed Rail</span>
                  </div>
                  <p className="mt-1 text-xs text-[#53676C]">
                    Reserve bullet trains in English with a foreign passport and
                    skip station counter lines.
                  </p>
                </div>
                <div className="mt-3">
                  <TrackedAffiliateButton
                    label={trainLink.label}
                    variant="secondary"
                    className="inline-flex min-h-11 lg:min-h-10 items-center justify-center gap-1.5 rounded-full border border-[#143D46] bg-white px-4 py-2 text-xs font-semibold text-[#143D46] hover:bg-[#EFF5F3]"
                    source="blog"
                    placement="blog_mid_china_rail"
                    campaign={campaign}
                    itemId={`mid-${postSlug}-rail`}
                    itemName="China High-Speed Rail"
                    itemType="transport"
                    affiliateUrl={trainLink.url}
                    partner={trainLink.partner}
                  />
                </div>
              </div>
            )}

            {klookLink && klookLink.url && (
              <div className="flex flex-col justify-between rounded-xl border border-[#DCE5E3] bg-white p-4">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold text-[#143D46]">
                    <Compass
                      className="h-4 w-4 shrink-0 text-[#0F766E]"
                      aria-hidden="true"
                    />
                    <span>Day Trips, Transfers &amp; Tickets</span>
                  </div>
                  <p className="mt-1 text-xs text-[#53676C]">
                    Instant mobile QR passes, airport pickups, and skip-the-line
                    entry across {asiaEssentials.countryLabel}.
                  </p>
                </div>
                <div className="mt-3">
                  <TrackedAffiliateButton
                    label={klookLink.label}
                    variant="secondary"
                    className="inline-flex min-h-11 lg:min-h-10 items-center justify-center gap-1.5 rounded-full border border-[#143D46] bg-white px-4 py-2 text-xs font-semibold text-[#143D46] hover:bg-[#EFF5F3]"
                    source="blog"
                    placement="blog_mid_asia_klook"
                    campaign={campaign}
                    itemId={`mid-${postSlug}-klook`}
                    itemName={`${asiaEssentials.cityLabel} Activities`}
                    itemType="activity"
                    affiliateUrl={klookLink.url}
                    partner={klookLink.partner}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* China First-Timer Survival Cheat Sheet + Email Capture Lead Magnet */}
        {asiaEssentials.isMainlandChina && (
          <div
            data-surface="dark"
            className="rounded-xl bg-[#0E2C33] p-4 sm:p-5 text-white"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <FileText
                  className="h-4 w-4 shrink-0 text-[#F97066]"
                  aria-hidden="true"
                />
                <p className="text-sm font-bold text-[#FFF5EE]">
                  Free 1-Page China First-Timer Survival Cheat Sheet
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCheatSheet((open) => !open)}
                aria-expanded={showCheatSheet}
                aria-controls={
                  showCheatSheet ? `china-checklist-${postSlug}` : undefined
                }
                className="inline-flex min-h-11 lg:min-h-9 shrink-0 items-center gap-1 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold text-white hover:bg-white/20"
              >
                <span>
                  {showCheatSheet ? "Hide Checklist" : "Preview Checklist"}
                </span>
                {showCheatSheet ? (
                  <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            </div>

            {showCheatSheet && (
              <ul
                id={`china-checklist-${postSlug}`}
                className="mt-3 space-y-2 border-t border-white/15 pt-3 text-xs leading-relaxed text-[#EFF5F3]"
              >
                {CHINA_SURVIVAL_CHECKLIST.map((step) => (
                  <li key={step} className="flex items-start gap-2">
                    <Check
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-300"
                      aria-hidden="true"
                    />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-3 border-t border-white/15 pt-3">
              {status === "success" ? (
                <p
                  ref={successRef}
                  tabIndex={-1}
                  role="status"
                  className="text-xs font-semibold text-emerald-300"
                >
                  Saved! You’re subscribed to Faroway travel &amp; points
                  updates.
                </p>
              ) : (
                <form
                  onSubmit={(e) => void handleLeadCapture(e, "blog")}
                  className="flex flex-col gap-2 sm:flex-row"
                >
                  <label htmlFor={`china-lead-${postSlug}`} className="sr-only">
                    Email address for Faroway travel updates
                  </label>
                  <input
                    id={`china-lead-${postSlug}`}
                    type="email"
                    inputMode="email"
                    enterKeyHint="send"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    maxLength={254}
                    autoComplete="email"
                    required
                    disabled={!hydrated || status === "loading"}
                    aria-invalid={status === "error" || undefined}
                    aria-describedby={
                      status === "error"
                        ? `china-lead-err-${postSlug}`
                        : undefined
                    }
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (status === "error") setStatus("idle");
                    }}
                    placeholder="Email for Faroway travel & points updates"
                    className={`min-w-0 min-h-11 flex-1 rounded-xl border bg-white/10 px-3.5 py-2 text-base sm:text-sm text-white placeholder:text-white/75 focus:ring-2 ${
                      status === "error"
                        ? "border-rose-400 focus:border-rose-300 focus:ring-rose-400/40"
                        : "border-white/50 focus:border-white focus:ring-white/40"
                    }`}
                  />
                  <button
                    type="submit"
                    disabled={!hydrated || status === "loading"}
                    className="min-h-11 shrink-0 rounded-xl bg-primary-700 px-4 py-2 text-xs font-semibold text-white hover:bg-primary-800 disabled:opacity-50"
                  >
                    {status === "loading" ? "Saving…" : "Send Updates"}
                  </button>
                </form>
              )}
              {status === "error" && (
                <p
                  id={`china-lead-err-${postSlug}`}
                  role="alert"
                  className="mt-2 text-xs text-rose-300"
                >
                  We couldn’t save your email right now. Please try again in a
                  moment.
                </p>
              )}
            </div>
          </div>
        )}
      </aside>
    );
  }

  return null;
}
