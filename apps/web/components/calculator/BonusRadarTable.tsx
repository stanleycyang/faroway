"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Bell,
  CheckCircle2,
  Clock,
  Loader2,
  Sparkles,
  X,
} from "lucide-react";
import {
  BONUS_RADAR_2027,
  type BonusRadarEntry,
  type BonusRadarStatus,
} from "@/lib/monetization/wallet-xray";
import {
  AMEX_REQUIRED_DISCLAIMER,
  isCardPromotionsEnabled,
  parseCardOfferUrl,
} from "@/lib/monetization/card-catalog";
import { useHydrated } from "@/hooks/useHydrated";

const PUBLIC_CARD_OFFER_URLS: Record<string, string | undefined> = {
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
  NEXT_PUBLIC_CARD_RATES_AMEX_GOLD:
    process.env.NEXT_PUBLIC_CARD_RATES_AMEX_GOLD,
  NEXT_PUBLIC_CARD_RATES_AMEX_PLATINUM:
    process.env.NEXT_PUBLIC_CARD_RATES_AMEX_PLATINUM,
};

const DRAWER_ID = "bonus-radar-alert-drawer";

function statusBadge(status: BonusRadarStatus): {
  label: string;
  classes: string;
} {
  switch (status) {
    case "apply_now":
      return {
        label: "Above Historical Avg",
        classes: "bg-emerald-50 text-emerald-900 border-emerald-200",
      };
    case "solid":
      return {
        label: "Standard Range",
        classes: "bg-[#EFF5F3] text-[#143D46] border-[#C9D6D4]",
      };
    case "wait":
      return {
        label: "Below Historical High",
        classes: "bg-amber-50 text-amber-900 border-amber-200",
      };
  }
}

function mapRadarError(statusCode?: number): string {
  if (statusCode === 400) {
    return "Please enter a valid email address and try again.";
  }
  if (statusCode === 429) {
    return "Too many attempts right now—please wait a minute and try again.";
  }
  return "Could not save your alert right now. Please try again.";
}

