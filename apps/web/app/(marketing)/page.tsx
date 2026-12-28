import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Bell,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CardCFOWorkbench } from "@/components/calculator/CardCFOWorkbench";
import { BonusRadarTable } from "@/components/calculator/BonusRadarTable";
import { NewsletterCTA } from "@/components/blog/NewsletterCTA";
import { TravelpayoutsDriveScript } from "@/components/affiliates/TravelpayoutsDriveScript";
import { getProCheckoutUrl } from "@/lib/monetization/wallet-xray";
import {
  HOMEPAGE_H1_EMPHASIS,
  HOMEPAGE_H1_LEAD,
  HOMEPAGE_H1_TAIL,
  HOMEPAGE_METADATA,
} from "@/lib/seo/homepage";

export const metadata: Metadata = HOMEPAGE_METADATA;

const VALUATION_BENCHMARKS = [
  { program: "Chase UR", value: "1.9¢" },
  { program: "Hyatt", value: "1.8¢" },
  { program: "Amex MR", value: "1.8¢" },
  { program: "Capital One", value: "1.6¢" },
  { program: "Marriott", value: "0.8¢" },
  { program: "Hilton", value: "0.6¢" },
];

const FEATURED_CARD_PLAYBOOK = {
  slug: "hilton-honors-credit-card-benefits-comparison",
  tag: "2027 Deep Dive · Hotel Cards",
  title:
    "Hilton Honors Credit Cards: No-Fee vs. Surpass vs. Aspire — Exact Breakeven Math",
  excerpt:
    "Side-by-side Year-1 and Year-2 valuation math showing exactly when the $150 Surpass and $550 Aspire beat a $0 card—and when to downgrade.",
  metric: "3–6 Free Nights / Yr",
};

const POINTS_PLAYBOOKS = [
  {
    slug: "hotel-loyalty-programs-ranked",
    title: "Hotel Loyalty Programs Ranked: Hilton vs. Hyatt vs. Marriott",
    tag: "Loyalty Math",
  },
  {
    slug: "how-to-get-free-hotel-rooms",
    title: "How to Get Free Hotel Stays: 10 Legitimate Strategies",
    tag: "Free Nights",
  },
  {
    slug: "fine-hotels-resorts-amex-platinum-guide",
    title: "Amex Platinum Fine Hotels + Resorts & Credits Audit",
    tag: "Amex",
  },
  {
    slug: "marriott-bonvoy-credit-card-free-night-guide",
    title: "Marriott Bonvoy Free Night Awards & 35k–85k Sweet Spots",
    tag: "Marriott",
  },
  {
    slug: "chase-travel-portal-vs-transfer-partners",
    title: "Chase Ultimate Rewards: Portal vs. Hyatt & Airline Transfers",
    tag: "Chase",
  },
  {
    slug: "delta-skymiles-credit-card-best-choice",
    title: "Delta SkyMiles Credit Cards: Which Tier Actually Pays Off?",
    tag: "Airlines",
  },
];

const PRO_CAPABILITIES = [
  {
    icon: CalendarClock,
    title: "Monthly & Quarterly Credit Reminders",
    desc: "Automatic reminders before use-it-or-lose-it Uber, Resy, Hilton, Saks, and airline credits expire.",
  },
  {
    icon: ShieldCheck,
    title: "30-Day Renewal Audits & Retention Scripts",
    desc: "Know whether to keep, ask for a retention bonus, or downgrade before a $325–$695 fee hits your statement.",
  },
  {
    icon: Bell,
    title: "All-Time-High Bonus & 30% Transfer Alerts",
    desc: "Get notified the day a watched card spikes above its baseline bonus or a transfer partner launches a 20–40% bonus.",
  },
];

