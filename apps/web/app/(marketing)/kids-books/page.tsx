import type { Metadata } from "next";
import Link from "next/link";
import {
  Award,
  BookOpen,
  Compass,
  Download,
  Map,
  Palette,
  Printer,
  Sparkles,
} from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ParisBookShowcase } from "@/components/kids-books/ParisBookShowcase";

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://www.faroway.ai";

export const metadata: Metadata = {
  title: "Junior Explorer: Paris Kids Travel Activity Book (Printable PDF)",
  description:
    "A 16-page watercolor-illustrated printable Paris mystery & activity book for kids ages 5–11. Starring Gaspard the Gargoyle with picture-icon Flight & Bakery Bingo, a full-page Paris coloring scene, Métro maze, 12 museum-line Would You Rather cards, and Detective Certificate.",
  alternates: { canonical: "/kids-books" },
  openGraph: {
    title:
      "Faroway Junior Explorer — Paris Printable Kids Mystery & Activity Book",
    description:
      "Buy 2+ hours of screen-free plane quiet & zero museum-line meltdowns. 16 illustrated pages starring Gaspard the Gargoyle, picture-icon Bingo, full-page coloring, Métro maze & mystery trail. Free 3-page sample PDF.",
    type: "website",
    url: `${baseUrl}/kids-books`,
    images: [
      {
        url: "/images/kids-books/paris/cover.jpg",
        width: 1100,
        height: 1424,
        alt: "Faroway Junior Explorer Paris Field Book Cover starring Gaspard the Gargoyle",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Faroway Junior Explorer — Paris Printable Kids Mystery Book",
    description:
      "16 illustrated pages starring Gaspard the Gargoyle: picture-icon Flight & Bakery Bingo, full-page coloring scene, Paris Métro maze & 6-clue mystery. Free 3-page PDF sample.",
    images: ["/images/kids-books/paris/cover.jpg"],
  },
};

const CHAPTERS = [
  {
    pages: "Pages 01–04",
    title: "Passport, Backpack Tag, Flight Bingo & Coloring",
    desc: "30-second parent quick-start, cut-out backpack luggage tag, Gaspard’s mystery brief, picture-icon Flight Bingo, and a full-page Paris coloring scene.",
    Icon: Compass,
  },
  {
    pages: "Pages 05–08",
    title: "Solo Bakery Mission, French Cards & Clues #1–#3",
    desc: "3-step “Order Your Own Croissant” confidence card, 10 cut-out phonetic French cards, Gargoyle & Eiffel hunts, and picture-icon Bakery Bingo.",
    Icon: Map,
  },
  {
    pages: "Pages 09–12",
    title: "Louvre, Montmartre, Métro Maze & Wait-Buster Cards",
    desc: "Louvre sailboats & Montmartre step-counter quests, a real solvable Paris Métro tunnel maze, and 12 museum-line “Would You Rather: Paris” cards.",
    Icon: Sparkles,
  },
  {
    pages: "Pages 13–16",
    title: "Mystery Lock Finale, Postcard, Log & Certificate",
    desc: "12-word Paris Word Search, Gaspard’s 6-letter Golden Lock decoder, cut-out postcard, 5-day log with color-in badges, and Master Detective Certificate.",
    Icon: Award,
  },
];

const UPCOMING_CITIES = [
  {
    city: "Tokyo",
    subtitle: "Asakusa Lanterns, Shinkansen Bingo & Vending-Machine Hunt",
  },
  {
    city: "Rome",
    subtitle: "Colosseum Gladiators, Gelato Bingo & Fountain Detective",
  },
  {
    city: "London",
    subtitle: "Red Bus Bingo, Royal Guard Quest & Underground Spy Log",
  },
  {
    city: "New York",
    subtitle: "Skyscraper Spotter, Central Park Bridges & Pizza Scorecard",
  },
];

const FAQS = [
  {
    q: "What ages is the Paris Field Book designed for?",
    a: "Ages 5–11. Younger kids (5–7) and pre-readers love the picture-icon Flight & Bakery Bingo boards, the full-page Paris line-art coloring spread, spotting hidden mini-Gaspards, and coloring mission badges. Older kids (8–11) dive into the 6-clue Missing Golden Croissant mystery, solo French bakery mission, solvable Paris Métro maze, and Word Search independently.",
  },
  {
    q: "How do I print it at home—do I need a color printer?",
    a: "Color OR black-and-white! Every page uses high-contrast typography, clean vector icons, and a pure white line-art coloring spread so it looks sharp on any home printer (US Letter 8.5 × 11 in or A4 with Fit to Page). Clip it onto a lightweight travel clipboard with 6 colored pencils and you’re done in 30 seconds.",
  },
  {
    q: "Can I print more than one copy if I have two or three kids?",
    a: "Yes! Every download includes a personal & family print license—print as many copies as you need for siblings on your trip.",
  },
  {
    q: "How does it actually help during long museum lines and flights?",
    a: "Zero Wi-Fi, zero batteries, zero screen time. Pages 3–4 (Picture Flight Bingo + Full-Page Coloring Scene) keep kids busy at the gate and in the air, Page 12 gives you 12 silly “Would You Rather: Paris” wait-buster cards for queues and cafés, and the 6-clue mystery pulls kids enthusiastically from Notre-Dame to the Eiffel Tower and Montmartre.",
  },
];

export default function KidsBooksPage() {
  return (
    <div className="min-h-screen bg-[#FAF8F3] text-[#0B2228] overflow-x-clip">
      <Header />

      <main id="main-content" tabIndex={-1} className="pt-24 pb-20 lg:pt-28">
        {/* Hero & Interactive Spread Preview */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-16">
          <ParisBookShowcase />
        </section>

        {/* What's Inside All 16 Pages */}
        <section className="border-t border-[#DCE5E3] bg-white py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#C03A31]">
                Inside the 16-Page Field Book
              </p>
              <h2 className="font-editorial mt-2 text-3xl sm:text-4xl font-bold text-[#0B2228]">
                One connected mystery from gate to Eiffel Tower
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#53676C]">
                Instead of random worksheets, Gaspard the Gargoyle turns your
                flight, museum queues, and neighborhood walks into one playful
                6-clue adventure.
              </p>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {CHAPTERS.map(({ pages, title, desc, Icon }) => (
                <article
                  key={title}
                  className="rounded-2xl border border-[#DCE5E3] bg-[#FAF8F3] p-5 flex flex-col"
                >
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#143D46] text-[#FAF8F3]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <span className="font-mono text-[11px] font-bold text-[#C03A31]">
                      {pages}
                    </span>
                  </div>
                  <h3 className="font-editorial text-lg font-bold text-[#0B2228]">
                    {title}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#53676C]">
                    {desc}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Practical Specs Strip */}
        <section className="border-t border-[#DCE5E3] bg-[#143D46] py-12 text-[#FAF8F3]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid gap-6 sm:grid-cols-3">
            <div className="flex items-start gap-3.5">
              <Palette
                className="h-6 w-6 shrink-0 text-[#F2C46D] mt-0.5"
                aria-hidden="true"
              />
              <div>
                <h3 className="font-editorial text-lg font-bold">
                  Built for Ages 5–11 (Even Pre-Readers)
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-[#EFF5F3]/80">
                  Picture-icon Bingo, a full-page coloring spread, and hidden
                  mini-Gaspards hook younger kids while older siblings solve the
                  6-clue mystery.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3.5">
              <Printer
                className="h-6 w-6 shrink-0 text-[#F2C46D] mt-0.5"
                aria-hidden="true"
              />
              <div>
                <h3 className="font-editorial text-lg font-bold">
                  Crisp in Color or Black &amp; White
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-[#EFF5F3]/80">
                  30-second prep on any home printer (US Letter or A4). Buy
                  once, print unlimited copies for every child in your family.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3.5">
              <BookOpen
                className="h-6 w-6 shrink-0 text-[#F2C46D] mt-0.5"
                aria-hidden="true"
              />
              <div>
                <h3 className="font-editorial text-lg font-bold">
                  2+ Hours of Plane &amp; Queue Peace
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-[#EFF5F3]/80">
                  Designed for real travel bottlenecks—long flights, café waits,
                  and museum lines—ending in a frame-worthy Master Detective
                  Certificate.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Coming Next in the Series */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0F766E]">
                Junior Explorer Series Roadmap
              </p>
              <h2 className="font-editorial mt-2 text-2xl sm:text-3xl font-bold text-[#0B2228]">
                Next cities in production
              </h2>
            </div>
            <a
              href="/downloads/faroway-paris-junior-explorer-sample.pdf"
              download="faroway-paris-junior-explorer-sample.pdf"
              className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#143D46] underline hover:text-[#C03A31]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Download Free Paris Sample First</span>
            </a>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {UPCOMING_CITIES.map((item) => (
              <div
                key={item.city}
                className="rounded-2xl border border-[#DCE5E3] bg-white p-5"
              >
                <span className="inline-block rounded-full bg-[#EFF5F3] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#143D46]">
                  In Production
                </span>
                <h3 className="font-editorial mt-3 text-xl font-bold text-[#0B2228]">
                  {item.city} Field Book
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#53676C]">
                  {item.subtitle}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Parent FAQ & Safety Note */}
        <section className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 pt-4">
          <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#0B2228] mb-6">
            Parent Questions
          </h2>
          <div className="space-y-3">
            {FAQS.map((item) => (
              <div
                key={item.q}
                className="rounded-2xl border border-[#DCE5E3] bg-white p-5"
              >
                <h3 className="font-semibold text-sm sm:text-base text-[#0B2228]">
                  {item.q}
                </h3>
                <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#53676C]">
                  {item.a}
                </p>
              </div>
            ))}
          </div>

          <p className="mt-8 text-xs leading-relaxed text-[#53676C]">
            <strong>Family Fun &amp; Supervision Note:</strong> Faroway Junior
            Explorer Field Books are created for family entertainment and
            educational engagement only. Adult supervision is required while
            exploring public streets, transit stations, and parks. Attraction
            access, hours, and displays can change—verify venue details directly
            before visiting. See our{" "}
            <Link
              href="/terms"
              className="font-semibold text-[#143D46] underline hover:text-[#C03A31]"
            >
              Terms of Service
            </Link>
            .
          </p>
        </section>
      </main>

      <Footer />
    </div>
  );
}