export function BonusRadarTable() {
  const hydrated = useHydrated();
  const [alertCardName, setAlertCardName] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [alertStatus, setAlertStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [savedCard, setSavedCard] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const submittingRef = useRef(false);
  const requestIdRef = useRef(0);
  const activeRef = useRef(true);
  const abortRef = useRef<AbortController | null>(null);
  const rafRef = useRef<number | null>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    activeRef.current = true;
    return () => {
      activeRef.current = false;
      abortRef.current?.abort();
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const closeDrawer = (restoreFocus = true) => {
    abortRef.current?.abort();
    submittingRef.current = false;
    requestIdRef.current += 1;
    setAlertCardName(null);
    setAlertStatus("idle");
    setSavedCard(null);
    setErrorMsg(null);
    if (restoreFocus) {
      rafRef.current = requestAnimationFrame(() =>
        lastTriggerRef.current?.focus(),
      );
    }
  };

  const openAlertForCard = (
    cardName: string,
    triggerEl: HTMLButtonElement | null,
  ) => {
    abortRef.current?.abort();
    submittingRef.current = false;
    requestIdRef.current += 1;
    lastTriggerRef.current = triggerEl;
    setAlertCardName(cardName);
    setAlertStatus("idle");
    setSavedCard(null);
    setErrorMsg(null);
    rafRef.current = requestAnimationFrame(() => {
      drawerRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
      emailInputRef.current?.focus();
    });
  };

  const handleAlertSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hydrated || submittingRef.current) return;
    const trimmed = email.trim();
    if (!trimmed) return;

    const targetCardName = alertCardName;
    const reqId = requestIdRef.current + 1;
    requestIdRef.current = reqId;
    submittingRef.current = true;
    setAlertStatus("loading");
    setErrorMsg(null);
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const timeoutId = window.setTimeout(() => controller.abort(), 15_000);

    try {
      const res = await fetch("/api/blog/newsletter", {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed, source: "landing" }),
      });
      const data = await res.json().catch(() => null);
      if (!activeRef.current || requestIdRef.current !== reqId) return;
      if (res.ok && data?.success === true) {
        setSavedCard(targetCardName);
        setAlertStatus("success");
        setErrorMsg(null);
        setEmail("");
        rafRef.current = requestAnimationFrame(() =>
          statusRef.current?.focus(),
        );
      } else {
        setAlertStatus("error");
        setErrorMsg(mapRadarError(res.status));
      }
    } catch {
      if (!activeRef.current || requestIdRef.current !== reqId) return;
      setAlertStatus("error");
      setErrorMsg(mapRadarError());
    } finally {
      window.clearTimeout(timeoutId);
      if (requestIdRef.current === reqId) {
        submittingRef.current = false;
      }
    }
  };

  const renderActionControl = (row: BonusRadarEntry, fullWidth = false) => {
    const rawOfferUrl = parseCardOfferUrl(
      PUBLIC_CARD_OFFER_URLS[row.offerEnvVar],
    );
    const ratesAndFeesUrl = row.ratesAndFeesEnvVar
      ? parseCardOfferUrl(PUBLIC_CARD_OFFER_URLS[row.ratesAndFeesEnvVar])
      : null;
    // Master promotions gate + Amex Rates & Fees fail-closed check
    const offerUrl =
      !isCardPromotionsEnabled() ||
      (row.issuer === "American Express" && !ratesAndFeesUrl)
        ? null
        : rawOfferUrl;
    const isExpanded = alertCardName === row.name;
    const widthClass = fullWidth ? "w-full justify-center" : "";

    if (row.status === "wait") {
      return (
        <button
          type="button"
          aria-expanded={isExpanded}
          aria-controls={isExpanded ? DRAWER_ID : undefined}
          onClick={(e) => {
            if (isExpanded) {
              closeDrawer(false);
            } else {
              openAlertForCard(row.name, e.currentTarget);
            }
          }}
          className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${widthClass} ${
            isExpanded
              ? "border-[#0B2228] bg-[#0B2228] text-white"
              : "border-[#143D46] bg-white text-[#143D46] hover:bg-[#0B2228] hover:text-white"
          }`}
        >
          <Bell className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            Alert on spike
            <span className="sr-only"> for {row.name}</span>
          </span>
        </button>
      );
    }

    if (offerUrl) {
      return (
        <div
          className={`flex flex-col gap-1 ${fullWidth ? "items-stretch" : "items-end"}`}
        >
          <a
            href={offerUrl}
            target="_blank"
            rel="sponsored noopener noreferrer"
            className={`inline-flex min-h-11 items-center gap-1.5 rounded-full bg-primary-700 hover:bg-primary-800 px-4 py-2 text-xs font-semibold text-white transition-colors whitespace-nowrap ${widthClass}`}
          >
            <span>
              Check Offer
              <span className="sr-only"> for {row.name}</span>
            </span>
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </a>
          {ratesAndFeesUrl ? (
            <a
              href={ratesAndFeesUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[11px] font-semibold text-[#143D46] underline hover:text-primary-700"
            >
              See Rates &amp; Fees
              <span className="sr-only"> for {row.name}</span>
            </a>
          ) : null}
        </div>
      );
    }

    return (
      <Link
        href={`/blog/${row.guideSlug}`}
        className={`inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[#0B2228] hover:bg-[#143D46] px-4 py-2 text-xs font-semibold text-[#FFF5EE] transition-colors whitespace-nowrap ${widthClass}`}
      >
        <span>
          Read Math
          <span className="sr-only"> for {row.name}</span>
        </span>
        <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      </Link>
    );
  };

  return (
    <div>
      {/* Mobile Stacked Card Layout (< md) — zero hidden columns or horizontal clipping */}
      <div className="space-y-3 md:hidden">
        {BONUS_RADAR_2027.map((row) => {
          const badge = statusBadge(row.status);
          return (
            <article
              key={row.cardId}
              className="rounded-2xl border border-[#C9D6D4] bg-white p-4 shadow-xs"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <Link
                    href={`/blog/${row.guideSlug}`}
                    className="inline-flex min-h-11 items-center -my-2 font-semibold text-[#0B2228] hover:text-primary-700 hover:underline"
                  >
                    {row.name}
                  </Link>
                  <p className="text-xs text-[#53676C] tabular-nums">
                    {row.issuer} · ${row.annualFee}/yr
                  </p>
                </div>
                <span
                  className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] ${badge.classes}`}
                >
                  {row.status === "apply_now" ? (
                    <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
                  ) : row.status === "wait" ? (
                    <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                  ) : (
                    <CheckCircle2
                      className="h-3 w-3 shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  {badge.label}
                </span>
              </div>

              <dl className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-[#FAF8F3] p-3 text-xs tabular-nums">
                <div>
                  <dt className="text-[10px] font-bold uppercase tracking-wider text-[#53676C]">
                    Current Range
                  </dt>
                  <dd className="mt-0.5 font-semibold text-slate-900">
                    {row.currentOfferLabel}
                  </dd>
                  <dd className="text-[11px] text-[#0F766E]">
                    Est. ~${row.estimatedBonusValueUsd.toLocaleString("en-US")}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-bold uppercase tracking-wider text-[#53676C]">
                    24-Mo High
                  </dt>
                  <dd className="mt-0.5 font-medium text-[#374B50]">
                    {row.historicalHighLabel}
                  </dd>
                </div>
              </dl>

              <p className="mt-2.5 text-xs leading-relaxed text-[#53676C]">
                {row.verdictNote}
              </p>

              <div className="mt-3">{renderActionControl(row, true)}</div>
            </article>
          );
        })}
      </div>

      {/* Tablet & Desktop Table (md+) */}
      <div
        tabIndex={0}
        role="region"
        aria-label="2027 travel credit card welcome bonus radar"
        className="hidden md:block overflow-x-auto rounded-3xl border border-[#C9D6D4] bg-white shadow-sm"
      >
        <table className="w-full min-w-[680px] text-left text-sm">
          <caption className="sr-only">
            2027 travel credit card welcome bonus tracker comparing current
            public offers against 24-month historical highs
          </caption>
          <thead className="border-b border-[#DCE5E3] bg-[#0B2228] text-[11px] font-bold uppercase tracking-[0.12em] text-[#EFF5F3]">
            <tr>
              <th scope="col" className="px-4 lg:px-5 py-4">
                Card &amp; Fee
              </th>
              <th scope="col" className="px-3 lg:px-4 py-4">
                Current Range
              </th>
              <th scope="col" className="px-3 lg:px-4 py-4">
                24-Mo High
              </th>
              <th scope="col" className="px-3 lg:px-4 py-4">
                Faroway Verdict
              </th>
              <th scope="col" className="px-4 lg:px-5 py-4 text-right">
                Next Step
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DCE5E3]">
            {BONUS_RADAR_2027.map((row) => {
              const badge = statusBadge(row.status);
              return (
                <tr
                  key={row.cardId}
                  className="hover:bg-[#FAF8F3]/80 transition-colors"
                >
                  <td className="px-4 lg:px-5 py-4">
                    <Link
                      href={`/blog/${row.guideSlug}`}
                      className="font-semibold text-[#0B2228] hover:text-primary-700 hover:underline"
                    >
                      {row.name}
                    </Link>
                    <p className="mt-0.5 text-xs text-[#53676C] tabular-nums">
                      {row.issuer} · ${row.annualFee}/yr
                    </p>
                  </td>
                  <td className="px-3 lg:px-4 py-4">
                    <p className="font-semibold text-slate-900">
                      {row.currentOfferLabel}
                    </p>
                    <p className="mt-0.5 text-xs text-[#0F766E] tabular-nums">
                      Est. ~$
                      {row.estimatedBonusValueUsd.toLocaleString("en-US")} value
                    </p>
                  </td>
                  <td className="px-3 lg:px-4 py-4 text-xs font-medium text-[#374B50]">
                    {row.historicalHighLabel}
                  </td>
                  <td className="px-3 lg:px-4 py-4 max-w-xs">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.06em] ${badge.classes}`}
                    >
                      {row.status === "apply_now" ? (
                        <Sparkles
                          className="h-3 w-3 shrink-0"
                          aria-hidden="true"
                        />
                      ) : row.status === "wait" ? (
                        <Clock
                          className="h-3 w-3 shrink-0"
                          aria-hidden="true"
                        />
                      ) : (
                        <CheckCircle2
                          className="h-3 w-3 shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      {badge.label}
                    </span>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#53676C]">
                      {row.verdictNote}
                    </p>
                  </td>
                  <td className="px-4 lg:px-5 py-4 text-right whitespace-nowrap">
                    {renderActionControl(row, false)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Issuer Terms & Non-Endorsement Footnote */}
      <p className="mt-3 text-[11px] leading-relaxed text-[#53676C]">
        {AMEX_REQUIRED_DISCLAIMER} Bonus ranges and estimated values are
        informational only—not financial, legal, or tax advice. Verify live
        welcome offers, rates, and fees directly with each card issuer before
        applying.{" "}
        <Link
          href="/disclosure"
          className="font-semibold text-[#143D46] underline hover:text-primary-700"
        >
          Advertiser Disclosure
        </Link>
        .
      </p>

      {/* Inline Spike Alert Drawer (keyboard Escape, scroll-into-view, focus transfer) */}
      {alertCardName && (
        <div
          ref={drawerRef}
          id={DRAWER_ID}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.preventDefault();
              closeDrawer(true);
            }
          }}
          className="mt-4 rounded-2xl border border-[#143D46] bg-[#EFF5F3] p-5"
        >
          {alertStatus === "success" && savedCard ? (
            <div
              ref={statusRef}
              tabIndex={-1}
              role="status"
              className="flex flex-wrap items-center justify-between gap-3"
            >
              <p className="text-sm font-semibold text-emerald-900">
                Subscribed to the 2027 Bonus Radar alert list — we email
                whenever watched cards like <strong>{savedCard}</strong> jump
                above baseline.
              </p>
              <button
                type="button"
                onClick={() => closeDrawer(true)}
                className="inline-flex min-h-11 items-center rounded-full border border-[#143D46] bg-white px-4 py-1.5 text-xs font-semibold text-[#143D46] hover:bg-[#0B2228] hover:text-white transition-colors"
              >
                Dismiss
              </button>
            </div>
          ) : (
            <form
              onSubmit={(e) => void handleAlertSubmit(e)}
              className="flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold uppercase tracking-[0.1em] text-[#0F766E]">
                    2027 Elevated Bonus Watchlist
                  </p>
                  <button
                    type="button"
                    onClick={() => closeDrawer(true)}
                    aria-label="Close spike alert form"
                    className="lg:hidden inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-[#143D46] hover:bg-[#0B2228]/10"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
                <p className="mt-0.5 text-sm font-semibold text-[#0B2228]">
                  Join the Faroway bonus-spike list (watching{" "}
                  <span className="underline decoration-[#0F766E]/40">
                    {alertCardName}
                  </span>{" "}
                  &amp; top 2027 offers):
                </p>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-start gap-2 lg:min-w-[380px]">
                <div className="flex-1 min-w-0">
                  <label htmlFor="radar-alert-email" className="sr-only">
                    Email for elevated bonus alerts
                  </label>
                  <input
                    ref={emailInputRef}
                    id="radar-alert-email"
                    type="email"
                    inputMode="email"
                    enterKeyHint="send"
                    autoComplete="email"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    maxLength={254}
                    required
                    disabled={!hydrated || alertStatus === "loading"}
                    aria-invalid={alertStatus === "error" || undefined}
                    aria-describedby={
                      alertStatus === "error" ? "radar-alert-error" : undefined
                    }
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (alertStatus === "error") {
                        setAlertStatus("idle");
                        setErrorMsg(null);
                      }
                    }}
                    placeholder="you@domain.com"
                    className={`w-full min-w-0 min-h-11 rounded-xl border bg-white px-3.5 py-2 text-base sm:text-sm text-slate-900 disabled:opacity-60 ${
                      alertStatus === "error"
                        ? "border-rose-600 focus:border-rose-700"
                        : "border-[#647D80] focus:border-[#0B2228]"
                    }`}
                  />
                  {alertStatus === "error" && errorMsg && (
                    <p
                      id="radar-alert-error"
                      role="alert"
                      className="mt-1.5 text-xs font-medium text-rose-700"
                    >
                      {errorMsg}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="submit"
                    disabled={!hydrated || alertStatus === "loading"}
                    className="inline-flex min-h-11 flex-1 sm:flex-initial shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#0B2228] hover:bg-[#143D46] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap disabled:opacity-60"
                  >
                    {alertStatus === "loading" ? (
                      <Loader2
                        className="h-3.5 w-3.5 animate-spin"
                        aria-hidden="true"
                      />
                    ) : (
                      <Bell
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    <span>
                      {alertStatus === "loading" ? "Saving…" : "Set Alert"}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => closeDrawer(true)}
                    className="hidden lg:inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl border border-[#647D80] bg-white px-3.5 py-2 text-xs font-semibold text-[#143D46] hover:bg-[#0B2228]/5"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