export default function LandingPage() {
  const proCheckoutUrl = getProCheckoutUrl();

  return (
    <div className="min-h-screen bg-[#FAF8F3] antialiased text-[#0B2228] overflow-x-clip">
      <TravelpayoutsDriveScript />
      <Header />
      <main id="main-content" tabIndex={-1}>
        {/* ─── Architectural Split Hero (Travel Credit Card CFO) ─── */}
        <section className="relative pt-24 pb-12 lg:pt-32 lg:pb-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[480px] bg-gradient-to-b from-[#EFF5F3]/90 via-[#FAF8F3] to-[#FAF8F3]"
          />

          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
              {/* Left 7 cols: Thesis + Actions + Valuation Strip */}
              <div className="lg:col-span-7">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#C9D6D4] bg-white px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#143D46]">
                  <Sparkles
                    className="h-3.5 w-3.5 shrink-0 text-primary-700"
                    aria-hidden="true"
                  />
                  <span>Independent Travel Card CFO · Zero Bank Logins</span>
                </div>

                <h1 className="font-editorial mt-5 text-4xl sm:text-5xl lg:text-[3.7rem] font-bold leading-[1.04] tracking-[-0.03em] text-[#0B2228]">
                  {HOMEPAGE_H1_LEAD} {HOMEPAGE_H1_TAIL}{" "}
                  <span className="italic text-[#143D46]">
                    {HOMEPAGE_H1_EMPHASIS}
                  </span>
                </h1>

                <p className="mt-5 max-w-xl text-base sm:text-lg leading-relaxed text-[#53676C]">
                  Most travel cardholders quietly bleed $300–$900/year to
                  forgotten statement credits, negative-ROI renewals, and
                  average sign-up bonuses. Audit your stack with honest math and
                  know exactly when to keep, downgrade, or apply.
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <a
                    href="#wallet-xray"
                    className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary-700 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-primary-900/15 transition-colors hover:bg-primary-800"
                  >
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    <span>Audit My Cards</span>
                  </a>
                  <a
                    href="#bonus-radar"
                    className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#143D46] bg-white px-6 py-3 text-sm font-semibold text-[#143D46] transition-colors hover:bg-[#EFF5F3]"
                  >
                    <TrendingUp className="h-4 w-4" aria-hidden="true" />
                    <span>2027 Bonus Radar</span>
                  </a>
                </div>

                {/* Live 2027 Valuation Ticker */}
                <div className="mt-8 border-t border-[#DCE5E3] pt-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#53676C]">
                      2027 Baseline Point Valuations
                    </span>
                    <Link
                      href="/disclosure"
                      className="text-[11px] font-semibold text-[#143D46] underline decoration-[#C9D6D4] underline-offset-4 hover:text-primary-700"
                    >
                      Methodology &amp; Disclosure
                    </Link>
                  </div>
                  <dl className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {VALUATION_BENCHMARKS.map((item) => (
                      <div
                        key={item.program}
                        className="rounded-xl border border-[#DCE5E3] bg-white px-3 py-2"
                      >
                        <dt className="text-[10px] font-semibold uppercase tracking-wider text-[#53676C] truncate">
                          {item.program}
                        </dt>
                        <dd className="mt-0.5 text-sm font-bold tabular-nums text-[#0B2228]">
                          {item.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>

              {/* Right 5 cols: Obsidian-Teal Wallet X-Ray Specimen Card */}
              <div className="lg:col-span-5">
                <div className="relative rounded-3xl bg-[#0B2228] p-6 sm:p-7 text-white shadow-2xl shadow-[#0B2228]/20 ring-1 ring-white/10">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-3xl bg-[radial-gradient(circle_at_top_right,rgba(232,122,93,0.16),transparent_55%),radial-gradient(circle_at_bottom_left,rgba(15,118,110,0.22),transparent_55%)]"
                  />
                  <div className="relative">
                    <div className="flex items-center justify-between gap-3 border-b border-white/12 pb-4">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-300">
                          Sample Wallet X-Ray
                        </p>
                        <p className="mt-1 text-sm font-semibold text-[#FFF5EE]">
                          3-Card Stack · $940/yr Fees
                        </p>
                      </div>
                      <span className="rounded-full border border-amber-300/30 bg-amber-400/15 px-2.5 py-1 text-[11px] font-semibold text-amber-200 tabular-nums">
                        $699 unused
                      </span>
                    </div>

                    {/* 3 Concrete Card Audit Rows */}
                    <div className="mt-5 space-y-3 text-sm tabular-nums">
                      <div className="flex items-center justify-between gap-2 rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3">
                        <div>
                          <p className="font-semibold text-white">
                            Amex Platinum
                          </p>
                          <p className="text-[11px] text-rose-200">
                            $695 fee · 2 of 6 credits used
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-300">
                            <ShieldAlert
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            -$185/yr
                          </span>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-rose-200">
                            Cancel / Downgrade
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 rounded-2xl border border-emerald-400/25 bg-emerald-500/10 px-4 py-3">
                        <div>
                          <p className="font-semibold text-white">
                            Sapphire Preferred
                          </p>
                          <p className="text-[11px] text-emerald-200">
                            $95 fee · Hyatt 1:1 transfers
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-300">
                            <CheckCircle2
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            +$214/yr
                          </span>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-200">
                            Keep
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 rounded-2xl border border-amber-300/25 bg-amber-400/10 px-4 py-3">
                        <div>
                          <p className="font-semibold text-white">
                            Hilton Surpass
                          </p>
                          <p className="text-[11px] text-amber-200">
                            $150 fee · $200/yr credit unused
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-300">
                            <AlertTriangle
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            +$48/yr
                          </span>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-amber-200">
                            Optimize
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 flex items-center justify-between gap-2 border-t border-white/12 pt-4 text-xs text-[#EFF5F3]/80">
                      <span>No affiliate bias in verdicts</span>
                      <a
                        href="#wallet-xray"
                        className="inline-flex items-center gap-1 font-semibold text-white hover:text-emerald-300"
                      >
                        <span>Run your stack</span>
                        <ArrowRight
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ─── Interactive Card CFO Workbench (Tab 1: Wallet X-Ray | Tab 2: Next Card) ─── */}
        <section
          id="wallet-xray"
          className="scroll-mt-24 py-10 lg:py-14"
          aria-label="Travel Credit Card CFO Workbench"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <CardCFOWorkbench />
          </div>
        </section>

        {/* ─── 2027 Apply-Now vs. Wait Welcome Bonus Radar ─── */}
        <section
          id="bonus-radar"
          className="scroll-mt-24 py-14 lg:py-20 border-t border-[#DCE5E3]/90"
          aria-labelledby="bonus-radar-heading"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#0F766E]">
                  <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Apply Now vs. Wait · Historical Benchmark</span>
                </div>
                <h2
                  id="bonus-radar-heading"
                  className="font-editorial mt-2 text-3xl sm:text-4xl font-bold tracking-[-0.02em] text-[#0B2228]"
                >
                  2027 Welcome Bonus Radar
                </h2>
                <p className="mt-2 text-sm sm:text-base text-[#53676C]">
                  Card blogs push every card every day. We compare current
                  public ranges against 24-month highs—and tell you plainly when
                  to wait for a spike.
                </p>
              </div>
              <Link
                href="/calculator"
                className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[#143D46] hover:text-primary-700"
              >
                <span>Open Full Points Calculator</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <BonusRadarTable />
          </div>
        </section>

        {/* ─── Faroway Pro: Founding Member Autopilot Card CFO ─── */}
        <section
          id="faroway-pro"
          className="scroll-mt-24 py-12 lg:py-16"
          aria-labelledby="faroway-pro-heading"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="relative overflow-hidden rounded-3xl bg-[#0B2228] p-7 sm:p-10 lg:p-12 text-white shadow-xl">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.16),transparent_50%),radial-gradient(circle_at_bottom_left,rgba(232,122,93,0.14),transparent_50%)]"
              />
              <div className="relative grid gap-8 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-7">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/15 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-emerald-300">
                    <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Faroway Pro · Founding Member Rate</span>
                  </span>
                  <h2
                    id="faroway-pro-heading"
                    className="font-editorial mt-4 text-3xl sm:text-4xl font-bold tracking-[-0.02em] text-white"
                  >
                    Put your credits, renewals &amp; bonus alerts on autopilot.
                  </h2>
                  <p className="mt-3 max-w-xl text-sm sm:text-base leading-relaxed text-[#EFF5F3]/80">
                    Catching just one forgotten $50 quarterly credit or
                    downgrading one negative-ROI card pays for Faroway Pro 4×
                    over in your first year.
                  </p>

                  <div className="mt-6 grid gap-4 sm:grid-cols-3">
                    {PRO_CAPABILITIES.map((cap) => {
                      const CapIcon = cap.icon;
                      return (
                        <div
                          key={cap.title}
                          className="rounded-2xl border border-white/12 bg-white/[0.05] p-4"
                        >
                          <CapIcon
                            className="h-4 w-4 text-emerald-300"
                            aria-hidden="true"
                          />
                          <h3 className="mt-2.5 text-sm font-bold text-white">
                            {cap.title}
                          </h3>
                          <p className="mt-1 text-xs leading-relaxed text-[#EFF5F3]/75">
                            {cap.desc}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="lg:col-span-5">
                  <div className="rounded-2xl border border-white/15 bg-white/[0.07] p-6 sm:p-7">
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-300">
                      Founding Member Annual Plan
                    </p>
                    <div className="mt-2 flex items-baseline gap-2 tabular-nums">
                      <span className="font-editorial text-4xl sm:text-5xl font-bold text-white">
                        $39
                      </span>
                      <span className="text-sm text-[#EFF5F3]/75">/ year</span>
                      <span className="ml-auto rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#FFF5EE]">
                        Locked for life
                      </span>
                    </div>
                    <p className="mt-3 text-xs leading-relaxed text-[#EFF5F3]/80">
                      All Wallet X-Ray &amp; Free Nights calculators stay free
                      forever. Pro adds saved card stacks, renewal countdowns,
                      retention scripts, and instant spike alerts.
                    </p>

                    <div className="mt-5">
                      {proCheckoutUrl ? (
                        <a
                          href={proCheckoutUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex w-full min-h-11 items-center justify-center gap-2 rounded-full bg-emerald-400 hover:bg-emerald-300 px-5 py-3 text-sm font-bold text-[#0B2228] transition-colors"
                        >
                          <span>Lock In $39/yr Founding Member</span>
                          <ArrowUpRight
                            className="h-4 w-4"
                            aria-hidden="true"
                          />
                        </a>
                      ) : (
                        <a
                          href="#newsletter-signup"
                          className="inline-flex w-full min-h-11 items-center justify-center gap-2 rounded-full bg-emerald-400 hover:bg-emerald-300 px-5 py-3 text-sm font-bold text-[#0B2228] transition-colors"
                        >
                          <Bell className="h-4 w-4" aria-hidden="true" />
                          <span>Join Free Alerts &amp; Pro Early Access</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ─── Points & Cards Playbooks (Asymmetric Editorial Grid) ─── */}
        <section
          className="py-14 lg:py-20 border-t border-[#DCE5E3]/90"
          aria-labelledby="points-playbooks-heading"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#0F766E]">
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    Independent Research · 139 Card &amp; Loyalty Guides
                  </span>
                </div>
                <h2
                  id="points-playbooks-heading"
                  className="font-editorial mt-2 text-3xl sm:text-4xl font-bold tracking-[-0.02em] text-[#0B2228]"
                >
                  Points &amp; Credit Card Playbooks
                </h2>
              </div>
              <Link
                href="/blog/category/money"
                className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[#143D46] hover:text-primary-700"
              >
                <span>All card &amp; loyalty guides</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid gap-6 lg:grid-cols-12">
              {/* Featured Lead Card */}
              <Link
                href={`/blog/${FEATURED_CARD_PLAYBOOK.slug}`}
                className="group lg:col-span-5 flex flex-col justify-between rounded-3xl bg-[#0B2228] p-7 text-white shadow-lg transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div>
                  <span className="inline-block rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                    {FEATURED_CARD_PLAYBOOK.tag}
                  </span>
                  <h3 className="font-editorial mt-5 text-2xl sm:text-3xl font-bold leading-tight text-white group-hover:text-emerald-200 transition-colors">
                    {FEATURED_CARD_PLAYBOOK.title}
                  </h3>
                  <p className="mt-4 text-sm leading-relaxed text-[#EFF5F3]/80">
                    {FEATURED_CARD_PLAYBOOK.excerpt}
                  </p>
                </div>
                <div className="mt-8 flex items-center justify-between border-t border-white/15 pt-4 text-xs font-semibold">
                  <span className="text-emerald-300">
                    {FEATURED_CARD_PLAYBOOK.metric}
                  </span>
                  <span className="inline-flex items-center gap-1 text-white">
                    Read comparison
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
              </Link>

              {/* Structured Hairline Editorial List */}
              <div className="lg:col-span-7 divide-y divide-[#DCE5E3] rounded-3xl border border-[#C9D6D4] bg-white px-5 sm:px-7">
                {POINTS_PLAYBOOKS.map((guide, index) => (
                  <Link
                    key={guide.slug}
                    href={`/blog/${guide.slug}`}
                    className="group flex items-center justify-between gap-4 py-4 sm:py-5 transition-colors"
                  >
                    <div className="flex items-baseline gap-4 min-w-0">
                      <span className="text-xs font-bold tabular-nums text-[#53676C]">
                        0{index + 1}
                      </span>
                      <div className="min-w-0">
                        <span className="inline-block text-[10px] font-bold uppercase tracking-[0.12em] text-[#0F766E]">
                          {guide.tag}
                        </span>
                        <h3 className="font-editorial mt-0.5 text-base sm:text-lg font-bold text-[#0B2228] group-hover:text-primary-700 transition-colors">
                          {guide.title}
                        </h3>
                      </div>
                    </div>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-[#53676C] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary-700"
                      aria-hidden="true"
                    />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ─── Owned Audience Newsletter + Editorial Independence ─── */}
        <section
          id="newsletter-signup"
          className="scroll-mt-24 py-12 lg:py-16 bg-[#EFF5F3]/50 border-t border-[#DCE5E3]"
        >
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-6">
            <NewsletterCTA source="landing" />

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[#C9D6D4] bg-white px-6 py-4 text-xs text-[#53676C]">
              <div className="flex items-start sm:items-center gap-3">
                <ShieldCheck
                  className="h-5 w-5 shrink-0 text-[#143D46]"
                  aria-hidden="true"
                />
                <p className="leading-relaxed">
                  <strong className="text-[#0B2228]">
                    Editorial Independence:
                  </strong>{" "}
                  Faroway may earn a commission when you apply through verified
                  partner links. Partner status never influences Keep-vs-Cancel
                  verdicts, calculator rankings, or Wait recommendations.
                </p>
              </div>
              <Link
                href="/disclosure"
                className="shrink-0 font-semibold text-[#143D46] hover:text-primary-700 underline"
              >
                Read Disclosure
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
