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
    "How Faroway stays independent, how our Wallet X-Ray and 2027 travel card calculators work, and how partner links support our free tools.",
  alternates: { canonical: "/disclosure" },
};

export default function DisclosurePage() {
  return (
    <div className="min-h-screen bg-[#FAF8F3] text-slate-900 overflow-x-clip">
      <Header />
      <main id="main-content" tabIndex={-1} className="pt-28 pb-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#EFF5F3] px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#0F766E]">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>FTC &amp; Financial Publisher Transparency</span>
          </div>

          <h1 className="font-editorial mt-4 text-3xl sm:text-4xl font-bold text-slate-900">
            Editorial Policy &amp; Advertiser Disclosure
          </h1>
          <p className="mt-3 text-sm text-[#53676C]">
            Last updated: December 28, 2026
          </p>

          <div className="mt-8 space-y-6 rounded-2xl border border-[#DCE5E3] bg-white p-6 sm:p-8 text-sm sm:text-base leading-relaxed text-slate-700 shadow-sm">
            <section>
              <h2 className="font-editorial text-xl font-bold text-slate-900 mb-2">
                How Faroway Makes Money
              </h2>
              <p>{AFFILIATE_DISCLOSURE_FULL}</p>
              <p className="mt-3">
                Faroway is an independent travel credit card, loyalty points,
                and travel finance publication. Some links to credit card
                issuers, points software (such as Seats.aero, Point.me, and
                CardPointers), travel money services (such as Wise), hotel
                platforms (such as Trip.com, Stay22, Booking.com, and Expedia),
                eSIM providers (such as Airalo), and activity marketplaces (such
                as Klook, GetYourGuide, and Viator) are affiliate or referral
                links. If you click through and apply, subscribe, or book, we
                may receive compensation from the partner or affiliate network
                (including CJ Affiliate, CardRatings/QuinStreet, FlexOffers,
                Impact, Partnerize, Travelpayouts, or direct partner programs)
                at no additional cost to you.
              </p>
            </section>

            <section>
              <h2 className="font-editorial text-xl font-bold text-slate-900 mb-2">
                Editorial &amp; Calculator Independence
              </h2>
              <p>
                Partner compensation never alters our editorial opinions, our
                Keep-vs-Cancel verdicts inside the{" "}
                <Link
                  href="/#wallet-xray"
                  className="font-semibold text-[#143D46] underline hover:text-primary-700"
                >
                  Wallet X-Ray Annual Fee Auditor
                </Link>
                , our Wait recommendations on the{" "}
                <Link
                  href="/#bonus-radar"
                  className="font-semibold text-[#143D46] underline hover:text-primary-700"
                >
                  2027 Bonus Radar
                </Link>
                , or the deterministic math inside our{" "}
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
                Opinions, point valuations, reviews, and calculations expressed
                on Faroway are ours alone and have not been provided,
                commissioned, reviewed, approved, or otherwise endorsed by
                American Express, Chase, Capital One, Hilton, Hyatt, Marriott,
                Delta, or any other bank, credit card issuer, airline, or hotel
                chain.
              </p>
            </section>

            <section>
              <h2 className="font-editorial text-xl font-bold text-slate-900 mb-2">
                Educational Information Only — Not Financial Advice
              </h2>
              <p>
                All calculator outputs, Wallet X-Ray verdicts, point valuations,
                and articles on Faroway are provided strictly for{" "}
                <strong>informational and educational purposes</strong>. Faroway
                is not a bank, credit card issuer, credit bureau, registered
                investment advisor, CPA, or law firm, and nothing on this site
                constitutes personalized financial, investment, legal, or tax
                advice.
              </p>
              <p className="mt-3">
                Credit card welcome bonuses, annual fees, statement credits,
                APRs, eligibility rules, and loyalty award charts change
                frequently without notice. We do not guarantee approval for any
                financial product. Always review the card issuer&apos;s live
                application terms, rates, and fee disclosures directly before
                applying.
              </p>
              <p className="mt-3 text-xs sm:text-sm text-[#53676C]">
                <strong>American Express Notice:</strong> Terms apply to
                American Express benefits and offers. Enrollment may be required
                for select American Express benefits and offers. Visit{" "}
                <a
                  href="https://www.americanexpress.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#143D46] underline hover:text-primary-700"
                >
                  americanexpress.com
                </a>{" "}
                to review current card terms, rates, and fees.
              </p>
            </section>

            <section>
              <h2 className="font-editorial text-xl font-bold text-slate-900 mb-2">
                Questions or Corrections
              </h2>
              <p>
                Spot an outdated annual fee, credit rule, or welcome bonus range
                in one of our calculators or guides? Email us anytime at{" "}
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
