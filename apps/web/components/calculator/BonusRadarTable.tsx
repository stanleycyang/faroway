"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Bell,
  CheckCircle2,
  Clock,
  Loader2,
  Sparkles,
} from "lucide-react";
import {
  BONUS_RADAR_2027,
  type BonusRadarStatus,
} from "@/lib/monetization/wallet-xray";
import { parseSafePublicHttpsUrl } from "@/lib/monetization/card-catalog";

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
};

function statusBadge(status: BonusRadarStatus): {
  label: string;
  classes: string;
} {
  switch (status) {
    case "apply_now":
      return {
        label: "Apply Now · Elevated",
        classes: "bg-emerald-50 text-emerald-900 border-emerald-200",
      };
    case "solid":
      return {
        label: "Solid Offer",
        classes: "bg-[#EFF5F3] text-[#143D46] border-[#C9D6D4]",
      };
    case "wait":
      return {
        label: "Wait · Below High",
        classes: "bg-amber-50 text-amber-900 border-amber-200",
      };
  }
}

export function BonusRadarTable() {
  const [alertCardName, setAlertCardName] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [savedCard, setSavedCard] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  const handleAlertSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || submitting) return;
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/blog/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed, source: "landing" }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setErrorMsg(
          data?.error || "Could not save your alert. Please try again.",
        );
        return;
      }
      setSavedCard(alertCardName);
      setEmail("");
      requestAnimationFrame(() => statusRef.current?.focus());
    } catch {
      setErrorMsg("Network error — please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="overflow-x-auto rounded-3xl border border-[#C9D6D4] bg-white shadow-sm">
        <table className="w-full min-w-[740px] text-left text-sm">
          <caption className="sr-only">
            2027 travel credit card welcome bonus tracker comparing current
            public offers against 24-month historical highs
          </caption>
          <thead className="border-b border-[#DCE5E3] bg-[#0B2228] text-[11px] font-bold uppercase tracking-[0.12em] text-[#EFF5F3]">
            <tr>
              <th scope="col" className="px-5 py-4">
                Card &amp; Fee
              </th>
              <th scope="col" className="px-4 py-4">
                Current Range
              </th>
              <th scope="col" className="px-4 py-4">
                24-Mo High
              </th>
              <th scope="col" className="px-4 py-4">
                Faroway Verdict
              </th>
              <th scope="col" className="px-5 py-4 text-right">
                Next Step
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DCE5E3]">
            {BONUS_RADAR_2027.map((row) => {
              const badge = statusBadge(row.status);
              const offerUrl = parseSafePublicHttpsUrl(
                PUBLIC_CARD_OFFER_URLS[row.offerEnvVar],
              );
              return (
                <tr
                  key={row.cardId}
                  className="hover:bg-[#FAF8F3]/80 transition-colors"
                >
                  <td className="px-5 py-4">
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
                  <td className="px-4 py-4">
                    <p className="font-semibold text-slate-900">
                      {row.currentOfferLabel}
                    </p>
                    <p className="mt-0.5 text-xs text-[#0F766E] tabular-nums">
                      Est. ~$
                      {row.estimatedBonusValueUsd.toLocaleString("en-US")} value
                    </p>
                  </td>
                  <td className="px-4 py-4 text-xs font-medium text-[#374B50]">
                    {row.historicalHighLabel}
                  </td>
                  <td className="px-4 py-4 max-w-xs">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.06em] ${badge.classes}`}
                    >
                      {row.status === "apply_now" ? (
                        <Sparkles className="h-3 w-3" aria-hidden="true" />
                      ) : row.status === "wait" ? (
                        <Clock className="h-3 w-3" aria-hidden="true" />
                      ) : (
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      )}
                      {badge.label}
                    </span>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#53676C]">
                      {row.verdictNote}
                    </p>
                  </td>
                  <td className="px-5 py-4 text-right whitespace-nowrap">
                    {row.status === "wait" ? (
                      <button
                        type="button"
                        onClick={() => {
                          setAlertCardName(row.name);
                          setSavedCard(null);
                          setErrorMsg(null);
                        }}
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[#143D46] bg-white px-4 py-2 text-xs font-semibold text-[#143D46] hover:bg-[#0B2228] hover:text-white transition-colors"
                      >
                        <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Alert on spike</span>
                      </button>
                    ) : offerUrl ? (
                      <a
                        href={offerUrl}
                        target="_blank"
                        rel="noopener noreferrer sponsored"
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-primary-700 hover:bg-primary-800 px-4 py-2 text-xs font-semibold text-white transition-colors"
                      >
                        <span>Check Offer</span>
                        <ArrowUpRight
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                      </a>
                    ) : (
                      <Link
                        href={`/blog/${row.guideSlug}`}
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[#0B2228] hover:bg-[#143D46] px-4 py-2 text-xs font-semibold text-[#FFF5EE] transition-colors"
                      >
                        <span>Read Math</span>
                        <ArrowUpRight
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                      </Link>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Inline Spike Alert Drawer */}
      {alertCardName && (
        <div className="mt-4 rounded-2xl border border-[#143D46] bg-[#EFF5F3] p-5">
          {savedCard ? (
            <div
              ref={statusRef}
              tabIndex={-1}
              role="status"
              className="flex flex-wrap items-center justify-between gap-3"
            >
              <p className="text-sm font-semibold text-emerald-900">
                Alert saved — we&apos;ll email you when{" "}
                <strong>{savedCard}</strong> hits an elevated welcome bonus.
              </p>
              <button
                type="button"
                onClick={() => {
                  setAlertCardName(null);
                  setSavedCard(null);
                }}
                className="text-xs font-semibold text-[#143D46] underline"
              >
                Dismiss
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleAlertSubmit}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.1em] text-[#0F766E]">
                  Elevated Bonus Watchlist
                </p>
                <p className="mt-0.5 text-sm font-semibold text-[#0B2228]">
                  Email me when {alertCardName} jumps above baseline:
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-2 sm:min-w-[340px]">
                <label htmlFor="radar-alert-email" className="sr-only">
                  Email for bonus spike alert
                </label>
                <input
                  id="radar-alert-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  placeholder="you@domain.com"
                  className="flex-1 min-h-11 rounded-xl border border-[#647D80] bg-white px-3.5 py-2 text-base sm:text-sm text-slate-900"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-[#0B2228] hover:bg-[#143D46] px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
                >
                  {submitting ? (
                    <Loader2
                      className="h-3.5 w-3.5 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>Set Alert</span>
                </button>
              </div>
            </form>
          )}
          {errorMsg && (
            <p role="alert" className="mt-2 text-xs font-medium text-rose-700">
              {errorMsg}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
