import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, Compass, ShieldCheck } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { HotelPointsCalculator } from "@/components/calculator/HotelPointsCalculator";
import { TravelpayoutsDriveScript } from "@/components/affiliates/TravelpayoutsDriveScript";
import { TRAVEL_CARDS_2027 } from "@/lib/monetization/card-catalog";

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://www.faroway.ai";

export const metadata: Metadata = {
  title: "2027 Free Hotel Nights & Travel Credit Card Calculator",
  description:
    "Calculate how many free Hilton, Hyatt, or Marriott nights your monthly spend unlocks in 2027. Compare Year-1 net value, welcome bonuses, and annual fee breakeven—no signup required.",
  alternates: { canonical: "/calculator" },
  openGraph: {
    title: "2027 Free Hotel Nights & Travel Credit Card Calculator | Faroway",
    description:
      "Model your realistic monthly spend to see exact Year-1 free hotel nights, transfer-partner points, and annual fee breakeven.",
    url: `${baseUrl}/calculator`,
    type: "website",
  },
};

const FEATURED_MONEY_GUIDES = [
  {
    slug: "hilton-honors-credit-card-benefits-comparison",
    title: "Hilton Honors Credit Cards: Full Benefits Comparison Guide",
    tag: "Hilton",
  },
  {
    slug: "hotel-loyalty-programs-ranked",
    title: "Hotel Loyalty Programs Ranked: Honest Comparison",
    tag: "Hotel Loyalty",
  },
  {
    slug: "how-to-get-free-hotel-rooms",
    title: "How to Get Free Hotel Stays: 10 Legitimate Strategies",
    tag: "Free Nights",
  },
  {
    slug: "amex-platinum-digital-entertainment-credit-guide",
    title: "Amex Platinum Credits & Fine Hotels + Resorts Breakdown",
    tag: "Amex",
  },
  {
    slug: "marriott-bonvoy-credit-card-free-night-guide",
    title: "Marriott Bonvoy Free Night Awards Explained",
    tag: "Marriott",
  },
  {
    slug: "delta-skymiles-credit-card-best-choice",
    title: "Delta SkyMiles Credit Cards: Which One Actually Pays Off?",
    tag: "Airlines",
  },
];

const FAQ_ITEMS = [
  {
    q: "How does Faroway calculate Year-1 net value?",
    a: "We multiply your monthly dining, grocery, travel, and everyday spend by each card's published earn multipliers, add a typical public welcome bonus estimate, apply conservative 2027 point valuations (such as 0.6¢ for Hilton, 0.8¢ for Marriott, 1.8¢ for Hyatt/Amex, and 1.9¢ for Chase), haircut recurring statement credits by 40% to avoid inflated math, and subtract the annual fee.",
  },
  {
    q: "Do affiliate commissions influence card rankings in the calculator?",
    a: "No. Rankings are computed deterministically from your spend inputs, selected hotel/airline preference, and annual fee cap. Cards without active partner links rank identically to cards with partner links.",
  },
  {
    q: "Should I verify the current welcome bonus before applying?",
    a: "Yes. Card issuers adjust welcome offers, statement credits, and annual fees throughout the year. Always confirm exact terms directly on the issuer's application page before applying.",
  },
];

