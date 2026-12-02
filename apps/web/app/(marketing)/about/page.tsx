import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Globe,
  Shield,
  Sparkles,
  Heart,
  Clock,
  Zap,
  WifiOff,
  MapPin,
  ChevronDown,
  Check,
  Users,
  Compass,
  Target,
  Lightbulb,
} from "lucide-react";
import { FadeInOnScroll } from "@/components/landing/FadeInOnScroll";
import { AppStoreButtons } from "@/components/AppStoreButtons";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { IMAGE_PATHS, getImageUrl } from "@faroway/constants";
import { HAS_MOBILE_STORE_LINKS } from "@/lib/store-links";

// ─── Data ────────────────────────────────────────────────────────────────────

const painPoints = [
  {
    icon: Clock,
    color: "bg-red-100 text-red-800",
    title: "Hours of research",
    description:
      "Spending days scouring blogs, reviews, and forums just to build a basic itinerary.",
  },
  {
    icon: Compass,
    color: "bg-orange-100 text-orange-800",
    title: "Tab overload",
    description:
      "Juggling 20+ browser tabs comparing stays, restaurants, and attractions.",
  },
  {
    icon: Target,
    color: "bg-amber-100 text-amber-800",
    title: "Generic recommendations",
    description:
      "Getting the same tourist traps everyone else visits instead of hidden local gems.",
  },
  {
    icon: Zap,
    color: "bg-yellow-100 text-yellow-800",
    title: "Outdated info",
    description:
      'Arriving at a "must-visit" restaurant only to find it closed months ago.',
  },
];

const approachCards = [
  {
    title: "Personal, Not Generic",
    description:
      "AI learns your travel vibes — whether you crave street food or Michelin stars, sunrise hikes or sunset cocktails.",
    image: getImageUrl(IMAGE_PATHS.marketing.travelDiscovery),
    imageAlt: "Traveler overlooking a tropical valley at sunrise",
    icon: Heart,
  },
  {
    title: "Your days, brought together",
    description:
      "Stays, activities, and local tips gathered into a day-by-day plan you can review as it takes shape.",
    image: getImageUrl(IMAGE_PATHS.marketing.aerialTravel),
    imageAlt: "Aerial view of turquoise waters and lush green islands",
    icon: Zap,
  },
  {
    title: "Local, Not Tourist",
    description:
      "Hidden gems and local favorites that most visitors never find. Eat, explore, and experience like a local.",
    image: getImageUrl(IMAGE_PATHS.marketing.galleryVenice),
    imageAlt: "Venice canal at sunset with gondolas",
    icon: MapPin,
  },
  {
    title: "Saved Trips Offline",
    description:
      "On the mobile app, saved itineraries are cached locally on your phone so you can check your plan even with limited connectivity.",
    image: getImageUrl(IMAGE_PATHS.marketing.travelPlanning),
    imageAlt: "Traveler with backpack on a scenic mountain path",
    icon: WifiOff,
  },
];

const values = [
  {
    icon: Globe,
    gradient: "from-teal-700 to-emerald-700",
    title: "Accessibility",
    description:
      "Great travel experiences shouldn't be reserved for the privileged few. Faroway is free to start — so everyone can plan thoughtfully without expensive agency fees.",
  },
  {
    icon: Shield,
    gradient: "from-blue-700 to-indigo-700",
    title: "Privacy First",
    description:
      "Your travel data stays yours. We never sell personal information, and we protect your account and saved trips with encryption in transit and at rest.",
  },
  {
    icon: Sparkles,
    gradient: "from-primary-700 to-primary-800",
    title: "Craftsmanship",
    description:
      "Every itinerary is crafted with care. We obsess over the details — the neighborhood flow, realistic pacing, and helpful local tips — so you don't have to.",
  },
];

