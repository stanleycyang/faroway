"use client";

import React, { useMemo, useRef, useState, useEffect, FormEvent } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bell,
  Calculator,
  Check,
  CreditCard,
  ExternalLink,
  Hotel,
  Plane,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  calculateCardMatches,
  getIssuerDisclaimer,
  getPointsToolOffers,
  isCardPromotionsEnabled,
  MAX_MONTHLY_CATEGORY_SPEND,
  parseCardOfferUrl,
  sanitizeSpend,
  type CalculatorGoal,
  type CardChain,
} from "@/lib/monetization/card-catalog";
import { useHydrated } from "@/hooks/useHydrated";

export interface HotelPointsCalculatorProps {
  variant?: "full" | "compact";
  defaultChain?: "any" | CardChain;
  defaultGoal?: CalculatorGoal;
  heading?: string;
  subheading?: string;
  newsletterSource?: "landing" | "blog" | "footer" | "popup";
  isActive?: boolean;
  preset?: {
    chain: "any" | CardChain;
    monthlySpend?: number;
    version: number;
  } | null;
}

const GOALS: Array<{
  id: CalculatorGoal;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "hotel_nights", label: "Free Hotel Nights", Icon: Hotel },
  { id: "flights", label: "Flights & Transfers", Icon: Plane },
  { id: "lounge_perks", label: "Lounges & Status", Icon: Sparkles },
];

const CHAINS: Array<{ id: "any" | CardChain; label: string }> = [
  { id: "any", label: "Best Overall" },
  { id: "hilton", label: "Hilton" },
  { id: "hyatt", label: "Hyatt" },
  { id: "marriott", label: "Marriott" },
  { id: "flexible", label: "Flexible Points" },
  { id: "delta", label: "Delta" },
];

const FEE_CAPS: Array<{ value: 0 | 150 | 1000; label: string }> = [
  { value: 0, label: "$0 Fee" },
  { value: 150, label: "Up to $150" },
  { value: 1000, label: "Any Fee" },
];

function getConfiguredCardOfferUrl(envVar: string): string | null {
  const map: Record<string, string | undefined> = {
    NEXT_PUBLIC_CARD_OFFER_HILTON_SURPASS:
      process.env.NEXT_PUBLIC_CARD_OFFER_HILTON_SURPASS,
    NEXT_PUBLIC_CARD_OFFER_HILTON_ASPIRE:
      process.env.NEXT_PUBLIC_CARD_OFFER_HILTON_ASPIRE,
    NEXT_PUBLIC_CARD_OFFER_HILTON_NO_FEE:
      process.env.NEXT_PUBLIC_CARD_OFFER_HILTON_NO_FEE,
    NEXT_PUBLIC_CARD_OFFER_WORLD_OF_HYATT:
      process.env.NEXT_PUBLIC_CARD_OFFER_WORLD_OF_HYATT,
    NEXT_PUBLIC_CARD_OFFER_MARRIOTT_BOUNDLESS:
      process.env.NEXT_PUBLIC_CARD_OFFER_MARRIOTT_BOUNDLESS,
    NEXT_PUBLIC_CARD_OFFER_CHASE_SAPPHIRE_PREFERRED:
      process.env.NEXT_PUBLIC_CARD_OFFER_CHASE_SAPPHIRE_PREFERRED,
    NEXT_PUBLIC_CARD_OFFER_AMEX_GOLD:
      process.env.NEXT_PUBLIC_CARD_OFFER_AMEX_GOLD,
    NEXT_PUBLIC_CARD_OFFER_AMEX_PLATINUM:
      process.env.NEXT_PUBLIC_CARD_OFFER_AMEX_PLATINUM,
    NEXT_PUBLIC_CARD_OFFER_VENTURE_X:
      process.env.NEXT_PUBLIC_CARD_OFFER_VENTURE_X,
    NEXT_PUBLIC_CARD_OFFER_DELTA_GOLD:
      process.env.NEXT_PUBLIC_CARD_OFFER_DELTA_GOLD,
    NEXT_PUBLIC_CARD_RATES_HILTON_SURPASS:
      process.env.NEXT_PUBLIC_CARD_RATES_HILTON_SURPASS,
    NEXT_PUBLIC_CARD_RATES_HILTON_ASPIRE:
      process.env.NEXT_PUBLIC_CARD_RATES_HILTON_ASPIRE,
    NEXT_PUBLIC_CARD_RATES_HILTON_NO_FEE:
      process.env.NEXT_PUBLIC_CARD_RATES_HILTON_NO_FEE,
    NEXT_PUBLIC_CARD_RATES_AMEX_GOLD:
      process.env.NEXT_PUBLIC_CARD_RATES_AMEX_GOLD,
    NEXT_PUBLIC_CARD_RATES_AMEX_PLATINUM:
      process.env.NEXT_PUBLIC_CARD_RATES_AMEX_PLATINUM,
    NEXT_PUBLIC_CARD_RATES_DELTA_GOLD:
      process.env.NEXT_PUBLIC_CARD_RATES_DELTA_GOLD,
  };
  return parseCardOfferUrl(map[envVar]);
}

