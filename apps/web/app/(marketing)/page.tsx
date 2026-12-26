import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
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
import {
  HOMEPAGE_H1_EMPHASIS,
  HOMEPAGE_H1_LEAD,
  HOMEPAGE_H1_TAIL,
  HOMEPAGE_METADATA,
} from "@/lib/seo/homepage";

export const metadata: Metadata = HOMEPAGE_METADATA;

const TOP_POINTS_GUIDES = [
  {
    slug: "hilton-honors-credit-card-benefits-comparison",
    category: "Hilton Honors",
    title: "Hilton Honors Credit Cards: Full Benefits Comparison Guide",
    summary:
      "Compare the No-Fee, Surpass, and Aspire side by side on Gold/Diamond status, quarterly credits, and free nights.",
  },
  {
    slug: "hotel-loyalty-programs-ranked",
    category: "Hotel Loyalty",
    title: "Hotel Loyalty Programs Ranked: Honest Comparison",
    summary:
      "World of Hyatt vs. Hilton Honors vs. Marriott Bonvoy—real cents-per-point math and elite perks that actually matter.",
  },
  {
    slug: "how-to-get-free-hotel-rooms",
    category: "Free Nights",
    title: "How to Get Free Hotel Stays: 10 Legitimate Strategies",
    summary:
      "Anniversary free-night certificates, 5th-night-free award stays, and transfer sweet spots that cut lodging to $0.",
  },
  {
    slug: "amex-platinum-digital-entertainment-credit-guide",
    category: "Amex Platinum",
    title: "Amex Platinum Credits & Statement Benefits Playbook",
    summary:
      "How to actually offset a $695 annual fee without forcing unnatural spending—plus Fine Hotels + Resorts math.",
  },
  {
    slug: "marriott-bonvoy-credit-card-free-night-guide",
    category: "Marriott Bonvoy",
    title: "Marriott Bonvoy Credit Card Free Night Guide",
    summary:
      "Maximizing 35k, 50k, and 85k Free Night Awards with top-off points across Asia and Europe.",
  },
  {
    slug: "delta-skymiles-credit-card-best-choice",
    category: "Airlines",
    title: "Delta SkyMiles Credit Cards: Which One Is Worth Keeping?",
    summary:
      "TakeOff 15 award discounts, free checked bags, and Companion Certificate math compared honestly.",
  },
];

