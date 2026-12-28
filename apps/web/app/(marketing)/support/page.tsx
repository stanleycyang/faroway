import React from "react";
import Link from "next/link";
import {
  Calculator,
  CreditCard,
  Mail,
  MessageCircle,
  Shield,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { AFFILIATE_DISCLOSURE_FULL } from "@faroway/constants";
import { FAQAccordion } from "@/components/support/FAQAccordion";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

const HELP_TOPICS = [
  {
    icon: Shield,
    title: "Wallet X-Ray & Fee Audits",
    description:
      "How we score statement credits, compare against a free 2% baseline, and calculate Keep vs. Downgrade verdicts.",
  },
  {
    icon: Calculator,
    title: "2027 Points Calculator",
    description:
      "How our conservative 2027 valuations (Hilton, Hyatt, Marriott, Chase, Amex, Capital One, Delta) model Year-1 free nights.",
  },
  {
    icon: TrendingUp,
    title: "Bonus Radar & Alerts",
    description:
      "How we benchmark current public welcome bonuses against 24-month historical highs and send optional email alerts.",
  },
  {
    icon: CreditCard,
    title: "Bookings & Payments",
    description:
      "How third-party card applications, partner links, affiliate disclosures, and travel bookings work.",
  },
  {
    icon: Sparkles,
    title: "Privacy & Zero Bank Logins",
    description:
      "Why Wallet X-Ray runs locally in your browser and how to unsubscribe or request data deletion.",
  },
  {
    icon: Mail,
    title: "Corrections & Data Requests",
    description:
      "Report an outdated card fee, credit rule, or submit a CCPA/GDPR access or deletion request.",
  },
];

const FAQ_ITEMS = [
  {
    question: "Is Faroway really free?",
    answer: `Yes — all Wallet X-Ray audits, 2027 Free Hotel Nights calculators, Bonus Radar benchmarks, and editorial guides are 100% free with no paywalls. ${AFFILIATE_DISCLOSURE_FULL}`,
  },
  {
    question: "Does Faroway require my bank login or credit card number?",
    answer:
      "Never. Your Wallet X-Ray selections, checked statement credits, and monthly spend estimates run entirely in your browser and are not stored on our servers. We never ask for bank logins, card numbers, or Social Security numbers.",
  },
  {
    question: "Does Faroway give personalized financial advice?",
    answer:
      "No. Faroway is an independent educational publisher. Our calculators, valuations, and articles are for informational purposes only and do not constitute financial, investment, legal, or tax advice. Always verify current APRs, fees, and welcome-offer terms directly with the card issuer.",
  },
  {
    question: "How are card applications and travel bookings handled?",
    answer:
      "Faroway is not a bank, card issuer, or travel agency. When you click an outbound partner link to apply for a credit card, try a points tool, or book travel through providers such as Stay22, Booking.com, Travelpayouts, Viator, GetYourGuide, Duffel, SafetyWing, Airalo, or Wise, your application or booking is directly with that third-party provider under their own terms and privacy policy.",
  },
  {
    question: "How do I unsubscribe from alerts or delete my data?",
    answer:
      "You can request newsletter removal, data export, or deletion of any legacy account data anytime by emailing privacy@faroway.ai or support@faroway.ai. We respond to all privacy requests within 30 days.",
  },
  {
    question: "How do I report an outdated annual fee or welcome bonus?",
    answer:
      "Card issuers update fees, credits, and welcome offers frequently. Email support@faroway.ai with the card name or article link and we will verify and update our 2027 catalog.",
  },
];

export default function SupportPage() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <div className="min-h-screen bg-[#FAF8F3] antialiased text-[#0B2228] overflow-x-clip">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqSchema).replace(/</g, "\\u003c"),
        }}
      />
      <Header />
      <main id="main-content" tabIndex={-1} className="pt-28 pb-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#C9D6D4] bg-white px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#143D46]">
              <MessageCircle
                className="h-3.5 w-3.5 shrink-0 text-primary-700"
                aria-hidden="true"
              />
              <span>Help &amp; Support</span>
            </span>
            <h1 className="font-editorial mt-5 text-4xl sm:text-5xl font-bold leading-[1.08] tracking-[-0.02em] text-[#0B2228]">
              Questions, corrections &amp; privacy requests
            </h1>
            <p className="mt-4 text-base sm:text-lg leading-relaxed text-[#53676C]">
              Learn how our Wallet X-Ray math works, review our disclosures, or
              contact our team directly.
            </p>
          </div>

          <section
            aria-labelledby="help-topics-heading"
            className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            <h2 id="help-topics-heading" className="sr-only">
              Help Topics
            </h2>
            {HELP_TOPICS.map((topic) => {
              const Icon = topic.icon;
              return (
                <div
                  key={topic.title}
                  className="rounded-2xl border border-[#C9D6D4] bg-white p-6 shadow-xs"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B2228] text-emerald-300">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-editorial mt-4 text-lg font-bold text-[#0B2228]">
                    {topic.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#53676C]">
                    {topic.description}
                  </p>
                </div>
              );
            })}
          </section>

          <section aria-labelledby="faq-heading" className="mt-16">
            <h2
              id="faq-heading"
              className="font-editorial text-2xl sm:text-3xl font-bold text-[#0B2228] mb-6"
            >
              Frequently Asked Questions
            </h2>
            <FAQAccordion items={FAQ_ITEMS} />
          </section>

          <section
            aria-labelledby="contact-heading"
            className="mt-16 grid gap-5 md:grid-cols-2"
          >
            <h2 id="contact-heading" className="sr-only">
              Contact Faroway
            </h2>
            <div className="rounded-2xl border border-[#C9D6D4] bg-white p-7 shadow-xs">
              <h3 className="font-editorial text-xl font-bold text-[#0B2228]">
                General Support &amp; Corrections
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#53676C]">
                Spot an outdated annual fee, statement credit, or bonus range?
                Email us anytime.
              </p>
              <a
                href="mailto:support@faroway.ai"
                className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#0B2228] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#143D46] transition-colors"
              >
                <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>support@faroway.ai</span>
              </a>
            </div>

            <div className="rounded-2xl border border-[#C9D6D4] bg-white p-7 shadow-xs">
              <h3 className="font-editorial text-xl font-bold text-[#0B2228]">
                Privacy &amp; Legal Inquiries
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#53676C]">
                Submit data access, deletion, or unsubscribe requests under
                CCPA/CPRA or GDPR.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <a
                  href="mailto:privacy@faroway.ai"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#143D46] bg-white px-5 py-2.5 text-sm font-semibold text-[#143D46] hover:bg-[#EFF5F3] transition-colors"
                >
                  <span>privacy@faroway.ai</span>
                </a>
                <Link
                  href="/disclosure"
                  className="inline-flex min-h-11 items-center px-3 text-sm font-semibold text-[#143D46] underline hover:text-primary-700"
                >
                  Advertiser Disclosure
                </Link>
              </div>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
