import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { AFFILIATE_DISCLOSURE_FULL } from "@faroway/constants";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Editorial Policy & Advertiser Disclosure",
  description:
    "How Faroway stays independent, how our travel points calculators work, and how partner commissions support our free guides and tools.",
  alternates: { canonical: "/disclosure" },
};

export default function DisclosurePage() {
  return (
    <div className="min-h-screen bg-[#FAF8F3] text-slate-900 overflow-x-clip">
      <Header />
      <main id="main-content" tabIndex={-1} className="pt-28 pb-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#EFF5F3] px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#0F766E]">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>FTC &amp; Financial Publisher Transparency</span>
          </div>

          <h1 className="font-editorial mt-4 text-3xl sm:text-4xl font-bold text-slate-900">
            Editorial Policy &amp; Advertiser Disclosure
          </h1>
          <p className="mt-3 text-sm text-[#53676C]">
            Last updated: December 2026
          </p>

          <div className="mt-8 space-y-6 rounded-2xl border border-[#DCE5E3] bg-white p-6 sm:p-8 text-sm sm:text-base leading-relaxed text-slate-700 shadow-sm">
            <section>
              <h2 className="font-editorial text-xl font-bold text-slate-900 mb-2">
                How Faroway Makes Money
              </h2>
              <p>{AFFILIATE_DISCLOSURE_FULL}</p>
              <p className="mt-3">
                Faroway is an independent travel finance and destination guide
                publication. Some links to credit card issuers, points software,
                hotel platforms (such as Trip.com, Stay22, Booking.com, and
                Expedia), eSIM providers (such as Airalo), activity marketplaces
                (such as Klook, GetYourGuide, and Viator), and travel money
                services (such as Wise) are affiliate or referral links. If you
                click through and apply, subscribe, or book, we may receive
                compensation from the partner or affiliate network (including
                Travelpayouts, CJ Affiliate, CardRatings, FlexOffers, or direct
                partner programs).
              </p>
            </section>

            <section>
              <h2 className="font-editorial text-xl font-bold text-slate-900 mb-2">
                Editorial &amp; Calculator Independence
              </h2>
              <p>
                Partner compensation never alters our editorial ratings, our
                destination recommendations, or the deterministic math inside
                our{" "}
                <Link
                  href="/calculator"
                  className="font-semibold text-[#143D46] underline hover:text-primary-700"
                >
                  Free Hotel Nights &amp; Travel Card Calculator
                </Link>
                . We include cards and tools with zero active affiliate
                relationship alongside partner offers so comparisons remain
                honest and complete.
              </p>
              <p className="mt-3">
                Opinions, point valuations, and calculations expressed on
                Faroway are ours alone and have not been reviewed, approved, or
                endorsed by any bank, credit card issuer, airline, or hotel
                chain.
              </p>
            </section>

            <section>
              <h2 className="font-editorial text-xl font-bold text-slate-900 mb-2">
                Financial Information &amp; Offer Accuracy
              </h2>
              <p>
                Credit card welcome bonuses, annual fees, statement credits, APR
                ranges, and loyalty award charts change frequently. While we
                strive to keep our 2027 guides and benchmark valuations current,
                all calculator figures are estimates—always verify exact terms
                and disclosures directly with the card issuer or travel provider
                before applying or booking. Faroway does not provide
                personalized financial, tax, or legal advice.
              </p>
            </section>

            <section>
              <h2 className="font-editorial text-xl font-bold text-slate-900 mb-2">
                Questions or Corrections
              </h2>
              <p>
                Spot an outdated annual fee, credit rule, or local detail in one
                of our Asia guides? Email us anytime at{" "}
                <a
                  href="mailto:support@faroway.ai"
                  className="font-semibold text-[#143D46] underline hover:text-primary-700"
                >
                  support@faroway.ai
                </a>{" "}
                or visit our{" "}
                <Link
                  href="/support"
                  className="font-semibold text-[#143D46] underline hover:text-primary-700"
                >
                  Support page
                </Link>
                .
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
