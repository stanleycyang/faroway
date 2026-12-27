import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calculator,
  Compass,
  CreditCard,
  Globe,
  MapPin,
  ShieldCheck,
  Sparkles,
  TrainFront,
  Wifi,
} from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { HotelPointsCalculator } from "@/components/calculator/HotelPointsCalculator";
import { NewsletterCTA } from "@/components/blog/NewsletterCTA";
import { TravelpayoutsDriveScript } from "@/components/affiliates/TravelpayoutsDriveScript";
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

const FEATURED_POINTS_LEAD = {
  slug: "hilton-honors-credit-card-benefits-comparison",
  category: "2027 Flagship Comparison",
  title: "Hilton Honors Credit Cards: No-Fee vs. Surpass vs. Aspire Math",
  summary:
    "Side-by-side 2027 breakeven math on quarterly Hilton credits, automatic Gold vs. Diamond breakfast perks, and uncapped Free Night Rewards.",
  stats: [
    { label: "Cards Compared", value: "3 Tiers" },
    { label: "Top Free Night", value: "Uncapped" },
    { label: "Fee Range", value: "$0 – $550" },
  ],
};

const POINTS_DISPATCHES = [
  {
    slug: "hotel-loyalty-programs-ranked",
    category: "Hotel Loyalty",
    title: "Hotel Loyalty Programs Ranked: Honest 2027 Math",
    summary:
      "Hyatt vs. Hilton vs. Marriott—cents-per-point valuations and elite perks that actually clear the bar.",
  },
  {
    slug: "how-to-get-free-hotel-rooms",
    category: "Free Nights",
    title: "How to Get Free Hotel Stays: 10 Legitimate Strategies",
    summary:
      "Anniversary certificates, 5th-night-free awards, and transfer sweet spots that cut lodging to $0.",
  },
  {
    slug: "amex-platinum-digital-entertainment-credit-guide",
    category: "Amex Platinum",
    title: "Amex Platinum Credits & Fine Hotels + Resorts Playbook",
    summary:
      "Offsetting a $695 annual fee without forcing unnatural spending—every statement credit audited.",
  },
  {
    slug: "marriott-bonvoy-credit-card-free-night-guide",
    category: "Marriott Bonvoy",
    title: "Marriott Bonvoy Free Night Awards & Top-Off Guide",
    summary:
      "Turning 35k, 50k, and 85k anniversary certificates into high-value stays across Asia and Europe.",
  },
  {
    slug: "delta-skymiles-credit-card-best-choice",
    category: "Airlines",
    title: "Delta SkyMiles Credit Cards: Which Tier Pays Off?",
    summary:
      "TakeOff 15 award discounts, free checked bags, and Companion Certificate math compared honestly.",
  },
];

const FEATURED_ASIA_CITIES = [
  {
    slug: "shenzhen-itinerary-3-days-first-time-visitors",
    secondarySlug: "where-to-stay-in-shenzhen-first-time-visitors",
    region: "China · Guangdong",
    city: "Shenzhen",
    title: "3 Days in Shenzhen + Futian vs. Nanshan vs. Shekou Stay Guide",
    summary:
      "Tech skylines, coastal promenades, border rail from Hong Kong, and exact metro-adjacent neighborhoods for first-timers.",
    tag: "Most Read",
  },
  {
    slug: "qingdao-food-guide-first-time-visitors",
    secondarySlug: "qingdao-itinerary-3-days-first-time-visitors",
    region: "China · Shandong",
    city: "Qingdao",
    title: "Qingdao Food & Coastal Playbook: Markets, Seafood & What to Skip",
    summary:
      "German-era hills, fresh shellfish markets, Tsingtao taprooms, and how to order without reading Mandarin.",
    tag: "Food & Coast",
  },
];

