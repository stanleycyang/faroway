"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  Check,
  CheckCircle2,
  CreditCard,
  Loader2,
  ShieldAlert,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import {
  AUDITABLE_CARDS_2027,
  auditWallet,
  getDefaultCheckedCreditIds,
  type CardAuditVerdict,
} from "@/lib/monetization/wallet-xray";
import {
  MAX_MONTHLY_CATEGORY_SPEND,
  sanitizeSpend,
} from "@/lib/monetization/card-catalog";

interface WalletXRayAuditorProps {
  onSwitchToNextCard?: () => void;
}

const DEFAULT_WALLET_IDS = ["amex-platinum", "chase-sapphire-preferred"];

function verdictBadgeStyles(verdict: CardAuditVerdict): {
  label: string;
  classes: string;
  icon: typeof CheckCircle2;
} {
  switch (verdict) {
    case "keep":
      return {
        label: "KEEP",
        classes: "bg-emerald-50 text-emerald-900 border-emerald-200",
        icon: CheckCircle2,
      };
    case "optimize":
      return {
        label: "WATCH / OPTIMIZE",
        classes: "bg-amber-50 text-amber-900 border-amber-200",
        icon: AlertTriangle,
      };
    case "cancel_or_downgrade":
      return {
        label: "CANCEL OR DOWNGRADE",
        classes: "bg-rose-50 text-rose-900 border-rose-200",
        icon: ShieldAlert,
      };
  }
}

