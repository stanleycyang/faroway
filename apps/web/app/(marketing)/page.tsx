import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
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
import { getPointsToolOffers } from "@/lib/monetization/card-catalog";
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

export default function LandingPage() {
  const companionTools = getPointsToolOffers();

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
                      className="inline-flex min-h-11 items-center -my-2 text-[11px] font-semibold text-[#143D46] underline decoration-[#C9D6D4] underline-offset-4 hover:text-primary-700"
                    >
                      Methodology &amp; Disclosure
                    </Link>
                  </div>
                  <dl className="grid grid-cols-2 min-[380px]:grid-cols-3 lg:grid-cols-3 xl:grid-cols-6 gap-2">
                    {VALUATION_BENCHMARKS.map((item) => (
                      <div
                        key={item.program}
                        className="min-w-0 rounded-xl border border-[#DCE5E3] bg-white px-2.5 py-2"
                      >
                        <dt className="text-[10px] font-semibold uppercase tracking-wide text-[#53676C]">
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
                <div
                  data-surface="dark"
                  className="relative rounded-3xl bg-[#0B2228] p-6 sm:p-7 text-white shadow-2xl shadow-[#0B2228]/20 ring-1 ring-white/10"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-3xl bg-[radial-gradient(circle_at_top_right,rgba(232,122,93,0.16),transparent_55%),radial-gradient(circle_at_bottom_left,rgba(15,118,110,0.22),transparent_55%)]"
                  />
                  <div className="relative">
                    <div className="flex items-center justify-between gap-3 border-b border-white/12 pb-4">
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-300">
                          Sample Wallet X-Ray
                        </p>
                        <p className="mt-1 text-sm font-semibold text-[#FFF5EE]">
                          3-Card Stack · $940/yr Fees
                        </p>
                      </div>
                      <span className="shrink-0 whitespace-nowrap rounded-full border border-amber-300/30 bg-amber-400/15 px-2.5 py-1 text-[11px] font-semibold text-amber-200 tabular-nums">
                        $699 unused
                      </span>
                    </div>

                    {/* 3 Concrete Card Audit Rows */}
                    <div className="mt-5 space-y-3 text-sm tabular-nums">
                      <div className="flex items-center justify-between gap-2 rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3">
                        <div className="min-w-0">
                          <p className="font-semibold text-white">
                            Amex Platinum
                          </p>
                          <p className="text-[11px] text-rose-200">
                            $695 fee · 2 of 6 credits used
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-300">
                            <ShieldAlert
                              className="h-3.5 w-3.5 shrink-0"
                              aria-hidden="true"
                            />
                            -$185/yr
                          </span>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-rose-200">
                            Review at Renewal
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 rounded-2xl border border-emerald-400/25 bg-emerald-500/10 px-4 py-3">
                        <div className="min-w-0">
                          <p className="font-semibold text-white">
                            Sapphire Preferred
                          </p>
                          <p className="text-[11px] text-emerald-200">
                            $95 fee · Hyatt 1:1 transfers
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-300">
                            <CheckCircle2
                              className="h-3.5 w-3.5 shrink-0"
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
                        <div className="min-w-0">
                          <p className="font-semibold text-white">
                            Hilton Surpass
                          </p>
                          <p className="text-[11px] text-amber-200">
                            $150 fee · $200/yr credit unused
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-300">
                            <AlertTriangle
                              className="h-3.5 w-3.5 shrink-0"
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
                        className="inline-flex min-h-11 items-center -my-2 gap-1 font-semibold text-white hover:text-emerald-300 shrink-0"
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
                  <span>Historical Range · Educational Benchmark</span>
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

        {/* ─── 100% Free Companion Stack (Passive Partner Recommendations) ─── */}
        <section
          id="partner-stack"
          className="scroll-mt-24 py-12 lg:py-16"
          aria-labelledby="partner-stack-heading"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div
              data-surface="dark"
              className="relative overflow-hidden rounded-3xl bg-[#0B2228] p-7 sm:p-10 lg:p-12 text-white shadow-xl"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.16),transparent_50%),radial-gradient(circle_at_bottom_left,rgba(232,122,93,0.14),transparent_50%)]"
              />
              <div className="relative">
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-white/12 pb-6">
                  <div className="max-w-2xl">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/15 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-emerald-300">
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>100% Free Tools · Companion Stack</span>
                    </span>
                    <h2
                      id="partner-stack-heading"
                      className="font-editorial mt-3 text-3xl sm:text-4xl font-bold tracking-[-0.02em] text-white"
                    >
                      Put credit tracking &amp; award searches on autopilot.
                    </h2>
                    <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-[#EFF5F3]/80">
                      Faroway&apos;s calculators and Wallet X-Ray stay
                      completely free—no subscriptions or paywalls. For
                      automated Amex/Chase offer activation, live award-seat
                      alerts, and zero-markup foreign spend, these are the four
                      specialist tools we use alongside our math.
                    </p>
                  </div>
                  <Link
                    href="/disclosure"
                    className="inline-flex min-h-11 items-center -my-2 gap-1 text-xs font-semibold text-emerald-300 hover:text-emerald-200 underline underline-offset-4 shrink-0"
                  >
                    <span>Partner link disclosure</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>

                <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {companionTools.map((tool) => (
                    <div
                      key={tool.id}
                      className="flex flex-col justify-between rounded-2xl border border-white/15 bg-white/[0.06] p-5 transition-colors hover:border-emerald-300/40 hover:bg-white/[0.09]"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-editorial text-xl font-bold text-white">
                            {tool.name}
                          </h3>
                          {tool.isAffiliate && (
                            <span className="rounded-full bg-emerald-400/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                              Partner
                            </span>
                          )}
                        </div>
                        <p className="mt-2 text-xs leading-relaxed text-[#EFF5F3]/85">
                          {tool.tagline}
                        </p>
                        <p className="mt-3 text-[11px] font-medium text-emerald-200/90">
                          Best for: {tool.bestFor}
                        </p>
                      </div>

                      <div className="mt-5 pt-4 border-t border-white/10">
                        {tool.url ? (
                          <a
                            href={tool.url}
                            target="_blank"
                            rel="noopener noreferrer sponsored"
                            className="inline-flex w-full min-h-11 items-center justify-center gap-1.5 rounded-full bg-emerald-400 hover:bg-emerald-300 px-4 py-2 text-xs font-bold text-[#0B2228] transition-colors"
                          >
                            <span>Try {tool.name}</span>
                            <ArrowUpRight
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          </a>
                        ) : (
                          <Link
                            href="/calculator"
                            className="inline-flex w-full min-h-11 items-center justify-center gap-1.5 rounded-full border border-white/25 bg-white/10 hover:bg-white/15 px-4 py-2 text-xs font-semibold text-white transition-colors"
                          >
                            <span>Compare in Calculator</span>
                            <ArrowRight
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          </Link>
                        )}
                      </div>
                    </div>
                  ))}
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
                data-surface="dark"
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
            <NewsletterCTA source="landing" className="my-0" />

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[#C9D6D4] bg-white px-6 py-4 text-xs text-[#53676C]">
              <div className="flex items-start sm:items-center gap-3">
                <ShieldCheck
                  className="h-5 w-5 shrink-0 text-[#143D46]"
                  aria-hidden="true"
                />
                <p className="leading-relaxed">
                  <strong className="text-[#0B2228]">
                    Editorial Independence &amp; Educational Use:
                  </strong>{" "}
                  All calculator outputs and estimates on Faroway are for
                  informational and educational purposes only—not financial,
                  legal, or tax advice. Card promotions are paused by default;
                  when partner links are active, partner status never influences
                  calculator math or historical benchmarks.
                </p>
              </div>
              <Link
                href="/disclosure"
                className="inline-flex min-h-11 items-center -my-2 shrink-0 font-semibold text-[#143D46] hover:text-primary-700 underline"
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