export default function CalculatorPage() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  return (
    <div className="min-h-screen bg-[#FAF8F3] text-slate-900 overflow-x-clip">
      <TravelpayoutsDriveScript />
      <Header />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <main id="main-content" tabIndex={-1} className="pt-24 lg:pt-28 pb-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-8">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0F766E]">
              Independent Travel Finance Utility
            </p>
            <h1 className="font-editorial mt-2 text-3xl sm:text-5xl font-bold tracking-tight text-slate-900">
              Free Hotel Nights &amp; Travel Card Calculator
            </h1>
            <p className="mt-4 text-base sm:text-lg leading-relaxed text-[#53676C]">
              Stop guessing whether a $95, $150, or $550 annual fee actually
              pays off. Model your real monthly spend to compare Year-1 free
              nights and net point value across Hilton, Hyatt, Marriott, Chase,
              Amex, Delta, and Capital One.
            </p>
          </div>

          <HotelPointsCalculator variant="full" newsletterSource="landing" />

          {/* Side-by-side 2027 Valuation Reference Table (GEO / AI-Citation Friendly) */}
          <section className="mt-16" aria-labelledby="valuation-table-heading">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
              <div>
                <h2
                  id="valuation-table-heading"
                  className="font-editorial text-2xl sm:text-3xl font-bold text-slate-900"
                >
                  2027 Faroway Card &amp; Point Valuation Benchmarks
                </h2>
                <p className="mt-1 text-sm text-[#53676C]">
                  Conservative baseline valuations used by our
                  calculator—updated for 2027 hotel award charts and credit-card
                  fee structures.
                </p>
              </div>
              <Link
                href="/disclosure"
                className="inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold text-[#143D46] hover:text-primary-700"
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>Editorial &amp; Advertiser Disclosure</span>
              </Link>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-[#C9D6D4] bg-white shadow-xs">
              <table
                aria-labelledby="valuation-table-heading"
                className="w-full min-w-[620px] text-left text-sm"
              >
                <thead className="border-b border-[#DCE5E3] bg-[#EFF5F3] text-xs font-semibold uppercase tracking-wider text-[#143D46]">
                  <tr>
                    <th scope="col" className="px-4 py-3.5">
                      Card
                    </th>
                    <th scope="col" className="px-4 py-3.5 whitespace-nowrap">
                      Annual Fee
                    </th>
                    <th scope="col" className="px-4 py-3.5 whitespace-nowrap">
                      Currency
                    </th>
                    <th scope="col" className="px-4 py-3.5 whitespace-nowrap">
                      Est. Value / Pt
                    </th>
                    <th scope="col" className="px-4 py-3.5">
                      Best For
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCE5E3]/70">
                  {TRAVEL_CARDS_2027.map((card) => (
                    <tr key={card.id} className="hover:bg-[#FAF8F3]">
                      <td className="px-4 py-3.5 font-semibold text-slate-900">
                        <Link
                          href={`/blog/${card.guideSlug}`}
                          className="inline-flex min-h-11 items-center -my-2 hover:text-primary-700 hover:underline"
                        >
                          {card.name}
                        </Link>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap tabular-nums text-slate-700">
                        ${card.annualFee}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-slate-700">
                        {card.pointCurrency}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap tabular-nums font-semibold text-[#0F766E]">
                        {card.centsPerPoint}¢
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#53676C]">
                        {card.bestFor}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Deep-Dive Guides */}
          <section className="mt-16" aria-labelledby="money-guides-heading">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0F766E] mb-2">
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Deep-Dive Playbooks</span>
            </div>
            <h2
              id="money-guides-heading"
              className="font-editorial text-2xl sm:text-3xl font-bold text-slate-900 mb-6"
            >
              Most-Read 2027 Points &amp; Hotel Loyalty Guides
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURED_MONEY_GUIDES.map((guide) => (
                <Link
                  key={guide.slug}
                  href={`/blog/${guide.slug}`}
                  className="group flex flex-col justify-between rounded-2xl border border-[#DCE5E3] bg-white p-5 transition-all hover:border-[#143D46] hover:shadow-md"
                >
                  <div>
                    <span className="inline-block rounded-full bg-[#EFF5F3] px-2.5 py-0.5 text-[11px] font-semibold text-[#143D46]">
                      {guide.tag}
                    </span>
                    <h3 className="font-editorial mt-3 text-lg font-bold text-slate-900 group-hover:text-primary-700 transition-colors">
                      {guide.title}
                    </h3>
                  </div>
                  <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#143D46]">
                    <span>Read guide</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* FAQ */}
          <section className="mt-16 rounded-2xl border border-[#DCE5E3] bg-white p-6 sm:p-8">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0F766E] mb-2">
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Methodology FAQ</span>
            </div>
            <h2 className="font-editorial text-2xl font-bold text-slate-900 mb-6">
              How Our Math Works
            </h2>
            <dl className="space-y-5">
              {FAQ_ITEMS.map((item) => (
                <div
                  key={item.q}
                  className="border-b border-[#DCE5E3]/80 pb-5 last:border-b-0 last:pb-0"
                >
                  <dt className="text-sm font-bold text-slate-900">{item.q}</dt>
                  <dd className="mt-1.5 text-sm leading-relaxed text-[#53676C]">
                    {item.a}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