export function WalletXRayAuditor({
  onSwitchToNextCard,
}: WalletXRayAuditorProps) {
  const [selectedCardIds, setSelectedCardIds] =
    useState<string[]>(DEFAULT_WALLET_IDS);
  const [checkedCreditIds, setCheckedCreditIds] = useState<string[]>(() =>
    getDefaultCheckedCreditIds(),
  );
  const [monthlySpend, setMonthlySpend] = useState(2500);
  const [spendDraft, setSpendDraft] = useState("2500");

  // Owned-audience reminder capture
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [saved, setSaved] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  const summary = useMemo(
    () =>
      auditWallet({
        selectedCardIds,
        checkedCreditIds,
        monthlyWalletSpendUsd: monthlySpend,
      }),
    [selectedCardIds, checkedCreditIds, monthlySpend],
  );

  const toggleCard = (cardId: string) => {
    setSelectedCardIds((prev) =>
      prev.includes(cardId)
        ? prev.filter((id) => id !== cardId)
        : [...prev, cardId],
    );
  };

  const toggleCredit = (creditId: string) => {
    setCheckedCreditIds((prev) =>
      prev.includes(creditId)
        ? prev.filter((id) => id !== creditId)
        : [...prev, creditId],
    );
  };

  const handleSpendDraftChange = (raw: string) => {
    const digitsOnly = raw.replace(/[^\d]/g, "");
    setSpendDraft(digitsOnly);
    if (digitsOnly === "") {
      setMonthlySpend(0);
      return;
    }
    setMonthlySpend(sanitizeSpend(Number(digitsOnly)));
  };

  const handleSpendBlur = () => {
    setSpendDraft(String(monthlySpend));
  };

  const handleReminderSubmit = async (e: React.FormEvent) => {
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
          data?.error ||
            "Could not save your alert right now. Please try again.",
        );
        return;
      }
      setSaved(true);
      setEmail("");
      requestAnimationFrame(() => statusRef.current?.focus());
    } catch {
      setErrorMsg("Network error — please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const liveAnnouncement =
    summary.cards.length === 0
      ? "Select at least one credit card above to run your annual fee audit."
      : `Audited ${summary.cards.length} cards totaling $${summary.totalAnnualFeesUsd} in annual fees. Net return is ${summary.totalNetValueUsd >= 0 ? "+" : "-"}$${Math.abs(summary.totalNetValueUsd)} per year, with $${summary.totalUnusedCreditsUsd} in unused credits.`;

  return (
    <div className="rounded-3xl border border-[#C9D6D4] bg-white shadow-xl shadow-[#0B2228]/[0.06] overflow-hidden">
      <p aria-live="polite" className="sr-only">
        {liveAnnouncement}
      </p>

      {/* Top Obsidian-Teal Portfolio Summary Strip */}
      <div className="bg-[#0B2228] px-5 sm:px-8 py-6 text-white border-b border-white/10">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-emerald-300">
              Wallet X-Ray · Honest Annual Fee Math
            </p>
            <h2 className="font-editorial mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Are your annual fees actually paying off?
            </h2>
          </div>
          {summary.cards.length > 0 && (
            <div className="inline-flex items-center gap-2 self-start sm:self-center rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-[#FFF5EE] tabular-nums">
              <span>Wallet Score</span>
              <span className="font-bold text-emerald-300">
                {summary.walletScore}/100
              </span>
            </div>
          )}
        </div>

        <dl className="mt-5 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 tabular-nums">
          <div className="rounded-2xl border border-white/15 bg-white/[0.05] px-4 py-3">
            <dt className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#EFF5F3]/75">
              Annual Fees Paid
            </dt>
            <dd className="mt-1 font-editorial text-2xl font-bold text-white">
              ${summary.totalAnnualFeesUsd.toLocaleString("en-US")}
            </dd>
          </div>
          <div className="rounded-2xl border border-white/15 bg-white/[0.05] px-4 py-3">
            <dt className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#EFF5F3]/75">
              Real Value Claimed
            </dt>
            <dd className="mt-1 font-editorial text-2xl font-bold text-[#FFF5EE]">
              ${summary.totalValueExtractedUsd.toLocaleString("en-US")}
            </dd>
          </div>
          <div className="rounded-2xl border border-white/15 bg-white/[0.05] px-4 py-3">
            <dt className="text-[11px] font-semibold uppercase tracking-[0.1em] text-amber-200">
              Unused Credits
            </dt>
            <dd className="mt-1 font-editorial text-2xl font-bold text-amber-300">
              ${summary.totalUnusedCreditsUsd.toLocaleString("en-US")}
            </dd>
          </div>
          <div className="rounded-2xl border border-white/15 bg-white/[0.08] px-4 py-3">
            <dt className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#EFF5F3]/80">
              Net Wallet Return
            </dt>
            <dd
              className={`mt-1 font-editorial text-2xl font-bold flex items-center gap-1.5 ${
                summary.totalNetValueUsd >= 0
                  ? "text-emerald-300"
                  : "text-rose-300"
              }`}
            >
              {summary.totalNetValueUsd >= 0 ? (
                <TrendingUp className="h-5 w-5 shrink-0" aria-hidden="true" />
              ) : (
                <TrendingDown className="h-5 w-5 shrink-0" aria-hidden="true" />
              )}
              <span>
                {summary.totalNetValueUsd >= 0 ? "+" : "-"}$
                {Math.abs(summary.totalNetValueUsd).toLocaleString("en-US")}/yr
              </span>
            </dd>
          </div>
        </dl>
      </div>

      {/* Step 1: Select Cards & Monthly Spend */}
      <div className="p-5 sm:p-8 border-b border-[#DCE5E3] bg-[#FAF8F3]/70">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="flex-1">
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#143D46]">
              1. Tap the travel cards you currently hold (no bank login needed)
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {AUDITABLE_CARDS_2027.map((card) => {
                const active = selectedCardIds.includes(card.id);
                return (
                  <button
                    key={card.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleCard(card.id)}
                    className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                      active
                        ? "border-[#0B2228] bg-[#0B2228] text-white shadow-xs"
                        : "border-[#647D80] bg-white text-[#143D46] hover:border-[#0B2228] hover:bg-[#EFF5F3]"
                    }`}
                  >
                    <span
                      className={`flex h-4 w-4 items-center justify-center rounded-full ${
                        active
                          ? "bg-emerald-400 text-[#0B2228]"
                          : "border border-[#647D80]"
                      }`}
                      aria-hidden="true"
                    >
                      {active && <Check className="h-3 w-3 stroke-[3]" />}
                    </span>
                    <span>{card.shortName}</span>
                    <span
                      className={`text-[11px] tabular-nums ${
                        active ? "text-[#EFF5F3]/80" : "text-[#53676C]"
                      }`}
                    >
                      ${card.annualFee}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="w-full lg:w-64 shrink-0">
            <label
              htmlFor="xray-monthly-spend"
              className="block text-xs font-bold uppercase tracking-[0.12em] text-[#143D46]"
            >
              Total Monthly Spend ($)
            </label>
            <input
              id="xray-monthly-spend"
              type="text"
              inputMode="numeric"
              value={spendDraft}
              onChange={(e) => handleSpendDraftChange(e.target.value)}
              onBlur={handleSpendBlur}
              className="mt-2 w-full min-h-11 rounded-xl border border-[#647D80] bg-white px-3.5 py-2 text-base sm:text-sm font-semibold text-slate-900 tabular-nums focus:border-[#0B2228]"
              aria-describedby="xray-spend-note"
            />
            <p id="xray-spend-note" className="mt-1 text-[11px] text-[#53676C]">
              Scored only on earn *above* a free 2% cash-back card (max $
              {MAX_MONTHLY_CATEGORY_SPEND.toLocaleString("en-US")}/mo).
            </p>
          </div>
        </div>
      </div>

      {/* Step 2: Per-Card Interactive Credit Audit */}
      <div className="p-5 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#143D46]">
            2. Check only the statement credits you genuinely use every year
          </p>
          <span className="text-xs text-[#53676C]">
            Unchecked credits count as $0 (no issuer hype)
          </span>
        </div>

        {summary.cards.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#647D80] bg-[#FAF8F3] p-8 text-center">
            <CreditCard
              className="mx-auto h-7 w-7 text-[#143D46]"
              aria-hidden="true"
            />
            <p className="mt-2 text-sm font-semibold text-slate-900">
              Tap one or more cards above to audit your annual fees.
            </p>
            <p className="mt-1 text-xs text-[#53676C]">
              We compare your actual credit usage against each card&apos;s fee
              and a free 2% baseline.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 lg:grid-cols-2">
            {summary.cards.map((item) => {
              const badge = verdictBadgeStyles(item.verdict);
              const BadgeIcon = badge.icon;
              return (
                <article
                  key={item.card.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#C9D6D4] bg-white p-5 shadow-xs"
                >
                  <div>
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#DCE5E3] pb-4">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#53676C]">
                          {item.card.issuer} · ${item.card.annualFee}/yr fee
                        </p>
                        <h3 className="font-editorial mt-0.5 text-xl font-bold text-[#0B2228]">
                          {item.card.name}
                        </h3>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-[0.08em] ${badge.classes}`}
                      >
                        <BadgeIcon
                          className="h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        />
                        {badge.label}
                      </span>
                    </div>

                    {/* Numeric Verdict Strip */}
                    <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2 rounded-xl bg-[#FAF8F3] px-4 py-3 tabular-nums">
                      <div>
                        <span className="text-xs font-medium text-[#53676C]">
                          Net annual return
                        </span>
                        <p
                          className={`font-editorial text-2xl font-bold ${
                            item.netAnnualValueUsd >= 0
                              ? "text-emerald-800"
                              : "text-rose-700"
                          }`}
                        >
                          {item.netAnnualValueUsd >= 0 ? "+" : "-"}$
                          {Math.abs(item.netAnnualValueUsd).toLocaleString(
                            "en-US",
                          )}
                          /yr
                        </p>
                      </div>
                      <div className="text-right text-xs text-[#53676C]">
                        <p>
                          Credits used:{" "}
                          <strong className="text-slate-900">
                            ${item.claimedCreditsUsd}
                          </strong>{" "}
                          / ${item.totalCreditFaceValueUsd}
                        </p>
                        <p>
                          Spend lift vs 2%:{" "}
                          <strong className="text-slate-900">
                            +${item.estimatedSpendValueUsd}
                          </strong>
                        </p>
                      </div>
                    </div>

                    <p className="mt-3 text-xs font-medium text-[#143D46]">
                      {item.actionHeadline}
                    </p>

                    {/* Statement Credit Checkboxes */}
                    <fieldset className="mt-4 space-y-2">
                      <legend className="sr-only">
                        Statement credits used on {item.card.name}
                      </legend>
                      {item.card.credits.map((credit) => {
                        const checked = checkedCreditIds.includes(credit.id);
                        return (
                          <label
                            key={credit.id}
                            className={`flex min-h-11 cursor-pointer items-start justify-between gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors ${
                              checked
                                ? "border-[#143D46] bg-[#EFF5F3]/75"
                                : "border-[#DCE5E3] bg-white hover:border-[#647D80]"
                            }`}
                          >
                            <span className="flex items-start gap-2.5">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleCredit(credit.id)}
                                className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#647D80] text-[#0B2228] accent-[#0B2228]"
                              />
                              <span>
                                <span className="block text-xs font-semibold text-slate-900">
                                  {credit.label}
                                </span>
                                <span className="block text-[11px] text-[#53676C]">
                                  {credit.note}
                                </span>
                              </span>
                            </span>
                            <span className="shrink-0 text-right tabular-nums">
                              <span className="block text-xs font-bold text-[#0B2228]">
                                ${credit.annualFaceValueUsd}
                              </span>
                              <span className="block text-[10px] uppercase tracking-wider text-[#53676C]">
                                {credit.cadence}
                              </span>
                            </span>
                          </label>
                        );
                      })}
                    </fieldset>
                  </div>

                  {/* Actionable Next Move Footer */}
                  <div className="mt-4 pt-4 border-t border-[#DCE5E3]">
                    {item.verdict === "cancel_or_downgrade" ? (
                      <div className="rounded-xl bg-rose-50/80 border border-rose-200 p-3.5 text-xs">
                        <p className="font-bold text-rose-900">
                          Recommended Exit / Downgrade Path:
                        </p>
                        <p className="mt-1 text-rose-900/90 leading-relaxed">
                          {item.card.downgradePath}
                        </p>
                        {item.replacementCard && (
                          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-rose-200/80">
                            <span className="text-slate-800">
                              Better fit:{" "}
                              <strong>{item.replacementCard.name}</strong> ($
                              {item.replacementCard.annualFee}/yr)
                            </span>
                            {onSwitchToNextCard ? (
                              <button
                                type="button"
                                onClick={onSwitchToNextCard}
                                className="inline-flex items-center gap-1 font-bold text-[#143D46] hover:text-primary-700 underline"
                              >
                                <span>Model switch</span>
                                <ArrowRight
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                              </button>
                            ) : (
                              <Link
                                href="/calculator"
                                className="inline-flex items-center gap-1 font-bold text-[#143D46] hover:text-primary-700 underline"
                              >
                                <span>Model switch</span>
                                <ArrowRight
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                              </Link>
                            )}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="text-[#53676C]">
                          {item.unusedCreditsUsd > 0
                            ? `$${item.unusedCreditsUsd} in unused credits still available`
                            : "Capturing 100% of statement credits"}
                        </span>
                        <Link
                          href={`/blog/${item.card.guideSlug}`}
                          className="inline-flex items-center gap-1 font-semibold text-[#143D46] hover:text-primary-700"
                        >
                          <span>Full card breakdown</span>
                          <ArrowRight
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                        </Link>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Inline Owned-Audience Reminder Capture */}
        <div className="mt-7 rounded-2xl border border-[#143D46]/20 bg-[#EFF5F3] p-5 sm:p-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#0F766E]">
                <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Stop Losing Credits to Breakage</span>
              </div>
              <h3 className="font-editorial mt-1 text-lg sm:text-xl font-bold text-[#0B2228]">
                Get quarterly credit reminders &amp; elevated-bonus alerts
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-[#374B50]">
                {summary.totalUnusedCreditsUsd > 0
                  ? `You currently have $${summary.totalUnusedCreditsUsd.toLocaleString("en-US")}/yr in unchecked credits. Join our free alert list for credit reminders, transfer-bonus drops, and all-time-high welcome offers.`
                  : "Join our free alert list for monthly credit checklists, 30% transfer-bonus alerts, and all-time-high welcome offers."}
              </p>
            </div>

            <div className="w-full lg:w-auto lg:min-w-[340px]">
              {saved ? (
                <div
                  ref={statusRef}
                  tabIndex={-1}
                  role="status"
                  className="flex items-center gap-2 rounded-xl border border-emerald-300 bg-white px-4 py-3 text-sm font-semibold text-emerald-900"
                >
                  <Sparkles
                    className="h-4 w-4 shrink-0 text-emerald-700"
                    aria-hidden="true"
                  />
                  <span>You&apos;re on the alert list.</span>
                </div>
              ) : (
                <form
                  onSubmit={handleReminderSubmit}
                  className="flex flex-col sm:flex-row gap-2"
                >
                  <label htmlFor="xray-alert-email" className="sr-only">
                    Email address for credit and bonus alerts
                  </label>
                  <input
                    id="xray-alert-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errorMsg) setErrorMsg(null);
                    }}
                    placeholder="you@domain.com"
                    className="flex-1 min-h-11 rounded-xl border border-[#647D80] bg-white px-3.5 py-2.5 text-base sm:text-sm text-slate-900 placeholder:text-[#53676C]"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#0B2228] hover:bg-[#143D46] px-5 py-2.5 text-sm font-semibold text-white transition-colors disabled:opacity-60 whitespace-nowrap"
                  >
                    {submitting ? (
                      <Loader2
                        className="h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                    ) : (
                      <Bell className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>Send Me Alerts</span>
                  </button>
                </form>
              )}
              {errorMsg && (
                <p
                  role="alert"
                  className="mt-2 text-xs font-medium text-rose-700"
                >
                  {errorMsg}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