const TOP_ASIA_GUIDES = [
  {
    slug: "shenzhen-itinerary-3-days-first-time-visitors",
    region: "China · Guangdong",
    title: "Shenzhen in 3 Days: Futian Skylines to Shekou & the Coast",
    tag: "Itinerary",
  },
  {
    slug: "where-to-stay-in-shenzhen-first-time-visitors",
    region: "China · Neighborhoods",
    title: "Where to Stay in Shenzhen: Futian, Nanshan, Shekou & Luohu",
    tag: "Where to Stay",
  },
  {
    slug: "qingdao-food-guide-first-time-visitors",
    region: "China · Shandong",
    title: "Qingdao Food Guide: Seafood Markets, Tsingtao & What to Skip",
    tag: "Food Guide",
  },
  {
    slug: "xiamen-food-guide-first-time-visitors",
    region: "China · Fujian",
    title: "Xiamen Food Guide: Satay Noodles, Night Markets & Gulangyu",
    tag: "Food Guide",
  },
  {
    slug: "where-to-stay-in-kunming-first-time-visitors",
    region: "China · Yunnan",
    title: "Where to Stay in Kunming: Green Lake, Old Town & Local Trade-Offs",
    tag: "Where to Stay",
  },
  {
    slug: "where-to-stay-in-hangzhou-first-time-visitors",
    region: "China · Zhejiang",
    title: "Where to Stay in Hangzhou: West Lake vs. Hubin vs. Longjing",
    tag: "Where to Stay",
  },
  {
    slug: "taiwan-east-coast-road-trip-itinerary-first-time",
    region: "Taiwan · East Coast",
    title: "Taiwan East Coast & Taitung: First-Timer Coastal Route",
    tag: "Road Trip",
  },
  {
    slug: "izu-peninsula-travel-guide-first-time-visitors",
    region: "Japan · Shizuoka",
    title: "Izu Peninsula First-Timer Guide: Onsen, Coastlines & Rail Access",
    tag: "Off-Path Japan",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#FAF8F3] antialiased text-slate-900 overflow-x-clip">
      <Header />
      <main id="main-content" tabIndex={-1}>
        {/* ─── Editorial Masthead + Flagship Interactive Calculator ─── */}
        <section className="relative pt-24 pb-16 lg:pt-32 lg:pb-20">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-gradient-to-b from-[#EFF5F3]/90 via-[#FAF8F3] to-[#FAF8F3]"
          />
          <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#DCE5E3] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#143D46] shadow-sm">
                <Sparkles
                  className="h-3.5 w-3.5 text-primary-700"
                  aria-hidden="true"
                />
                <span>
                  2027 Edition · Independent Math · Zero Signup Required
                </span>
              </div>

              <h1 className="font-editorial mt-5 text-4xl sm:text-5xl lg:text-[3.5rem] font-bold leading-[1.08] tracking-tight text-slate-900">
                {HOMEPAGE_H1_LEAD} {HOMEPAGE_H1_TAIL}{" "}
                <span className="italic text-[#143D46]">
                  {HOMEPAGE_H1_EMPHASIS}
                </span>
              </h1>

              <p className="mt-5 max-w-2xl text-base sm:text-lg leading-relaxed text-[#53676C]">
                No fluff, no generic AI itineraries. Model your real monthly
                spend to unlock free Hilton, Hyatt, and Marriott nights—or dive
                into practical first-timer field guides for China, Taiwan, and
                undercovered East Asia.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href="#points-calculator"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary-700 px-6 py-2.5 text-sm font-semibold text-white shadow-md shadow-primary-900/15 transition-colors hover:bg-primary-800"
                >
                  <Calculator className="h-4 w-4" aria-hidden="true" />
                  <span>Calculate Free Nights</span>
                </a>
                <a
                  href="#asia-guides"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#143D46]/25 bg-white px-5 py-2.5 text-sm font-semibold text-[#143D46] transition-colors hover:bg-[#EFF5F3]"
                >
                  <Compass className="h-4 w-4" aria-hidden="true" />
                  <span>Explore China &amp; Asia Guides</span>
                </a>
                <Link
                  href="/disclosure"
                  className="inline-flex min-h-11 items-center gap-1.5 px-2 text-xs font-semibold text-[#53676C] hover:text-[#143D46]"
                >
                  <ShieldCheck
                    className="h-4 w-4 text-[#0F766E]"
                    aria-hidden="true"
                  />
                  <span>How we stay independent</span>
                </Link>
              </div>
            </div>

            {/* Interactive Flagship Calculator */}
            <div id="points-calculator" className="mt-10 scroll-mt-24">
              <HotelPointsCalculator
                variant="full"
                newsletterSource="landing"
              />
            </div>
          </div>
        </section>

        {/* ─── Section 2: 2027 Travel Credit Cards & Hotel Points Hub ─── */}
        <section
          id="points-guides"
          aria-labelledby="points-guides-heading"
          className="border-t border-[#DCE5E3] bg-white py-16 lg:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0F766E]">
                  <CreditCard className="h-4 w-4" aria-hidden="true" />
                  <span>Travel Points &amp; Hotel Loyalty</span>
                </div>
                <h2
                  id="points-guides-heading"
                  className="font-editorial mt-2 text-3xl sm:text-4xl font-bold text-slate-900"
                >
                  2027 Card &amp; Free-Night Playbooks
                </h2>
                <p className="mt-2 text-sm sm:text-base text-[#53676C]">
                  Straight math on hotel certificates, annual-fee breakevens,
                  and transfer partners—written for travelers who want real
                  value instead of hype.
                </p>
              </div>
              <Link
                href="/blog/category/money"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[#DCE5E3] bg-[#FAF8F3] px-5 py-2 text-sm font-semibold text-[#143D46] hover:bg-[#EFF5F3] transition-colors"
              >
                <span>All Money &amp; Points Guides</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {TOP_POINTS_GUIDES.map((guide) => (
                <Link
                  key={guide.slug}
                  href={`/blog/${guide.slug}`}
                  className="group flex flex-col justify-between rounded-2xl border border-[#DCE5E3] bg-[#FAF8F3] p-6 transition-all hover:border-[#143D46] hover:bg-white hover:shadow-lg hover:shadow-[#143D46]/5"
                >
                  <div>
                    <span className="inline-block rounded-full bg-[#EFF5F3] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#0F766E]">
                      {guide.category}
                    </span>
                    <h3 className="font-editorial mt-3.5 text-xl font-bold leading-snug text-slate-900 group-hover:text-primary-700 transition-colors">
                      {guide.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#53676C]">
                      {guide.summary}
                    </p>
                  </div>
                  <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#143D46]">
                    <span>Read comparison</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* ─── Section 3: China & East Asia First-Timer Guides Hub ─── */}
        <section
          id="asia-guides"
          aria-labelledby="asia-guides-heading"
          className="border-t border-[#DCE5E3] bg-[#FAF8F3] py-16 lg:py-24 scroll-mt-20"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary-800">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                  <span>First-Timer Field Guides</span>
                </div>
                <h2
                  id="asia-guides-heading"
                  className="font-editorial mt-2 text-3xl sm:text-4xl font-bold text-slate-900"
                >
                  China, Taiwan &amp; Undercovered East Asia
                </h2>
                <p className="mt-2 text-sm sm:text-base text-[#53676C]">
                  Practical neighborhood trade-offs, local food spots,
                  high-speed rail tips, and eSIM checklists for cities Western
                  guidebooks skip.
                </p>
              </div>
              <Link
                href="/blog/category/guides"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[#DCE5E3] bg-white px-5 py-2 text-sm font-semibold text-[#143D46] hover:bg-[#EFF5F3] transition-colors"
              >
                <span>Browse All Field Guides</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            {/* Practical China Readiness Strip */}
            <div className="mb-8 grid gap-3 sm:grid-cols-3 rounded-2xl border border-[#DCE5E3] bg-[#0E2C33] p-5 text-white">
              <div className="flex items-start gap-3">
                <Wifi
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#F97066]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#FFF5EE]">
                    Great-Firewall eSIMs
                  </p>
                  <p className="mt-1 text-xs text-[#EFF5F3]/80">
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
                  <p className="text-xs font-bold uppercase tracking-wider text-[#FFF5EE]">
                    Bullet Trains &amp; Hotels
                  </p>
                  <p className="mt-1 text-xs text-[#EFF5F3]/80">
                    District-by-district hotel trade-offs plus passport-friendly
                    rail booking tips.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Globe
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#F97066]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#FFF5EE]">
                    Alipay &amp; WeChat Ready
                  </p>
                  <p className="mt-1 text-xs text-[#EFF5F3]/80">
                    Built-in first-timer cheat sheets for linking foreign cards
                    and ordering like a local.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {TOP_ASIA_GUIDES.map((guide) => (
                <Link
                  key={guide.slug}
                  href={`/blog/${guide.slug}`}
                  className="group flex flex-col justify-between rounded-2xl border border-[#DCE5E3] bg-white p-5 transition-all hover:border-[#143D46] hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-[#53676C]">
                        {guide.region}
                      </span>
                      <span className="rounded-full bg-[#EFF5F3] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#143D46]">
                        {guide.tag}
                      </span>
                    </div>
                    <h3 className="font-editorial mt-3 text-lg font-bold leading-snug text-slate-900 group-hover:text-primary-700 transition-colors">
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
          </div>
        </section>

        {/* ─── Section 4: Utility Directory + Owned-Audience Newsletter ─── */}
        <section className="border-t border-[#DCE5E3] bg-white py-16">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#DCE5E3] bg-[#FAF8F3] p-6">
              <div className="flex items-start gap-3">
                <BookOpen
                  className="mt-1 h-5 w-5 shrink-0 text-[#143D46]"
                  aria-hidden="true"
                />
                <div>
                  <h2 className="font-editorial text-xl font-bold text-slate-900">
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
                  className="inline-flex min-h-11 items-center rounded-full border border-[#DCE5E3] bg-white px-4 py-2 text-xs font-semibold text-[#143D46] hover:bg-[#EFF5F3]"
                >
                  All Tools
                </Link>
                <Link
                  href="/destinations"
                  className="inline-flex min-h-11 items-center rounded-full border border-[#DCE5E3] bg-white px-4 py-2 text-xs font-semibold text-[#143D46] hover:bg-[#EFF5F3]"
                >
                  Destinations
                </Link>
                <Link
                  href="/blog"
                  className="inline-flex min-h-11 items-center rounded-full bg-[#143D46] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0E2C33]"
                >
                  Full Archive
                </Link>
              </div>
            </div>

            <NewsletterCTA />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