function parseDraftSpend(draft: string): { value: number; capped: boolean } {
  const digits = draft.replace(/[^0-9]/g, "");
  if (!digits) return { value: 0, capped: false };
  const raw = Number.parseInt(digits, 10);
  if (!Number.isFinite(raw) || raw <= 0) return { value: 0, capped: false };
  if (raw > MAX_MONTHLY_CATEGORY_SPEND) {
    return { value: MAX_MONTHLY_CATEGORY_SPEND, capped: true };
  }
  return { value: sanitizeSpend(raw), capped: false };
}

function formatNetUsd(value: number): string {
  if (value < 0) return `-$${Math.abs(value).toLocaleString("en-US")}`;
  return `+$${value.toLocaleString("en-US")}`;
}

function mapCalcNewsletterError(statusCode?: number): string {
  if (statusCode === 400) {
    return "Please enter a valid email address and try again.";
  }
  if (statusCode === 429) {
    return "Too many attempts right now—please wait a minute and try again.";
  }
  return "We couldn’t save your alert right now. Please try again in a moment.";
}

export function HotelPointsCalculator({
  variant = "full",
  defaultChain = "any",
  defaultGoal = "hotel_nights",
  heading = "2027 Free Hotel Nights & Travel Card Calculator",
  subheading = "Dial in your real monthly spend to model Year-1 free nights, credits, and annual fee breakeven—no signup required.",
  newsletterSource = "landing",
  isActive = true,
  preset = null,
}: HotelPointsCalculatorProps) {
  const isCompact = variant === "compact";
  const hydrated = useHydrated();
  const [goal, setGoal] = useState<CalculatorGoal>(defaultGoal);
  const [preferredChain, setPreferredChain] = useState<"any" | CardChain>(
    defaultChain,
  );
  const [maxAnnualFee, setMaxAnnualFee] = useState<0 | 150 | 1000>(1000);
  const [includeWelcomeBonus, setIncludeWelcomeBonus] = useState(true);

  // String draft state prevents Backspace snapping to "0" on mobile keyboards
  const [diningDraft, setDiningDraft] = useState("500");
  const [groceriesDraft, setGroceriesDraft] = useState("600");
  const [travelDraft, setTravelDraft] = useState("350");
  const [otherDraft, setOtherDraft] = useState("1200");

  const diningParsed = parseDraftSpend(diningDraft);
  const groceriesParsed = parseDraftSpend(groceriesDraft);
  const travelParsed = parseDraftSpend(travelDraft);
  const otherParsed = parseDraftSpend(otherDraft);
  const anyCapped =
    diningParsed.capped ||
    groceriesParsed.capped ||
    travelParsed.capped ||
    otherParsed.capped;

  // Owned-audience email capture state
  const [email, setEmail] = useState("");
  const [emailStatus, setEmailStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [emailErrorMsg, setEmailErrorMsg] = useState<string | null>(null);
  const submittingRef = useRef(false);
  const activeRef = useRef(true);
  const successRef = useRef<HTMLParagraphElement>(null);
  const spendInputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const lastAppliedPresetRef = useRef<number | null>(null);

  useEffect(() => {
    if (!preset || preset.version === lastAppliedPresetRef.current) return;
    lastAppliedPresetRef.current = preset.version;
    setPreferredChain(preset.chain);
    if (
      typeof preset.monthlySpend === "number" &&
      Number.isFinite(preset.monthlySpend) &&
      preset.monthlySpend > 0
    ) {
      const total = sanitizeSpend(preset.monthlySpend);
      const dining = Math.round(total * 0.2);
      const groceries = Math.round(total * 0.22);
      const travel = Math.round(total * 0.14);
      const other = Math.max(0, total - dining - groceries - travel);
      setDiningDraft(String(dining));
      setGroceriesDraft(String(groceries));
      setTravelDraft(String(travel));
      setOtherDraft(String(other));
    }
  }, [preset]);

  useEffect(() => {
    activeRef.current = true;
    return () => {
      activeRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (emailStatus === "success") {
      successRef.current?.focus();
    }
  }, [emailStatus]);

  const totalMonthlySpend =
    diningParsed.value +
    groceriesParsed.value +
    travelParsed.value +
    otherParsed.value;

  const { matches, relaxedChainFilter } = useMemo(
    () =>
      calculateCardMatches({
        goal,
        preferredChain,
        monthlyDining: diningParsed.value,
        monthlyGroceries: groceriesParsed.value,
        monthlyTravel: travelParsed.value,
        monthlyOther: otherParsed.value,
        maxAnnualFee,
        includeWelcomeBonus,
      }),
    [
      goal,
      preferredChain,
      diningParsed.value,
      groceriesParsed.value,
      travelParsed.value,
      otherParsed.value,
      maxAnnualFee,
      includeWelcomeBonus,
    ],
  );

  const visibleMatches = isCompact ? matches.slice(0, 2) : matches;
  const tools = useMemo(() => getPointsToolOffers(), []);

  const handleSavePlan = async (e: FormEvent) => {
    e.preventDefault();
    if (!hydrated || submittingRef.current) return;
    const cleaned = email.trim();
    if (!cleaned) return;
    submittingRef.current = true;
    setEmailStatus("loading");
    try {
      const res = await fetch("/api/blog/newsletter", {
        method: "POST",
        signal: AbortSignal.timeout(15_000),
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleaned, source: newsletterSource }),
      });
      const data = await res.json().catch(() => null);
      if (!activeRef.current) return;
      if (res.ok && data?.success === true) {
        setEmailStatus("success");
        setEmailErrorMsg(null);
        setEmail("");
      } else {
        setEmailStatus("error");
        setEmailErrorMsg(mapCalcNewsletterError(res.status));
      }
    } catch {
      if (activeRef.current) {
        setEmailStatus("error");
        setEmailErrorMsg(mapCalcNewsletterError());
      }
    } finally {
      submittingRef.current = false;
    }
  };

  const spendFields = [
    {
      id: `calc-dining-${variant}`,
      label: "Dining & Coffee",
      draft: diningDraft,
      parsed: diningParsed.value,
      setDraft: setDiningDraft,
      sliderMax: 2500,
      enterKeyHint: "next" as const,
    },
    {
      id: `calc-groceries-${variant}`,
      label: "U.S. Groceries",
      draft: groceriesDraft,
      parsed: groceriesParsed.value,
      setDraft: setGroceriesDraft,
      sliderMax: 2500,
      enterKeyHint: "next" as const,
    },
    {
      id: `calc-travel-${variant}`,
      label: "Flights & Hotels",
      draft: travelDraft,
      parsed: travelParsed.value,
      setDraft: setTravelDraft,
      sliderMax: 2500,
      enterKeyHint: "next" as const,
    },
    {
      id: `calc-other-${variant}`,
      label: "Everyday Other",
      draft: otherDraft,
      parsed: otherParsed.value,
      setDraft: setOtherDraft,
      sliderMax: 4000,
      enterKeyHint: "done" as const,
    },
  ];

  const alertErrorId = `calc-alert-error-${variant}`;

  return (
    <section
      aria-label="Travel points and free hotel nights calculator"
      className={
        isCompact
          ? "my-10 rounded-2xl border border-[#C9D6D4] bg-white p-4 sm:p-6 shadow-xs"
          : "rounded-[1.75rem] border border-[#C9D6D4] bg-white p-4 sm:p-7 lg:p-10 shadow-[0_20px_60px_-24px_rgba(11,34,40,0.14)]"
      }
    >
      {/* Workbench Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 border-b border-[#DCE5E3] pb-5">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#C9D6D4] bg-[#FAF8F3] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0F766E]">
            <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
            <span>2027 Interactive Valuation Workbench</span>
          </div>
          <h2
            className={
              isCompact
                ? "font-editorial mt-2.5 text-2xl font-bold tracking-[-0.02em] text-[#0B2228]"
                : "font-editorial mt-3 text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#0B2228]"
            }
          >
            {heading}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[#53676C]">
            {subheading}
          </p>
        </div>

        <div className="rounded-2xl border border-[#C9D6D4] bg-[#FAF8F3] px-4 py-3 text-left sm:text-right shrink-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#53676C]">
            Annual Spend Modeled
          </p>
          <p className="font-editorial text-2xl font-bold tabular-nums text-[#0B2228]">
            ${(totalMonthlySpend * 12).toLocaleString("en-US")}
          </p>
        </div>
      </div>

      {/* Split Workbench Grid */}
      <div
        className={
          isCompact
            ? "mt-6 space-y-6"
            : "mt-7 grid gap-8 lg:grid-cols-12 lg:items-start"
        }
      >
        {/* Left: Controls */}
        <div
          className={
            isCompact ? "min-w-0 space-y-5" : "min-w-0 space-y-6 lg:col-span-5"
          }
        >
          {/* 1. Primary Goal */}
          <fieldset>
            <legend className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#53676C] mb-2.5">
              1. Primary Travel Goal
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3 gap-2">
              {GOALS.map(({ id, label, Icon }) => {
                const active = goal === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setGoal(id)}
                    aria-pressed={active}
                    className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-all ${
                      active
                        ? "border-[#0B2228] bg-[#0B2228] text-white shadow-xs"
                        : "border-[#647D80] bg-[#FAF8F3] text-[#0B2228] hover:bg-[#EFF5F3]"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* 2. Preferred Program */}
          <fieldset>
            <legend className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#53676C] mb-2">
              2. Preferred Program
            </legend>
            <div className="flex flex-wrap gap-2">
              {CHAINS.map((c) => {
                const active = preferredChain === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setPreferredChain(c.id)}
                    aria-pressed={active}
                    className={`min-h-11 lg:min-h-9 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? "border-primary-700 bg-primary-700 text-white"
                        : "border-[#647D80] bg-white text-[#182B31] hover:bg-[#EFF5F3]"
                    }`}
                  >
                    {c.label}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* 3. Annual Fee & Welcome Bonus */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            <fieldset>
              <legend className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#53676C] mb-2">
                3. Annual Fee Cap
              </legend>
              <div className="flex flex-wrap gap-2">
                {FEE_CAPS.map((cap) => {
                  const active = maxAnnualFee === cap.value;
                  return (
                    <button
                      key={cap.value}
                      type="button"
                      onClick={() => setMaxAnnualFee(cap.value)}
                      aria-pressed={active}
                      className={`min-h-11 lg:min-h-9 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                        active
                          ? "border-[#0B2228] bg-[#0B2228] text-white"
                          : "border-[#647D80] bg-white text-[#182B31] hover:bg-[#EFF5F3]"
                      }`}
                    >
                      {cap.label}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#53676C] mb-2">
                Welcome Offer
              </p>
              <button
                type="button"
                role="switch"
                aria-checked={includeWelcomeBonus}
                onClick={() => setIncludeWelcomeBonus((v) => !v)}
                className={`inline-flex min-h-11 lg:min-h-9 w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  includeWelcomeBonus
                    ? "border-[#0F766E] bg-[#EFF5F3] text-[#0B2228]"
                    : "border-[#647D80] bg-white text-[#53676C]"
                }`}
              >
                <span>Include Year-1 Bonus</span>
                <span
                  aria-hidden="true"
                  className={`inline-flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                    includeWelcomeBonus ? "bg-[#0F766E]" : "bg-[#647D80]"
                  }`}
                >
                  <span
                    className={`h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
                      includeWelcomeBonus ? "translate-x-4" : "translate-x-0"
                    }`}
                  />
                </span>
              </button>
            </div>
          </div>

          {/* 4. Monthly Spend Controls (Draft String + Range Slider) */}
          <div className="rounded-2xl border border-[#C9D6D4] bg-[#FAF8F3] p-3.5 sm:p-4 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#53676C]">
                4. Monthly Spend (USD)
              </p>
              <span className="text-xs font-semibold tabular-nums text-[#143D46]">
                ${totalMonthlySpend.toLocaleString("en-US")}/mo
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {spendFields.map((field, fieldIndex) => (
                <div key={field.id} className="flex flex-col justify-end">
                  <label
                    htmlFor={field.id}
                    className="block text-xs font-semibold text-[#182B31] mb-1.5"
                  >
                    {field.label}
                  </label>
                  <div className="relative">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#53676C]"
                    >
                      $
                    </span>
                    <input
                      ref={(el) => {
                        spendInputRefs.current[fieldIndex] = el;
                      }}
                      id={field.id}
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      enterKeyHint={field.enterKeyHint}
                      value={field.draft}
                      onChange={(e) => {
                        const digits = e.target.value.replace(/[^0-9]/g, "");
                        field.setDraft(digits);
                      }}
                      onBlur={() => {
                        const { value } = parseDraftSpend(field.draft);
                        field.setDraft(String(value));
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          const nextInput =
                            spendInputRefs.current[fieldIndex + 1];
                          if (nextInput) {
                            nextInput.focus();
                          } else {
                            e.currentTarget.blur();
                          }
                        }
                      }}
                      className="w-full min-h-11 rounded-xl border border-[#647D80] bg-white pl-7 pr-3 py-2 text-base sm:text-sm font-semibold tabular-nums text-[#0B2228] focus:border-[#0B2228] focus:ring-2 focus:ring-[#143D46]/30"
                    />
                  </div>
                  <input
                    type="range"
                    aria-label={`${field.label} monthly spend slider`}
                    min={0}
                    max={field.sliderMax}
                    step={50}
                    value={Math.min(field.parsed, field.sliderMax)}
                    onChange={(e) => field.setDraft(e.target.value)}
                    className="mt-1 min-h-11 py-3 w-full cursor-pointer"
                  />
                </div>
              ))}
            </div>

            {anyCapped && (
              <p
                role="status"
                className="text-[11px] font-medium text-[#9B2D25]"
              >
                Individual categories are capped at $
                {MAX_MONTHLY_CATEGORY_SPEND.toLocaleString("en-US")}/month for
                realistic modeling.
              </p>
            )}
          </div>
        </div>

        {/* Right: Ranked Results + Stacked Value Breakdown */}
        <div
          className={
            isCompact ? "min-w-0 space-y-4" : "min-w-0 space-y-4 lg:col-span-7"
          }
        >
          {isActive && (
            <p aria-live="polite" className="sr-only">
              {visibleMatches[0]
                ? `Top match: ${visibleMatches[0].card.name}, estimated Year-1 net ${formatNetUsd(visibleMatches[0].firstYearNetValueUsd)}${visibleMatches[0].estimatedFreeNights !== null ? `, ${visibleMatches[0].estimatedFreeNights} free nights` : `, ${visibleMatches[0].totalFirstYearPoints.toLocaleString("en-US")} ${visibleMatches[0].card.pointCurrency}`}.`
                : ""}
            </p>
          )}
          {relaxedChainFilter && (
            <p
              role="status"
              className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-950"
            >
              No card in that program has a ${maxAnnualFee} annual fee—showing
              the strongest ${maxAnnualFee} alternatives instead.
            </p>
          )}

          {visibleMatches.map((match, idx) => {
            const rawOfferUrl = getConfiguredCardOfferUrl(
              match.card.offerEnvVar,
            );
            const ratesAndFeesUrl = match.card.ratesAndFeesEnvVar
              ? getConfiguredCardOfferUrl(match.card.ratesAndFeesEnvVar)
              : null;
            // Master promotions gate + Amex Rates & Fees fail-closed check
            const offerUrl =
              !isCardPromotionsEnabled() ||
              (match.card.issuer === "American Express" && !ratesAndFeesUrl)
                ? null
                : rawOfferUrl;
            const issuerDisclaimer = getIssuerDisclaimer(match.card.issuer);
            const isTop = idx === 0;
            const isNegative = match.firstYearNetValueUsd < 0;
            const totalPositiveUsd =
              match.spendEarnValueUsd +
              match.welcomeBonusValueUsd +
              match.conservativePerksValueUsd;
            const spendPct =
              totalPositiveUsd > 0
                ? Math.round((match.spendEarnValueUsd / totalPositiveUsd) * 100)
                : 0;
            const bonusPct =
              totalPositiveUsd > 0
                ? Math.round(
                    (match.welcomeBonusValueUsd / totalPositiveUsd) * 100,
                  )
                : 0;
            const perksPct = Math.max(0, 100 - spendPct - bonusPct);

            return (
              <div
                key={match.card.id}
                className={`rounded-2xl border p-4 sm:p-5 transition-all ${
                  isTop
                    ? "border-[#0B2228] bg-[#FAF8F3] shadow-sm"
                    : "border-[#C9D6D4] bg-white"
                }`}
              >
                {/* Stacked on mobile -> side-by-side on sm+ so 390px never crushes titles */}
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider shrink-0 whitespace-nowrap ${
                          isTop
                            ? "bg-primary-700 text-white"
                            : "bg-[#EFF5F3] text-[#143D46]"
                        }`}
                      >
                        {isTop ? "Top Match" : `#${idx + 1} Option`}
                      </span>
                      <span className="text-xs font-medium text-[#53676C]">
                        {match.card.issuer} · ${match.card.annualFee}/yr fee
                      </span>
                    </div>
                    <h3 className="font-editorial mt-2 text-lg sm:text-xl font-bold leading-snug text-[#0B2228]">
                      {match.card.name}
                    </h3>
                    <p className="mt-1 text-xs sm:text-sm text-[#53676C]">
                      {match.whyItFits}
                    </p>
                  </div>

                  {/* Key Metrics Readout */}
                  <div className="flex w-full sm:w-auto items-center justify-between sm:justify-start gap-3 rounded-xl border border-[#C9D6D4] bg-white px-3.5 py-2.5 shrink-0">
                    <div className="text-left sm:text-right">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#53676C]">
                        Est. Year-1 Net
                      </p>
                      <p
                        className={`font-editorial text-xl font-bold tabular-nums ${
                          isNegative ? "text-[#B91C1C]" : "text-[#0F766E]"
                        }`}
                      >
                        {formatNetUsd(match.firstYearNetValueUsd)}
                      </p>
                    </div>
                    <div className="h-8 w-px bg-[#DCE5E3]" aria-hidden="true" />
                    <div className="text-right">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#53676C]">
                        {match.estimatedFreeNights !== null
                          ? "Free Nights"
                          : "Year-1 Miles"}
                      </p>
                      <p className="font-editorial text-xl font-bold tabular-nums text-[#0B2228]">
                        {match.estimatedFreeNights !== null
                          ? match.estimatedFreeNights === 0
                            ? "0"
                            : `~${match.estimatedFreeNights}`
                          : `${Math.round(match.totalFirstYearPoints / 1000).toLocaleString("en-US")}k`}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Precision Year-1 Value Breakdown Bar */}
                {totalPositiveUsd > 0 && (
                  <div className="mt-4 rounded-xl border border-[#DCE5E3] bg-white px-3.5 py-2.5">
                    <div
                      className="flex h-2 w-full overflow-hidden rounded-full bg-[#EFF5F3]"
                      role="img"
                      aria-label={`Year-1 gross value breakdown: $${match.spendEarnValueUsd} spend earn, $${match.welcomeBonusValueUsd} welcome bonus, $${match.conservativePerksValueUsd} credits`}
                    >
                      {spendPct > 0 && (
                        <div
                          className="h-full bg-[#0B2228]"
                          style={{ width: `${spendPct}%` }}
                        />
                      )}
                      {bonusPct > 0 && (
                        <div
                          className="h-full bg-[#0F766E]"
                          style={{ width: `${bonusPct}%` }}
                        />
                      )}
                      {perksPct > 0 && (
                        <div
                          className="h-full bg-primary-700"
                          style={{ width: `${perksPct}%` }}
                        />
                      )}
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[#53676C] tabular-nums">
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          className="h-2 w-2 rounded-full bg-[#0B2228]"
                          aria-hidden="true"
                        />
                        Spend:{" "}
                        <strong className="text-[#0B2228]">
                          ${match.spendEarnValueUsd}
                        </strong>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          className="h-2 w-2 rounded-full bg-[#0F766E]"
                          aria-hidden="true"
                        />
                        Welcome:{" "}
                        <strong className="text-[#0B2228]">
                          ${match.welcomeBonusValueUsd}
                        </strong>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          className="h-2 w-2 rounded-full bg-primary-700"
                          aria-hidden="true"
                        />
                        Credits:{" "}
                        <strong className="text-[#0B2228]">
                          ${match.conservativePerksValueUsd}
                        </strong>
                      </span>
                      <span className="ml-auto font-medium text-[#53676C]">
                        Fee: -${match.card.annualFee}
                      </span>
                    </div>
                  </div>
                )}

                {/* Highlights */}
                <ul className="mt-3.5 space-y-1.5 text-xs text-slate-700">
                  {match.card.highlights
                    .slice(0, isCompact ? 2 : 3)
                    .map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <Check
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F766E]"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                </ul>

                {/* Actions */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#DCE5E3] pt-3.5">
                  <div className="text-xs text-[#53676C] tabular-nums">
                    Ongoing earn:{" "}
                    <strong className="text-[#0B2228]">
                      {match.annualSpendPoints.toLocaleString("en-US")} pts/yr
                    </strong>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {offerUrl ? (
                      <a
                        href={offerUrl}
                        target="_blank"
                        rel="sponsored noopener noreferrer"
                        className="inline-flex min-h-11 lg:min-h-9 items-center gap-1.5 rounded-full bg-primary-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-primary-800"
                      >
                        <span>
                          Check Current Offer
                          <span className="sr-only">
                            {" "}
                            for {match.card.name}
                          </span>
                        </span>
                        <ExternalLink
                          className="h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        />
                      </a>
                    ) : null}
                    <Link
                      href={`/blog/${match.card.guideSlug}`}
                      className={`inline-flex min-h-11 lg:min-h-9 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                        offerUrl
                          ? "border border-[#647D80] bg-white text-[#143D46] hover:bg-[#EFF5F3]"
                          : "bg-[#0B2228] text-white hover:bg-[#143D46]"
                      }`}
                    >
                      <span>
                        Read Full 2027 Guide
                        <span className="sr-only"> for {match.card.name}</span>
                      </span>
                      <ArrowRight
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </div>

                {(issuerDisclaimer || ratesAndFeesUrl) && (
                  <p className="mt-2.5 text-[11px] leading-relaxed text-[#53676C]">
                    {issuerDisclaimer ? <span>{issuerDisclaimer}</span> : null}
                    {ratesAndFeesUrl ? (
                      <>
                        {issuerDisclaimer ? " " : null}
                        <a
                          href={ratesAndFeesUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold text-[#143D46] underline hover:text-primary-700"
                        >
                          See Rates &amp; Fees
                          <span className="sr-only">
                            {" "}
                            for {match.card.name}
                          </span>
                        </a>
                        .
                      </>
                    ) : null}
                  </p>
                )}
              </div>
            );
          })}

          {/* Companion Points Tools Strip (full mode) */}
          {!isCompact && (
            <div className="rounded-2xl border border-[#C9D6D4] bg-[#EFF5F3]/75 p-4">
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#143D46] mb-3">
                <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Tools That Multiply These Points</span>
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {tools.map((tool) => (
                  <div
                    key={tool.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#C9D6D4] bg-white p-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#0B2228]">
                        {tool.name}
                      </p>
                      <p className="mt-0.5 text-[11px] leading-snug text-[#53676C]">
                        {tool.bestFor}
                      </p>
                    </div>
                    {tool.url ? (
                      <a
                        href={tool.url}
                        target="_blank"
                        rel={
                          tool.isAffiliate
                            ? "sponsored noopener noreferrer"
                            : "noopener noreferrer"
                        }
                        className="shrink-0 inline-flex min-h-11 lg:min-h-9 items-center gap-1 rounded-full border border-[#647D80] bg-[#FAF8F3] px-3.5 py-1 text-[11px] font-semibold text-[#143D46] hover:bg-[#EFF5F3]"
                      >
                        <span>
                          Explore
                          <span className="sr-only"> {tool.name}</span>
                        </span>
                        <ExternalLink
                          className="h-3 w-3 shrink-0"
                          aria-hidden="true"
                        />
                      </a>
                    ) : (
                      <Link
                        href="/blog/category/money"
                        className="shrink-0 inline-flex min-h-11 lg:min-h-9 items-center rounded-full border border-[#647D80] bg-[#FAF8F3] px-3.5 py-1 text-[11px] font-semibold text-[#143D46] hover:bg-[#EFF5F3]"
                      >
                        Guides
                        <span className="sr-only"> for {tool.name}</span>
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Owned-Audience Email Capture Loop */}
          <div
            data-surface="dark"
            className="rounded-2xl bg-[#0B2228] p-5 text-white"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#FFF5EE]">
                <Bell className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-[#FFF5EE]">
                  Get 2027 elevated welcome-offer &amp; 30%+ transfer bonus
                  alerts
                </p>
                <p className="mt-0.5 text-xs text-[#EFF5F3]/80">
                  Biweekly radar when Hilton, Hyatt, Amex, or Chase bonuses jump
                  above baseline. Zero spam.
                </p>
                {emailStatus === "success" ? (
                  <p
                    ref={successRef}
                    tabIndex={-1}
                    role="status"
                    className="mt-3 text-xs font-semibold text-emerald-300"
                  >
                    You’re on the 2027 Points &amp; Bonus Radar list.
                  </p>
                ) : (
                  <form
                    onSubmit={handleSavePlan}
                    className="mt-3 flex flex-col gap-2 sm:flex-row"
                  >
                    <label
                      htmlFor={`calc-alert-email-${variant}`}
                      className="sr-only"
                    >
                      Email address for bonus alerts
                    </label>
                    <input
                      id={`calc-alert-email-${variant}`}
                      type="email"
                      inputMode="email"
                      enterKeyHint="send"
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck={false}
                      maxLength={254}
                      autoComplete="email"
                      required
                      disabled={!hydrated || emailStatus === "loading"}
                      aria-invalid={emailStatus === "error" || undefined}
                      aria-describedby={
                        emailStatus === "error" ? alertErrorId : undefined
                      }
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (emailStatus === "error") setEmailStatus("idle");
                      }}
                      placeholder="you@example.com"
                      className={`min-w-0 min-h-11 flex-1 rounded-xl border bg-white/10 px-3.5 py-2 text-base sm:text-sm text-white placeholder:text-white/75 focus:ring-2 ${
                        emailStatus === "error"
                          ? "border-rose-400 focus:border-rose-300 focus:ring-rose-400/40"
                          : "border-white/50 focus:border-white focus:ring-white/40"
                      }`}
                    />
                    <button
                      type="submit"
                      disabled={!hydrated || emailStatus === "loading"}
                      className="min-h-11 shrink-0 rounded-xl bg-primary-700 px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-primary-800 disabled:opacity-50"
                    >
                      {emailStatus === "loading"
                        ? "Saving…"
                        : "Send Bonus Alerts"}
                    </button>
                  </form>
                )}
                {emailStatus === "error" && (
                  <p
                    id={alertErrorId}
                    role="alert"
                    className="mt-2 text-xs text-rose-300"
                  >
                    {emailErrorMsg || mapCalcNewsletterError()}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Transparent Methodology & Advertiser Disclosure */}
          <div className="flex items-start gap-2.5 rounded-xl border border-[#C9D6D4] bg-[#FAF8F3] px-3.5 py-2.5 text-[11px] leading-relaxed text-[#53676C]">
            <ShieldCheck
              className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]"
              aria-hidden="true"
            />
            <p>
              <strong>Estimates &amp; Disclosure:</strong> Valuations (0.6¢
              Hilton, 0.8¢ Marriott, 1.8¢ Hyatt/Amex, 1.9¢ Chase) and welcome
              bonuses are conservative editorial estimates for informational and
              educational purposes only—not financial, legal, or tax advice.
              Verify live rates, fees, and terms directly with each issuer.
              Faroway may earn a commission from partner links at no cost to
              you.{" "}
              <Link
                href="/disclosure"
                className="font-semibold text-[#143D46] underline hover:text-primary-700"
              >
                Read our Advertiser Disclosure
              </Link>
              .
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