const ASIA_REGIONAL_INDEX = [
  {
    slug: "xiamen-food-guide-first-time-visitors",
    region: "China · Fujian",
    title: "Xiamen Food Guide: Satay Noodles, Night Markets & Gulangyu",
    tag: "Food Guide",
  },
  {
    slug: "where-to-stay-in-kunming-first-time-visitors",
    region: "China · Yunnan",
    title: "Where to Stay in Kunming: Green Lake, Old Town & Trade-Offs",
    tag: "Where to Stay",
  },
  {
    slug: "where-to-stay-in-hangzhou-first-time-visitors",
    region: "China · Zhejiang",
    title: "Where to Stay in Hangzhou: West Lake vs. Hubin vs. Longjing",
    tag: "Where to Stay",
  },
  {
    slug: "sanya-food-guide-first-time-visitors",
    region: "China · Hainan",
    title: "Sanya First-Timer Food Guide: Tropical Seafood & Beachfront Eats",
    tag: "Food Guide",
  },
  {
    slug: "taiwan-east-coast-road-trip-itinerary-first-time",
    region: "Taiwan · East Coast",
    title: "Taiwan East Coast & Taitung: Scenic Coastal Route",
    tag: "Road Trip",
  },
  {
    slug: "izu-peninsula-travel-guide-first-time-visitors",
    region: "Japan · Shizuoka",
    title: "Izu Peninsula Guide: Onsen, Coastlines & Rail Access",
    tag: "Off-Path Japan",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#FAF8F3] antialiased text-[#0B2228] overflow-x-clip">
      <TravelpayoutsDriveScript />
      <Header />
      <main id="main-content" tabIndex={-1}>
        {/* ─── Architectural Split Hero (Silicon-Valley Editorial Precision) ─── */}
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
                  <span>2027 Edition · Independent Math</span>
                </div>

                <h1 className="font-editorial mt-5 text-4xl sm:text-5xl lg:text-[3.75rem] font-bold leading-[1.04] tracking-[-0.03em] text-[#0B2228]">
                  {HOMEPAGE_H1_LEAD} {HOMEPAGE_H1_TAIL}{" "}
                  <span className="italic text-[#143D46]">
                    {HOMEPAGE_H1_EMPHASIS}
                  </span>
                </h1>

                <p className="mt-5 max-w-xl text-base sm:text-lg leading-relaxed text-[#53676C]">
                  Skip generic AI itineraries. Model your real monthly spend to
                  unlock free Hilton, Hyatt, and Marriott nights—or use our
                  practical field guides for China, Taiwan, and East Asia.
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <a
                    href="#points-calculator"
                    className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary-700 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-primary-900/15 transition-colors hover:bg-primary-800"
                  >
                    <Calculator className="h-4 w-4" aria-hidden="true" />
                    <span>Calculate Free Nights</span>
                  </a>
                  <a
                    href="#asia-guides"
                    className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#647D80] bg-white px-5 py-3 text-sm font-semibold text-[#0B2228] transition-colors hover:bg-[#EFF5F3]"
                  >
                    <Compass className="h-4 w-4" aria-hidden="true" />
                    <span>China &amp; Asia Guides</span>
                  </a>
                  <Link
                    href="/disclosure"
                    className="inline-flex min-h-11 items-center gap-1.5 px-2 text-xs font-semibold text-[#53676C] hover:text-[#0B2228]"
                  >
                    <ShieldCheck
                      className="h-4 w-4 text-[#0F766E]"
                      aria-hidden="true"
                    />
                    <span>Editorial Policy</span>
                  </Link>
                </div>

                {/* Hairline 2027 Point Valuation Ticker */}
                <div className="mt-8 border-t border-[#C9D6D4] pt-5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#53676C] mb-2.5">
                    2027 Conservative Point Benchmarks
                  </p>
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs tabular-nums">
                    {VALUATION_BENCHMARKS.map((b) => (
                      <div
                        key={b.program}
                        className="flex items-baseline gap-1.5"
                      >
                        <span className="font-medium text-[#53676C]">
                          {b.program}
                        </span>
                        <span className="font-bold text-[#0B2228]">
                          {b.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right 5 cols: Signature Dark Obsidian-Teal Year-1 Value Specimen */}
              <div className="lg:col-span-5">
                <div className="relative overflow-hidden rounded-[1.5rem] border border-white/15 bg-[#0B2228] p-6 sm:p-7 text-white shadow-[0_24px_64px_-20px_rgba(11,34,40,0.45)]">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full bg-[#F97066]/15 blur-3xl"
                  />
                  <div className="relative">
                    <div className="flex items-center justify-between gap-2 border-b border-white/12 pb-4">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#EFF5F3]/75">
                          Live Model Specimen
                        </p>
                        <p className="font-editorial mt-1 text-lg font-bold text-[#FFF5EE]">
                          $2,650 / mo Everyday Spend
                        </p>
                      </div>
                      <span className="rounded-full border border-emerald-400/30 bg-emerald-400/15 px-3 py-1 text-[11px] font-bold text-emerald-300 whitespace-nowrap">
                        3+ Free Nights
                      </span>
                    </div>

                    {/* Stacked Ledger Rows */}
                    <dl className="mt-5 space-y-3 text-sm tabular-nums">
                      <div className="flex items-center justify-between">
                        <dt className="text-[#EFF5F3]/80">
                          Annual spend points earned
                        </dt>
                        <dd className="font-semibold text-white">+$648</dd>
                      </div>
                      <div className="flex items-center justify-between">
                        <dt className="text-[#EFF5F3]/80">
                          Typical Year-1 welcome bonus
                        </dt>
                        <dd className="font-semibold text-emerald-300">
                          +$780
                        </dd>
                      </div>
                      <div className="flex items-center justify-between">
                        <dt className="text-[#EFF5F3]/80">
                          Recurring credits (60% haircut)
                        </dt>
                        <dd className="font-semibold text-[#FFF5EE]">+$120</dd>
                      </div>
                      <div className="flex items-center justify-between border-b border-white/12 pb-3">
                        <dt className="text-[#EFF5F3]/80">Card annual fee</dt>
                        <dd className="font-semibold text-rose-300">-$150</dd>
                      </div>
                      <div className="flex items-baseline justify-between pt-1">
                        <dt className="text-xs font-bold uppercase tracking-[0.12em] text-[#EFF5F3]/80">
                          Estimated Year-1 Net Value
                        </dt>
                        <dd className="font-editorial text-3xl font-bold text-emerald-300">
                          +$1,398
                        </dd>
                      </div>
                    </dl>

                    {/* Visual proportion bar */}
                    <div
                      aria-hidden="true"
                      className="mt-5 flex h-2 w-full overflow-hidden rounded-full bg-white/10"
                    >
                      <div className="h-full w-[42%] bg-[#EFF5F3]" />
                      <div className="h-full w-[50%] bg-emerald-400" />
                      <div className="h-full w-[8%] bg-[#F97066]" />
                    </div>

                    <div className="mt-5 flex items-center justify-between gap-2 text-xs text-[#EFF5F3]/75">
                      <span>Example: Hilton Honors Surpass</span>
                      <a
                        href="#points-calculator"
                        className="inline-flex items-center gap-1 font-semibold text-[#FFF5EE] hover:text-[#F97066] transition-colors"
                      >
                        <span>Customize below</span>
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

            {/* Interactive Flagship Calculator Workbench */}
            <div id="points-calculator" className="mt-12 lg:mt-14 scroll-mt-24">
              <HotelPointsCalculator
                variant="full"
                newsletterSource="landing"
              />
            </div>
          </div>
        </section>

        {/* ─── Section 2: 2027 Points & Free-Night Playbooks (Asymmetric Editorial) ─── */}
        <section
          id="points-guides"
          aria-labelledby="points-guides-heading"
          className="border-t border-[#C9D6D4] bg-white py-16 lg:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#0F766E]">
                  <CreditCard className="h-4 w-4" aria-hidden="true" />
                  <span>Travel Points &amp; Hotel Loyalty</span>
                </div>
                <h2
                  id="points-guides-heading"
                  className="font-editorial mt-2 text-3xl sm:text-4xl font-bold tracking-[-0.02em] text-[#0B2228]"
                >
                  2027 Card &amp; Free-Night Playbooks
                </h2>
                <p className="mt-2 text-sm sm:text-base text-[#53676C]">
                  Straight math on hotel certificates, annual-fee breakevens,
                  and transfer partners—written without affiliate hype.
                </p>
              </div>
              <Link
                href="/blog/category/money"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[#647D80] bg-[#FAF8F3] px-5 py-2 text-sm font-semibold text-[#0B2228] hover:bg-[#EFF5F3] transition-colors"
              >
                <span>All Money &amp; Points Guides</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid gap-6 lg:grid-cols-12">
              {/* Featured Lead Dispatch (5 cols, Dark Architectural Card) */}
              <Link
                href={`/blog/${FEATURED_POINTS_LEAD.slug}`}
                className="group lg:col-span-5 flex flex-col justify-between rounded-[1.5rem] bg-[#0B2228] p-7 sm:p-8 text-white transition-transform hover:-translate-y-0.5"
              >
                <div>
                  <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#FFF5EE]">
                    {FEATURED_POINTS_LEAD.category}
                  </span>
                  <h3 className="font-editorial mt-5 text-2xl sm:text-3xl font-bold leading-snug text-[#FFF5EE] group-hover:text-[#F97066] transition-colors">
                    {FEATURED_POINTS_LEAD.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#EFF5F3]/80">
                    {FEATURED_POINTS_LEAD.summary}
                  </p>
                </div>

                <div className="mt-8">
                  <div className="grid grid-cols-3 gap-3 border-y border-white/15 py-4">
                    {FEATURED_POINTS_LEAD.stats.map((s) => (
                      <div key={s.label}>
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-[#EFF5F3]/70">
                          {s.label}
                        </p>
                        <p className="mt-1 text-sm font-bold text-white tabular-nums">
                          {s.value}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[#FFF5EE]">
                    <span>Read full breakdown</span>
                    <ArrowUpRight
                      className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </Link>

              {/* 5 Hairline Editorial Rows (7 cols) */}
              <div className="lg:col-span-7 divide-y divide-[#DCE5E3] rounded-[1.5rem] border border-[#C9D6D4] bg-[#FAF8F3] px-5 sm:px-7">
                {POINTS_DISPATCHES.map((guide) => (
                  <Link
                    key={guide.slug}
                    href={`/blog/${guide.slug}`}
                    className="group flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 py-5 transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#0F766E]">
                        {guide.category}
                      </span>
                      <h3 className="font-editorial mt-1 text-lg sm:text-xl font-bold text-[#0B2228] group-hover:text-primary-700 transition-colors">
                        {guide.title}
                      </h3>
                      <p className="mt-1 text-xs sm:text-sm leading-relaxed text-[#53676C]">
                        {guide.summary}
                      </p>
                    </div>
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#C9D6D4] bg-white text-[#143D46] group-hover:border-[#0B2228] group-hover:bg-[#0B2228] group-hover:text-white transition-colors">
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ─── Section 3: China & East Asia First-Timer Field Guides ─── */}
        <section
          id="asia-guides"
          aria-labelledby="asia-guides-heading"
          className="border-t border-[#C9D6D4] bg-[#FAF8F3] py-16 lg:py-24 scroll-mt-20"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-primary-800">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                  <span>First-Timer Field Guides</span>
                </div>
                <h2
                  id="asia-guides-heading"
                  className="font-editorial mt-2 text-3xl sm:text-4xl font-bold tracking-[-0.02em] text-[#0B2228]"
                >
                  China, Taiwan &amp; Undercovered East Asia
                </h2>
                <p className="mt-2 text-sm sm:text-base text-[#53676C]">
                  Neighborhood trade-offs, local food spots, high-speed rail
                  logistics, and Great-Firewall eSIM checklists for cities
                  Western guidebooks skip.
                </p>
              </div>
              <Link
                href="/blog/category/guides"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[#647D80] bg-white px-5 py-2 text-sm font-semibold text-[#0B2228] hover:bg-[#EFF5F3] transition-colors"
              >
                <span>Browse All Field Guides</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            {/* Featured Top-2 City Cards (Shenzhen & Qingdao) */}
            <div className="grid gap-5 md:grid-cols-2 mb-6">
              {FEATURED_ASIA_CITIES.map((item) => (
                <div
                  key={item.slug}
                  className="flex flex-col justify-between rounded-[1.5rem] border border-[#C9D6D4] bg-white p-6 sm:p-7 shadow-xs"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#53676C]">
                        {item.region}
                      </span>
                      <span className="rounded-full bg-[#EFF5F3] px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#0F766E] shrink-0 whitespace-nowrap">
                        {item.tag}
                      </span>
                    </div>
                    <h3 className="font-editorial mt-3 text-2xl font-bold leading-snug text-[#0B2228]">
                      <Link
                        href={`/blog/${item.slug}`}
                        className="hover:text-primary-700 transition-colors"
                      >
                        {item.title}
                      </Link>
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#53676C]">
                      {item.summary}
                    </p>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#DCE5E3] pt-4">
                    <Link
                      href={`/blog/${item.slug}`}
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[#0B2228] px-4 py-2 text-xs font-semibold text-white hover:bg-[#143D46] transition-colors"
                    >
                      <span>Read {item.city} Guide</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                    <Link
                      href={`/blog/${item.secondarySlug}`}
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[#647D80] bg-[#FAF8F3] px-4 py-2 text-xs font-semibold text-[#0B2228] hover:bg-[#EFF5F3] transition-colors"
                    >
                      <span>Companion Guide</span>
                      <ArrowUpRight
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            {/* 6-City Regional Index */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mb-8">
              {ASIA_REGIONAL_INDEX.map((guide) => (
                <Link
                  key={guide.slug}
                  href={`/blog/${guide.slug}`}
                  className="group flex flex-col justify-between rounded-2xl border border-[#C9D6D4] bg-white p-5 transition-all hover:border-[#0B2228]"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-[#53676C]">
                        {guide.region}
                      </span>
                      <span className="rounded-full bg-[#EFF5F3] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#143D46] shrink-0 whitespace-nowrap">
                        {guide.tag}
                      </span>
                    </div>
                    <h3 className="font-editorial mt-3 text-lg font-bold leading-snug text-[#0B2228] group-hover:text-primary-700 transition-colors">
                      {guide.title}
                    </h3>
                  </div>
                  <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#143D46]">
                    <span>Open guide</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              ))}
            </div>

            {/* Practical China Readiness Rail */}
            <div className="grid gap-5 sm:grid-cols-3 rounded-2xl bg-[#0B2228] p-6 text-white">
              <div className="flex items-start gap-3">
                <Wifi
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#F97066]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#FFF5EE]">
                    Great-Firewall eSIMs
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#EFF5F3]/80">
                    Every China guide includes tested roaming eSIM setup so
                    Google Maps &amp; WhatsApp work on arrival.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <TrainFront
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#F97066]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#FFF5EE]">
                    Bullet Trains &amp; Hotels
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#EFF5F3]/80">
                    District-by-district hotel trade-offs plus passport-friendly
                    high-speed rail booking tips.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Globe
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#F97066]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#FFF5EE]">
                    Alipay &amp; WeChat Ready
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#EFF5F3]/80">
                    Built-in first-timer cheat sheets for linking foreign cards
                    and ordering like a local.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ─── Section 4: Utility Directory + Owned-Audience Newsletter ─── */}
        <section className="border-t border-[#C9D6D4] bg-white py-16">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#C9D6D4] bg-[#FAF8F3] p-6">
              <div className="flex items-start gap-3">
                <BookOpen
                  className="mt-1 h-5 w-5 shrink-0 text-[#143D46]"
                  aria-hidden="true"
                />
                <div>
                  <h2 className="font-editorial text-xl font-bold text-[#0B2228]">
                    Explore More Free Travel Utilities
                  </h2>
                  <p className="mt-1 text-sm text-[#53676C]">
                    Trip cost estimators, interactive scratch-off world map,
                    visa rules, and 42 destination playbooks.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link
                  href="/tools"
                  className="inline-flex min-h-11 items-center rounded-full border border-[#647D80] bg-white px-4 py-2 text-xs font-semibold text-[#0B2228] hover:bg-[#EFF5F3]"
                >
                  All Tools
                </Link>
                <Link
                  href="/destinations"
                  className="inline-flex min-h-11 items-center rounded-full border border-[#647D80] bg-white px-4 py-2 text-xs font-semibold text-[#0B2228] hover:bg-[#EFF5F3]"
                >
                  Destinations
                </Link>
                <Link
                  href="/blog"
                  className="inline-flex min-h-11 items-center rounded-full bg-[#0B2228] px-4 py-2 text-xs font-semibold text-white hover:bg-[#143D46]"
                >
                  Full Archive
                </Link>
              </div>
            </div>

            <NewsletterCTA source="landing" />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
