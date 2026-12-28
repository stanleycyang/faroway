import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

const PRINCIPLES = [
  {
    icon: ShieldCheck,
    title: "Radical Math Honesty",
    description:
      "Most travel card blogs push whichever card pays the highest commission that week. Faroway computes deterministic math—flagging negative-ROI renewals and telling you plainly when to downgrade or wait for an elevated bonus.",
  },
  {
    icon: Calculator,
    title: "Zero Bank Logins",
    description:
      "Our Wallet X-Ray and 2027 Free Nights Calculator run entirely in your browser. We never ask for bank credentials, credit card numbers, or Social Security numbers.",
  },
  {
    icon: Sparkles,
    title: "Craftsmanship",
    description:
      "Every valuation benchmark, statement credit checklist, and downgrade path is researched and structured so you can audit your card stack in minutes without spreadsheets.",
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#FAF8F3] antialiased text-[#0B2228] overflow-x-clip">
      <Header />
      <main id="main-content" tabIndex={-1} className="pt-28 pb-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#C9D6D4] bg-white px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#143D46]">
              <Sparkles
                className="h-3.5 w-3.5 shrink-0 text-primary-700"
                aria-hidden="true"
              />
              <span>About Faroway</span>
            </span>
            <h1 className="font-editorial mt-5 text-4xl sm:text-5xl font-bold leading-[1.08] tracking-[-0.02em] text-[#0B2228]">
              Independent math for travel credit cards &amp; loyalty points.
            </h1>
            <p className="mt-5 text-base sm:text-lg leading-relaxed text-[#53676C]">
              Faroway helps travelers stop overpaying annual fees, recover
              forgotten statement credits, and turn everyday spend into free
              hotel nights and award flights—backed by transparent 2027
              valuation benchmarks and zero bank logins.
            </p>
          </div>

          <section
            aria-labelledby="principles-heading"
            className="mt-14 grid gap-5 md:grid-cols-3"
          >
            <h2 id="principles-heading" className="sr-only">
              Our Principles
            </h2>
            {PRINCIPLES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-[#C9D6D4] bg-white p-6 shadow-xs"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0B2228] text-emerald-300">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-editorial mt-4 text-xl font-bold text-[#0B2228]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#53676C]">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </section>

          <section
            aria-labelledby="how-we-stay-free-heading"
            className="mt-14 rounded-3xl border border-[#C9D6D4] bg-white p-7 sm:p-10 shadow-xs"
          >
            <h2
              id="how-we-stay-free-heading"
              className="font-editorial text-2xl sm:text-3xl font-bold text-[#0B2228]"
            >
              How Faroway stays 100% free
            </h2>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#53676C]">
              We don&apos;t lock our calculators behind paywalls or sell your
              personal data. When you choose to apply for a card, try a points
              companion tool, or book travel through a verified partner link,
              Faroway may earn a commission at zero extra cost to you. Partner
              relationships never change our Keep-vs-Cancel math or Wait
              verdicts.
            </p>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2 text-sm text-[#182B31]">
              <li className="flex items-start gap-2">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]"
                  aria-hidden="true"
                />
                <span>
                  Deterministic calculator math — no advertiser-bought rankings
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]"
                  aria-hidden="true"
                />
                <span>
                  Educational information only — never bank-affiliated or
                  sponsored verdicts
                </span>
              </li>
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/#wallet-xray"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#0B2228] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#143D46] transition-colors"
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>Run Wallet X-Ray</span>
              </Link>
              <Link
                href="/calculator"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#143D46] bg-white px-6 py-2.5 text-sm font-semibold text-[#143D46] hover:bg-[#EFF5F3] transition-colors"
              >
                <TrendingUp className="h-4 w-4" aria-hidden="true" />
                <span>2027 Free Nights Calculator</span>
              </Link>
              <Link
                href="/disclosure"
                className="inline-flex min-h-11 items-center gap-1.5 px-3 text-sm font-semibold text-[#143D46] underline hover:text-primary-700"
              >
                <span>Read Advertiser Disclosure</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