const timeline = [
  {
    label: "The Spark",
    description:
      "Founded with a simple idea: what if AI could plan trips better than humans? What if the best travel advice wasn't locked behind expensive agencies?",
    icon: Lightbulb,
  },
  {
    label: "First Launch",
    description:
      "The web experience launched first. Mobile release candidates are now in private QA with saved-trip access for limited-connectivity travel.",
    icon: Zap,
  },
  {
    label: "Growing & Improving",
    description:
      "Specialized AI planning for stays, activities, and dining, partner booking links with providers like Viator, GetYourGuide, Stay22, Booking.com, and Duffel, and a growing library of destination guides and travel tools.",
    icon: Users,
  },
  {
    label: "What's Next",
    description:
      "Expanding destination coverage, itinerary quality, and partner handoff reliability. The best is yet to come.",
    icon: Compass,
  },
];

// ─── About Page ──────────────────────────────────────────────────────────────

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white antialiased text-slate-900 overflow-x-hidden">
      <Header />
      <main id="about-main-content" tabIndex={-1}>
        {/* ─── 1. Hero — "Where Every Journey Begins" ───────────────────── */}
        <section className="relative min-h-screen flex items-center overflow-hidden">
          <Image
            src={getImageUrl(IMAGE_PATHS.marketing.oceanHero)}
            alt="Aerial view of stunning turquoise ocean waters and tropical islands"
            fill
            sizes="100vw"
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-black/60" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/50 to-transparent" />
          <div className="absolute inset-0 bg-primary/10" />

          <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16 lg:pt-36 lg:pb-24">
            <div className="max-w-3xl">
              <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold leading-[1.08] mb-6 tracking-tight text-white">
                We believe the world&apos;s best trips{" "}
                <span className="text-gradient-hero">
                  shouldn&apos;t take weeks to plan
                </span>
              </h1>
              <p className="text-lg lg:text-xl text-white/80 mb-8 max-w-2xl leading-relaxed">
                Faroway is an AI-powered travel planner that turns your dream
                destination into a complete, personalized itinerary — in
                minutes, not weeks. Because life&apos;s too short to spend it
                planning instead of exploring.
              </p>
            </div>
          </div>

          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
            <span className="text-white/80 text-xs font-medium tracking-widest uppercase">
              Our Story
            </span>
            <ChevronDown className="w-5 h-5 text-white/75 animate-bounce" />
          </div>
        </section>

        {/* ─── 2. Mission Statement ─────────────────────────────────────── */}
        <section className="py-20 lg:py-28 bg-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <FadeInOnScroll>
              <div className="text-center">
                <div className="inline-flex items-center gap-2 bg-primary-50 border border-primary-200 rounded-full px-4 py-1.5 mb-8 text-primary-800 text-sm font-medium">
                  <Target className="w-4 h-4" /> Our Mission
                </div>

                <blockquote className="font-editorial text-3xl lg:text-4xl xl:text-5xl font-bold text-slate-900 leading-tight mb-8">
                  &ldquo;To make world-class travel planning{" "}
                  <span className="text-[#C03A31]">
                    personal, thoughtful, and accessible
                  </span>{" "}
                  to everyone.&rdquo;
                </blockquote>

                <div className="max-w-2xl mx-auto space-y-4 text-lg text-slate-600 leading-relaxed">
                  <p>
                    We started Faroway because we were tired of the same problem
                    every traveler faces: spending more time planning the trip
                    than enjoying it. The best travel advice was locked behind
                    expensive agencies or buried in endless blog posts.
                  </p>
                  <p>
                    So we built an AI that combines the knowledge of thousands
                    of travelers with the personalization of a private concierge
                    — and made it free for everyone.
                  </p>
                </div>
              </div>
            </FadeInOnScroll>
          </div>
        </section>

        {/* ─── 3. The Problem We Solve ──────────────────────────────────── */}
        <section className="py-20 lg:py-28 bg-[#FAF8F3]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <FadeInOnScroll>
              <div className="text-center mb-16">
                <div className="inline-flex items-center gap-2 bg-red-50 border border-red-200 rounded-full px-4 py-1.5 mb-4 text-red-800 text-sm font-medium">
                  <Lightbulb className="w-4 h-4" /> Why We Exist
                </div>
                <h2 className="font-editorial text-3xl lg:text-5xl font-bold text-slate-900 mb-4">
                  Travel planning is{" "}
                  <span className="text-[#C03A31]">broken</span>
                </h2>
                <p className="text-xl text-slate-600 max-w-2xl mx-auto">
                  We love traveling. We just hated everything that came before
                  the actual trip.
                </p>
              </div>
            </FadeInOnScroll>

            <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
              <div className="space-y-4">
                {painPoints.map((point, i) => (
                  <FadeInOnScroll key={point.title} delay={i * 100}>
                    <div className="flex items-start gap-4 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md hover:border-primary/20 transition-all">
                      <div
                        className={`w-12 h-12 rounded-xl ${point.color} flex items-center justify-center flex-shrink-0`}
                      >
                        <point.icon className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900 mb-1">
                          {point.title}
                        </h3>
                        <p className="text-slate-600 text-sm leading-relaxed">
                          {point.description}
                        </p>
                      </div>
                    </div>
                  </FadeInOnScroll>
                ))}
              </div>

              <FadeInOnScroll delay={200}>
                <div className="relative rounded-2xl overflow-hidden shadow-2xl shadow-slate-900/10">
                  <Image
                    src={getImageUrl(IMAGE_PATHS.marketing.galleryLakeBled)}
                    alt="Scenic lake surrounded by mountains at sunrise"
                    width={600}
                    height={500}
                    className="object-cover w-full h-[400px] lg:h-[500px]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                  <div className="absolute bottom-5 left-5">
                    <p className="text-white font-bold text-lg drop-shadow-lg">
                      This is why you travel.
                    </p>
                    <p className="text-white/70 text-sm">
                      Let AI handle the planning.
                    </p>
                  </div>
                </div>
              </FadeInOnScroll>
            </div>
          </div>
        </section>

        {/* ─── 4. Our Approach — Bento Grid ─────────────────────────────── */}
        <section className="py-20 lg:py-28 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <FadeInOnScroll>
              <div className="text-center mb-16">
                <div className="inline-flex items-center gap-2 bg-teal-50 border border-teal-200 rounded-full px-4 py-1.5 mb-4 text-accent-700 text-sm font-medium">
                  <Sparkles className="w-4 h-4" /> Our Approach
                </div>
                <h2 className="font-editorial text-3xl lg:text-5xl font-bold text-slate-900 mb-4">
                  AI that understands{" "}
                  <span className="text-[#C03A31]">how you travel</span>
                </h2>
                <p className="text-xl text-slate-600 max-w-2xl mx-auto">
                  Not another generic recommendation engine. Faroway learns your
                  style.
                </p>
              </div>
            </FadeInOnScroll>

            <div className="grid md:grid-cols-2 gap-4 lg:gap-5">
              {approachCards.map((card, i) => (
                <FadeInOnScroll
                  key={card.title}
                  delay={i * 100}
                  className="h-full"
                >
                  <div className="relative flex flex-col overflow-hidden rounded-2xl border border-[#DCE5E3] hover:border-[#143D46]/25 transition-all h-full group min-h-[320px]">
                    <Image
                      src={card.image}
                      alt={card.imageAlt}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-1000"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-surface-950/95 via-surface-950/70 to-surface-950/30" />
                    <div className="relative z-10 p-8 flex flex-1 flex-col justify-end">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/30 to-amber-500/30 border border-white/15 flex items-center justify-center mb-4 backdrop-blur-sm">
                        <card.icon className="w-6 h-6 text-primary-300" />
                      </div>
                      <h3 className="text-xl font-bold text-white mb-2">
                        {card.title}
                      </h3>
                      <p className="text-white/80 leading-relaxed text-sm">
                        {card.description}
                      </p>
                    </div>
                  </div>
                </FadeInOnScroll>
              ))}
            </div>
          </div>
        </section>

        {/* ─── 5. What You Get — Capabilities ──────────────────────────── */}
        <section className="relative py-24 lg:py-32 overflow-hidden">
          <Image
            src={getImageUrl(IMAGE_PATHS.marketing.campingAdventure)}
            alt="Campfire on a cliff overlooking a breathtaking mountain valley at golden hour"
            fill
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-surface-950/80 via-surface-950/60 to-surface-950/80" />
          <div className="absolute inset-0 bg-primary/10" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <FadeInOnScroll>
              <div className="text-center mb-12">
                <h2 className="font-editorial text-3xl lg:text-4xl font-bold text-white mb-2">
                  Built for real travelers
                </h2>
                <p className="text-white/80 text-lg">
                  Here&apos;s what Faroway delivers
                </p>
              </div>
            </FadeInOnScroll>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
              {[
                {
                  value: "Minutes",
                  label: "Live Itinerary Generation",
                  icon: Zap,
                },
                {
                  value: "Day-by-Day",
                  label: "Stays, Activities & Dining",
                  icon: Sparkles,
                },
                {
                  value: "Free to Start",
                  label: "Free Account to Save Trips",
                  icon: Globe,
                },
                {
                  value: "Mobile Offline",
                  label: "Saved Trips Without Wi-Fi",
                  icon: WifiOff,
                },
              ].map((stat, i) => (
                <FadeInOnScroll key={stat.label} delay={i * 100}>
                  <div className="bg-white/10 backdrop-blur-xl border border-white/15 rounded-2xl p-6 lg:p-8 text-center">
                    <stat.icon className="w-6 h-6 text-primary-300 mx-auto mb-3" />
                    <div className="text-2xl lg:text-3xl font-bold text-white mb-1">
                      {stat.value}
                    </div>
                    <p className="text-white/80 text-sm font-medium">
                      {stat.label}
                    </p>
                  </div>
                </FadeInOnScroll>
              ))}
            </div>
          </div>
        </section>

        {/* ─── 6. Our Values ────────────────────────────────────────────── */}
        <section className="py-20 lg:py-28 bg-[#FAF8F3]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <FadeInOnScroll>
              <div className="text-center mb-16">
                <div className="inline-flex items-center gap-2 bg-primary-50 border border-primary-200 rounded-full px-4 py-1.5 mb-4 text-primary-800 text-sm font-medium">
                  <Heart className="w-4 h-4" /> Our Values
                </div>
                <h2 className="font-editorial text-3xl lg:text-5xl font-bold text-slate-900 mb-4">
                  What drives us{" "}
                  <span className="text-[#C03A31]">every day</span>
                </h2>
                <p className="text-xl text-slate-600 max-w-2xl mx-auto">
                  The principles behind every feature we build and every
                  decision we make.
                </p>
              </div>
            </FadeInOnScroll>

            <div className="grid md:grid-cols-3 gap-5">
              {values.map((value, i) => (
                <FadeInOnScroll key={value.title} delay={i * 150}>
                  <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm hover:shadow-lg hover:border-primary/20 transition-all h-full">
                    <div
                      className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${value.gradient} flex items-center justify-center mb-5 shadow-lg`}
                    >
                      <value.icon className="w-7 h-7 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-3">
                      {value.title}
                    </h3>
                    <p className="text-slate-600 leading-relaxed">
                      {value.description}
                    </p>
                  </div>
                </FadeInOnScroll>
              ))}
            </div>
          </div>
        </section>

        {/* ─── 7. The Journey — Timeline ────────────────────────────────── */}
        <section className="py-20 lg:py-28 bg-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <FadeInOnScroll>
              <div className="text-center mb-16">
                <div className="inline-flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-full px-4 py-1.5 mb-4 text-amber-800 text-sm font-medium">
                  <Clock className="w-4 h-4" /> Our Journey
                </div>
                <h2 className="font-editorial text-3xl lg:text-5xl font-bold text-slate-900 mb-4">
                  From idea to{" "}
                  <span className="text-[#C03A31]">your pocket</span>
                </h2>
                <p className="text-xl text-slate-600 max-w-2xl mx-auto">
                  The milestones that brought Faroway to life.
                </p>
              </div>
            </FadeInOnScroll>

            <div className="relative">
              {/* Timeline line */}
              <div className="absolute left-6 lg:left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-primary/0 via-primary/30 to-primary/0 lg:-translate-x-px" />

              <div className="space-y-12">
                {timeline.map((item, i) => (
                  <FadeInOnScroll key={item.label} delay={i * 150}>
                    <div
                      className={`relative flex items-start gap-6 lg:gap-12 ${
                        i % 2 === 0 ? "lg:flex-row" : "lg:flex-row-reverse"
                      }`}
                    >
                      {/* Dot */}
                      <div className="absolute left-6 lg:left-1/2 w-3 h-3 bg-primary-700 rounded-full -translate-x-1.5 mt-2 shadow-lg shadow-primary/25 z-10" />

                      {/* Content */}
                      <div
                        className={`ml-14 lg:ml-0 lg:w-[calc(50%-2rem)] ${
                          i % 2 === 0
                            ? "lg:text-right lg:pr-8"
                            : "lg:text-left lg:pl-8"
                        }`}
                      >
                        <div
                          className={`inline-flex items-center gap-2 bg-primary-50 border border-primary-200 rounded-full px-3 py-1 mb-3 ${
                            i % 2 === 0 ? "" : ""
                          }`}
                        >
                          <item.icon className="w-3.5 h-3.5 text-primary-800" />
                          <span className="text-primary-800 text-xs font-semibold">
                            {item.label}
                          </span>
                        </div>
                        <p className="text-slate-600 leading-relaxed">
                          {item.description}
                        </p>
                      </div>

                      {/* Spacer for the other side */}
                      <div className="hidden lg:block lg:w-[calc(50%-2rem)]" />
                    </div>
                  </FadeInOnScroll>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ─── 8. CTA — Download / Start Planning ──────────────────────── */}
        <section className="relative py-24 lg:py-32 overflow-hidden">
          <Image
            src={getImageUrl(IMAGE_PATHS.marketing.ctaBackground)}
            alt="Silhouette of a traveler looking at a stunning colorful sunset over the ocean"
            fill
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-surface-950/95 via-surface-950/85 to-surface-950/70" />
          <div className="absolute inset-0 bg-gradient-to-t from-surface-950/60 to-transparent" />
          <div className="absolute inset-0 bg-primary/10" />

          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
            <FadeInOnScroll>
              <h2 className="font-editorial text-3xl lg:text-5xl font-bold mb-6 text-white">
                Ready to plan your{" "}
                <span className="text-gradient-hero">dream trip</span>?
              </h2>
              <p className="text-xl text-white/80 mb-8 leading-relaxed max-w-2xl mx-auto">
                Discover places to stay, things to do, and local favorites in a
                plan shaped around you. Review your days as they come together,
                then save your journey to return to it.
              </p>

              <div className="flex flex-wrap justify-center gap-3 mb-8">
                <Link
                  href="/create"
                  className="group inline-flex items-center gap-2 bg-primary-700 hover:bg-primary-800 text-white px-8 py-4 rounded-full font-semibold text-lg shadow-lg shadow-primary-900/25 transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-primary-900/30"
                >
                  <Sparkles className="w-5 h-5 transition-transform group-hover:rotate-12" />
                  Plan My Trip &mdash; Free
                </Link>
              </div>

              <div id="download-app">
                {HAS_MOBILE_STORE_LINKS ? (
                  <AppStoreButtons className="justify-center mb-8" />
                ) : (
                  <p className="text-sm text-white/75 mb-8">
                    Mobile apps in private preview — plan and save trips on the
                    web today.
                  </p>
                )}
              </div>

              <div className="flex flex-wrap justify-center gap-x-6 gap-y-3">
                {[
                  "Free to start",
                  "Free account to save trips",
                  "Saved trips offline on mobile",
                ].map((feature) => (
                  <div
                    key={feature}
                    className="flex items-center gap-2 text-white/80 text-sm"
                  >
                    <Check className="w-4 h-4 text-accent flex-shrink-0" />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
            </FadeInOnScroll>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
