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
  getPointsToolOffers,
  MAX_MONTHLY_CATEGORY_SPEND,
  parseSafePublicHttpsUrl,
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
  newsletterSource?: "calculator" | "landing" | "blog";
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
  };
  return parseSafePublicHttpsUrl(map[envVar]);
}

export function HotelPointsCalculator({
  variant = "full",
  defaultChain = "any",
  defaultGoal = "hotel_nights",
  heading = "2027 Free Hotel Nights & Travel Card Calculator",
  subheading = "Plug in your realistic monthly spend to compare Year-1 free nights, fee breakeven, and net point value—no signup required.",
  newsletterSource = "calculator",
}: HotelPointsCalculatorProps) {
  const isCompact = variant === "compact";
  const hydrated = useHydrated();
  const [goal, setGoal] = useState<CalculatorGoal>(defaultGoal);
  const [preferredChain, setPreferredChain] = useState<"any" | CardChain>(
    defaultChain,
  );
  const [maxAnnualFee, setMaxAnnualFee] = useState<0 | 150 | 1000>(1000);
  const [monthlyDining, setMonthlyDining] = useState(500);
  const [monthlyGroceries, setMonthlyGroceries] = useState(600);
  const [monthlyTravel, setMonthlyTravel] = useState(350);
  const [monthlyOther, setMonthlyOther] = useState(1200);

  // Owned-audience email capture state
  const [email, setEmail] = useState("");
  const [emailStatus, setEmailStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const submittingRef = useRef(false);
  const activeRef = useRef(true);

  useEffect(() => {
    activeRef.current = true;
    return () => {
      activeRef.current = false;
    };
  }, []);

  const totalMonthlySpend =
    monthlyDining + monthlyGroceries + monthlyTravel + monthlyOther;

  const { matches, relaxedChainFilter } = useMemo(
    () =>
      calculateCardMatches({
        goal,
        preferredChain,
        monthlyDining,
        monthlyGroceries,
        monthlyTravel,
        monthlyOther,
        maxAnnualFee,
      }),
    [
      goal,
      preferredChain,
      monthlyDining,
      monthlyGroceries,
      monthlyTravel,
      monthlyOther,
      maxAnnualFee,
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
        setEmail("");
      } else {
        setEmailStatus("error");
      }
    } catch {
      if (activeRef.current) setEmailStatus("error");
    } finally {
      submittingRef.current = false;
    }
  };

  return (
    <section
      aria-label="Travel points and free hotel nights calculator"
      className={
        isCompact
          ? "my-10 rounded-2xl border border-[#DCE5E3] bg-white p-5 sm:p-7 shadow-sm"
          : "rounded-3xl border border-[#DCE5E3] bg-white p-6 sm:p-8 lg:p-10 shadow-xl shadow-[#143D46]/[0.06]"
      }
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#DCE5E3] pb-5">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#EFF5F3] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#0F766E]">
            <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
            <span>2027 Interactive Valuation Tool</span>
          </div>
          <h2
            className={
              isCompact
                ? "font-editorial mt-2.5 text-2xl font-bold text-slate-900"
                : "font-editorial mt-3 text-2xl sm:text-3xl font-bold text-slate-900"
            }
          >
            {heading}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[#53676C]">
            {subheading}
          </p>
        </div>
        <div className="rounded-xl border border-[#DCE5E3] bg-[#FAF8F3] px-4 py-2.5 text-right">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#53676C]">
            Annual Spend Modeled
          </p>
          <p className="font-editorial text-xl font-bold tabular-nums text-[#143D46]">
            ${(totalMonthlySpend * 12).toLocaleString()}
          </p>
        </div>
      </div>

      {/* Controls + Results Grid */}
      <div
        className={
          isCompact
            ? "mt-6 space-y-6"
            : "mt-8 grid gap-8 lg:grid-cols-12 lg:items-start"
        }
      >
        {/* Left: Controls */}
        <div
          className={
            isCompact ? "min-w-0 space-y-5" : "min-w-0 space-y-6 lg:col-span-5"
          }
        >
          {/* Goal selector */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#53676C] mb-2.5">
              1. Primary Travel Goal
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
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
                        ? "border-[#143D46] bg-[#143D46] text-white shadow-sm"
                        : "border-[#DCE5E3] bg-[#FAF8F3] text-slate-800 hover:border-[#143D46]/40 hover:bg-[#EFF5F3]"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Loyalty Chain & Annual Fee */}
          <div className="space-y-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#53676C] mb-2">
                2. Preferred Program
              </p>
              <div className="flex flex-wrap gap-2">
                {CHAINS.map((c) => {
                  const active = preferredChain === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setPreferredChain(c.id)}
                      aria-pressed={active}
                      className={`min-h-11 sm:min-h-9 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        active
                          ? "border-primary-700 bg-primary-700 text-white"
                          : "border-[#DCE5E3] bg-white text-slate-700 hover:bg-[#EFF5F3]"
                      }`}
                    >
                      {c.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#53676C] mb-2">
                3. Annual Fee Comfort
              </p>
              <div className="flex flex-wrap gap-2">
                {FEE_CAPS.map((cap) => {
                  const active = maxAnnualFee === cap.value;
                  return (
                    <button
                      key={cap.value}
                      type="button"
                      onClick={() => setMaxAnnualFee(cap.value)}
                      aria-pressed={active}
                      className={`min-h-11 sm:min-h-9 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        active
                          ? "border-[#143D46] bg-[#143D46] text-white"
                          : "border-[#DCE5E3] bg-white text-slate-700 hover:bg-[#EFF5F3]"
                      }`}
                    >
                      {cap.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Monthly Spend Inputs (text-base sm:text-sm prevents iOS zoom) */}
          <div className="rounded-2xl border border-[#DCE5E3] bg-[#FAF8F3] p-4 space-y-3.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#53676C]">
              4. Monthly Card Spend (USD)
            </p>
            <div className="grid grid-cols-2 gap-3">
              {[
                {
                  id: "calc-dining",
                  label: "Dining & Coffee",
                  value: monthlyDining,
                  setter: setMonthlyDining,
                },
                {
                  id: "calc-groceries",
                  label: "U.S. Groceries",
                  value: monthlyGroceries,
                  setter: setMonthlyGroceries,
                },
                {
                  id: "calc-travel",
                  label: "Flights & Hotels",
                  value: monthlyTravel,
                  setter: setMonthlyTravel,
                },
                {
                  id: "calc-other",
                  label: "Everyday Other",
                  value: monthlyOther,
                  setter: setMonthlyOther,
                },
              ].map((field) => (
                <div key={field.id}>
                  <label
                    htmlFor={field.id}
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    {field.label}
                  </label>
                  <div className="relative">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-500"
                    >
                      $
                    </span>
                    <input
                      id={field.id}
                      type="number"
                      inputMode="numeric"
                      min={0}
                      max={MAX_MONTHLY_CATEGORY_SPEND}
                      step={50}
                      value={field.value}
                      onChange={(e) => {
                        const parsed = Number.parseInt(e.target.value, 10);
                        field.setter(
                          Number.isFinite(parsed) ? sanitizeSpend(parsed) : 0,
                        );
                      }}
                      className="w-full min-h-11 rounded-xl border border-[#DCE5E3] bg-white pl-7 pr-3 py-2 text-base sm:text-sm font-semibold tabular-nums text-slate-900 focus:border-[#143D46] focus:outline-none focus:ring-2 focus:ring-[#143D46]"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Ranked Results */}
        <div
          className={
            isCompact ? "min-w-0 space-y-4" : "min-w-0 space-y-4 lg:col-span-7"
          }
        >
          {relaxedChainFilter && (
            <p className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs text-amber-950">
              No card in that program has a ${maxAnnualFee} annual fee—showing
              the best-matching ${maxAnnualFee} card options instead.
            </p>
          )}
          {visibleMatches.map((match, idx) => {
            const offerUrl = getConfiguredCardOfferUrl(match.card.offerEnvVar);
            const isTop = idx === 0;
            return (
              <div
                key={match.card.id}
                className={`rounded-2xl border p-5 transition-all ${
                  isTop
                    ? "border-[#143D46] bg-[#FAF8F3] shadow-md shadow-[#143D46]/5"
                    : "border-[#DCE5E3] bg-white"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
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
                    <h3 className="font-editorial mt-2 text-lg sm:text-xl font-bold text-slate-900">
                      {match.card.name}
                    </h3>
                    <p className="mt-1 text-xs sm:text-sm text-[#53676C]">
                      {match.whyItFits}
                    </p>
                  </div>

                  {/* Key Metrics Pill */}
                  <div className="flex items-center gap-3 rounded-xl border border-[#DCE5E3] bg-white px-3.5 py-2.5">
                    <div className="text-right">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-[#53676C]">
                        Est. Year-1 Net
                      </p>
                      <p className="font-editorial text-xl font-bold tabular-nums text-[#0F766E]">
                        +$
                        {Math.max(
                          0,
                          match.firstYearNetValueUsd,
                        ).toLocaleString()}
                      </p>
                    </div>
                    <div className="h-8 w-px bg-[#DCE5E3]" aria-hidden="true" />
                    <div className="text-right">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-[#53676C]">
                        Free Nights
                      </p>
                      <p className="font-editorial text-xl font-bold tabular-nums text-[#143D46]">
                        ~{match.estimatedFreeNights}
                      </p>
                    </div>
                  </div>
                </div>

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
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#DCE5E3]/80 pt-3.5">
                  <div className="text-xs text-[#53676C] tabular-nums">
                    Spend earn:{" "}
                    <strong className="text-slate-900">
                      {match.annualSpendPoints.toLocaleString()} pts/yr
                    </strong>{" "}
                    · Welcome est.: {match.card.welcomeBonusLabel}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {offerUrl ? (
                      <a
                        href={offerUrl}
                        target="_blank"
                        rel="sponsored noopener noreferrer"
                        className="inline-flex min-h-11 sm:min-h-9 items-center gap-1.5 rounded-full bg-primary-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-primary-800"
                      >
                        <span>Check Current Offer</span>
                        <ExternalLink
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                      </a>
                    ) : null}
                    <Link
                      href={`/blog/${match.card.guideSlug}`}
                      className={`inline-flex min-h-11 sm:min-h-9 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                        offerUrl
                          ? "border border-[#DCE5E3] bg-white text-[#143D46] hover:bg-[#EFF5F3]"
                          : "bg-[#143D46] text-white hover:bg-[#0E2C33]"
                      }`}
                    >
                      <span>Read Full 2027 Guide</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Companion Points Tools Strip (full mode) */}
          {!isCompact && (
            <div className="rounded-2xl border border-[#DCE5E3] bg-[#EFF5F3]/70 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#143D46] mb-3">
                <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Tools That Multiply These Points</span>
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {tools.map((tool) => (
                  <div
                    key={tool.id}
                    className="flex items-start justify-between gap-2 rounded-xl border border-[#DCE5E3] bg-white p-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900">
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
                        className="shrink-0 inline-flex min-h-11 sm:min-h-9 items-center gap-1 rounded-full bg-[#EFF5F3] px-3 py-1 text-[11px] font-semibold text-[#143D46] hover:bg-[#DCE5E3]"
                      >
                        <span>Explore</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    ) : (
                      <Link
                        href="/blog/category/money"
                        className="shrink-0 inline-flex min-h-11 sm:min-h-9 items-center rounded-full bg-[#EFF5F3] px-3 py-1 text-[11px] font-semibold text-[#143D46] hover:bg-[#DCE5E3]"
                      >
                        Guides
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Owned-Audience Email Capture Loop */}
          <div className="rounded-2xl bg-[#0E2C33] p-5 text-white">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#FFF5EE]">
                <Bell className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-[#FFF5EE]">
                  Get 2027 elevated welcome-offer & 30%+ transfer bonus alerts
                </p>
                <p className="mt-0.5 text-xs text-[#EFF5F3]/80">
                  Biweekly radar when Hilton, Hyatt, Amex, or Chase bonuses jump
                  above baseline. Zero spam.
                </p>
                {emailStatus === "success" ? (
                  <p
                    role="status"
                    className="mt-3 text-xs font-semibold text-emerald-300"
                  >
                    You’re on the 2027 Points & Bonus Radar list.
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
                      autoComplete="email"
                      required
                      disabled={!hydrated || emailStatus === "loading"}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="min-h-11 flex-1 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-base sm:text-sm text-white placeholder:text-white/60 focus:border-white focus:outline-none focus:ring-2 focus:ring-white/40"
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
                  <p role="alert" className="mt-2 text-xs text-rose-300">
                    Could not save right now—please check your email and try
                    again.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Transparent Methodology & Advertiser Disclosure */}
          <div className="flex items-start gap-2 rounded-xl border border-[#DCE5E3] bg-[#FAF8F3] px-3.5 py-2.5 text-[11px] leading-relaxed text-[#53676C]">
            <ShieldCheck
              className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]"
              aria-hidden="true"
            />
            <p>
              <strong>Estimates & Disclosure:</strong> Point valuations (e.g.,
              0.6¢ Hilton, 0.8¢ Marriott, 1.8¢ Hyatt/Amex, 1.9¢ Chase) and
              welcome bonuses are conservative editorial estimates; verify live
              rates, fees, and terms directly with each issuer. Faroway may earn
              a commission from partner links at no cost to you.{" "}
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
