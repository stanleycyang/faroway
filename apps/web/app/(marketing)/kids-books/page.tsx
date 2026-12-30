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
    "A 16-page watercolor-illustrated printable Paris travel field book for kids ages 5–11. Scavenger hunts, Bakery Bingo, Flight Bingo, pocket French cards, puzzles, and Explorer Certificate.",
  alternates: { canonical: "/kids-books" },
  openGraph: {
    title: "Faroway Junior Explorer — Paris Printable Kids Travel Book",
    description:
      "16 illustrated, screen-free pages of Paris scavenger hunts, Bakery Bingo, pocket French, and flight puzzles. Download a free 3-page sample PDF.",
    type: "website",
    url: `${baseUrl}/kids-books`,
    images: [
      {
        url: "/images/kids-books/paris/cover.jpg",
        width: 1100,
        height: 1424,
        alt: "Faroway Junior Explorer Paris Field Book Cover",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Faroway Junior Explorer — Paris Printable Kids Travel Book",
    description:
      "16 illustrated pages of Paris scavenger hunts, Bakery Bingo, flight games & explorer badges. Free 3-page PDF sample.",
    images: ["/images/kids-books/paris/cover.jpg"],
  },
};

const CHAPTERS = [
  {
    pages: "Pages 01–03",
    title: "Passport, Backpack & Flight Survival",
    desc: "Self-portrait Explorer ID, kid-owned daypack checklist, Sky-High Flight Bingo, window sketchpad, and 3-round tic-tac-toe.",
    Icon: Compass,
  },
  {
    pages: "Pages 04–05",
    title: "Paris Map & Cut-Out French Cards",
    desc: "Kid-friendly 6-zone Seine map, 5 fun Paris facts, and 10 dashed cut-out French phrase cards with easy pronunciation.",
    Icon: Map,
  },
  {
    pages: "Pages 06–11",
    title: "6 Neighborhood Scavenger Hunts",
    desc: "Île de la Cité Gargoyle Hunt, Eiffel Detective, Parisian Bakery Bingo, Louvre & Sailboats, Montmartre Steps, and Métro Hunt.",
    Icon: Sparkles,
  },
  {
    pages: "Pages 12–16",
    title: "Puzzles, Postcard, Journal & Certificate",
    desc: "12-word Paris Word Search, Secret Eiffel Cipher, cut-out postcard, 5-day trip log, 6 color-in badges, and Master Certificate.",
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
    a: "Ages 5–11. Younger kids (5–7) love the illustrated Bakery Bingo, Flight Bingo, drawing frames, and color-in mission badges with a parent reading clues aloud. Older kids (8–11) can tackle the 355-point scavenger hunts, French phonetics, Word Search, and Secret Eiffel Code independently.",
  },
  {
    q: "How do I print it at home?",
    a: "It’s formatted for standard US Letter (8.5 × 11 in) and scales cleanly onto A4 with Fit to Page. Print single-sided or double-sided in color (warm ink-friendly paper background) and clip onto a lightweight travel clipboard or fold into a folder.",
  },
  {
    q: "Can I print more than one copy if I have two or three kids?",
    a: "Yes! Every download includes a personal & family print license—print as many copies as you need for siblings on your trip.",
  },
  {
    q: "Do I need an app or internet connection in Paris?",
    a: "Zero Wi-Fi, zero batteries, zero screen time. Print it before your flight, pack 6 colored pencils, and hand it to your explorer at the gate.",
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
                Every page works on the plane or on the streets of Paris
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#53676C]">
                Built for real family pacing—short visual clues that turn walks
                between cafés, museums, and Métro stops into a game.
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
                  Original Watercolor Art
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-[#EFF5F3]/80">
                  Custom French picture-book vignettes on warm, ink-conscious
                  cream pages—zero generic clip art.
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
                  Print Unlimited Family Copies
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-[#EFF5F3]/80">
                  Buy once, print for every child in your household on US Letter
                  or A4. Clip to a clipboard and go.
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
                  Instant Keepsake Souvenir
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-[#EFF5F3]/80">
                  Finished with their own gargoyle drawings, 5-day trip log,
                  colored badges, and signed Master Certificate.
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
