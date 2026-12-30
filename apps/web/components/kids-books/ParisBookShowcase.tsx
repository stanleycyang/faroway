"use client";

import React, { useEffect, useRef, useState, FormEvent } from "react";
import Image from "next/image";
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Loader2,
  Mail,
  Printer,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useHydrated } from "@/hooks/useHydrated";

interface BookSpread {
  id: string;
  pageLabel: string;
  title: string;
  caption: string;
  image: string;
  alt: string;
}

const PARIS_SPREADS: readonly BookSpread[] = [
  {
    id: "cover",
    pageLabel: "Page 01 / 16",
    title: "Illustrated Cover",
    caption:
      "Hand-painted watercolor Paris cover introducing Gaspard the Gargoyle and The Case of the Missing Golden Croissant.",
    image: "/images/kids-books/paris/cover.jpg",
    alt: "Faroway Junior Explorer Paris Field Book illustrated watercolor cover starring Gaspard the Gargoyle",
  },
  {
    id: "flight-bingo",
    pageLabel: "Page 03 / 16",
    title: "Icon Flight Bingo",
    caption:
      "Gaspard's mystery brief plus picture-icon 4x4 plane survival bingo (works for 5-year-old pre-readers), window sketchpad, and tic-tac-toe.",
    image: "/images/kids-books/paris/flight-bingo.jpg",
    alt: "Gaspard's Mystery Brief and Picture-Icon Sky-High Flight Bingo activity page",
  },
  {
    id: "coloring-page",
    pageLabel: "Page 04 / 16",
    title: "Coloring Scene",
    caption:
      "Full-page pure black-and-white Paris street scene with Gaspard on a Seine bridge, the Eiffel Tower, café cat, and a spot-and-count side quest.",
    image: "/images/kids-books/paris/coloring-page.jpg",
    alt: "Full-page black-and-white Paris street line-art coloring page starring Gaspard",
  },
  {
    id: "gargoyle-hunt",
    pageLabel: "Page 06 / 16",
    title: "Gargoyle Hunt",
    caption:
      "75-point Île de la Cité & Notre-Dame scavenger hunt, design Gaspard's best friend, hidden mini-Gaspard, and Secret Clue #1.",
    image: "/images/kids-books/paris/gargoyle-hunt.jpg",
    alt: "The Great Gargoyle and Bridge Hunt scavenger hunt page with Notre-Dame watercolor and Secret Clue #1",
  },
  {
    id: "bakery-bingo",
    pageLabel: "Page 08 / 16",
    title: "Picture Bakery Bingo",
    caption:
      "No-reading-needed picture-icon Bakery Bingo for corner boulangeries plus Secret Clue #3 toward cracking the mystery.",
    image: "/images/kids-books/paris/bakery-bingo.jpg",
    alt: "The Great Parisian Picture Bakery Bingo page with watercolor corner boulangerie",
  },
  {
    id: "metro-maze",
    pageLabel: "Page 11 / 16",
    title: "Paris Métro Maze",
    caption:
      "Solvable underground Paris Métro tunnel maze from the Eiffel Tower to the Secret Bakery, plus street spotter and Secret Clue #6.",
    image: "/images/kids-books/paris/metro-maze.jpg",
    alt: "The Great Paris Métro Maze puzzle page with underground tunnel paths and street spotter",
  },
  {
    id: "certificate",
    pageLabel: "Page 16 / 16",
    title: "Detective Certificate",
    caption:
      "Frame-worthy Master Paris Junior Detective certificate stamped with Gaspard's official seal and grown-up co-explorer signature line.",
    image: "/images/kids-books/paris/certificate.jpg",
    alt: "Official Master Paris Detective Certificate award page with Gaspard seal",
  },
];

const ALLOWED_CHECKOUT_HOSTS = [
  "lemonsqueezy.com",
  "gumroad.com",
  "paddle.com",
  "buy.stripe.com",
];

function parseCheckoutUrl(raw: string | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol !== "https:" ||
      parsed.username ||
      parsed.password ||
      parsed.port
    ) {
      return null;
    }
    const host = parsed.hostname.toLowerCase();
    const ok = ALLOWED_CHECKOUT_HOSTS.some(
      (allowed) => host === allowed || host.endsWith(`.${allowed}`),
    );
    return ok ? parsed.toString() : null;
  } catch {
    return null;
  }
}

export function ParisBookShowcase() {
  const hydrated = useHydrated();
  const [activeIndex, setActiveIndex] = useState(0);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const submittingRef = useRef(false);
  const activeRef = useRef(true);
  const abortControllerRef = useRef<AbortController | null>(null);
  const timeoutRef = useRef<number | null>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    activeRef.current = true;
    return () => {
      activeRef.current = false;
      abortControllerRef.current?.abort();
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const checkoutUrl = parseCheckoutUrl(
    process.env.NEXT_PUBLIC_KIDS_BOOK_PARIS_CHECKOUT_URL,
  );
  const spread = PARIS_SPREADS[activeIndex] ?? PARIS_SPREADS[0];

  const handlePrev = () => {
    setActiveIndex((prev) =>
      prev === 0 ? PARIS_SPREADS.length - 1 : prev - 1,
    );
  };

  const handleNext = () => {
    setActiveIndex((prev) =>
      prev === PARIS_SPREADS.length - 1 ? 0 : prev + 1,
    );
  };

  const handleWaitlistSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes("@")) {
      setStatus("error");
      setErrorMsg("Please enter a valid email address.");
      return;
    }

    submittingRef.current = true;
    setStatus("loading");
    setErrorMsg(null);

    const controller = new AbortController();
    abortControllerRef.current = controller;
    const timeoutId = window.setTimeout(() => controller.abort(), 10000);
    timeoutRef.current = timeoutId;

    try {
      const res = await fetch("/api/blog/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed, source: "landing" }),
        signal: controller.signal,
      });
      const data = (await res.json().catch(() => null)) as {
        success?: boolean;
      } | null;
      if (!activeRef.current) return;
      if (res.ok && data?.success === true) {
        setStatus("success");
        setEmail("");
        window.requestAnimationFrame(() => statusRef.current?.focus());
      } else if (res.status === 429) {
        setStatus("error");
        setErrorMsg(
          "Too many requests right now—please wait a minute and try again.",
        );
      } else if (res.status === 400) {
        setStatus("error");
        setErrorMsg("Please enter a valid email address and try again.");
      } else {
        setStatus("error");
        setErrorMsg("Could not save your spot right now. Please try again.");
      }
    } catch {
      if (!activeRef.current) return;
      setStatus("error");
      setErrorMsg(
        "Network timeout—please check your connection and try again.",
      );
    } finally {
      window.clearTimeout(timeoutId);
      if (timeoutRef.current === timeoutId) timeoutRef.current = null;
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
      submittingRef.current = false;
    }
  };

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
      {/* Left 6 cols: Interactive Real-Page Book Previewer */}
      <div className="min-w-0 lg:col-span-6">
        <div className="rounded-3xl border border-[#C9D6D4] bg-white p-4 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#C03A31]">
              {spread.pageLabel}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous preview page"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-[#C9D6D4] bg-[#FAF8F3] text-[#143D46] hover:bg-[#EFF5F3] transition-colors"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next preview page"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-[#C9D6D4] bg-[#FAF8F3] text-[#143D46] hover:bg-[#EFF5F3] transition-colors"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[460px] aspect-[850/1100] overflow-hidden rounded-2xl border border-[#DCE5E3] bg-[#FAF8F3] shadow-md">
            <Image
              src={spread.image}
              alt={spread.alt}
              fill
              sizes="(max-width: 1024px) 100vw, 460px"
              priority={activeIndex === 0}
              className="object-cover"
            />
          </div>

          <div className="mt-4 text-center">
            <p className="font-editorial text-base font-bold text-[#0B2228]">
              {spread.title}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#53676C]">
              {spread.caption}
            </p>
          </div>

          {/* Page Selector Pills */}
          <div
            role="group"
            aria-label="Preview pages of the Paris Field Book"
            className="mt-4 flex flex-wrap justify-center gap-1.5"
          >
            {PARIS_SPREADS.map((item, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setActiveIndex(idx)}
                  className={`inline-flex min-h-11 items-center rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    selected
                      ? "bg-[#143D46] text-white"
                      : "border border-[#C9D6D4] bg-[#FAF8F3] text-[#374B50] hover:bg-[#EFF5F3]"
                  }`}
                >
                  {item.title}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right 6 cols: Product Thesis, Instant Free Sample & Launch CTA */}
      <div className="min-w-0 lg:col-span-6 space-y-6">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[#C9D6D4] bg-white px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#143D46]">
            <BookOpen
              className="h-3.5 w-3.5 shrink-0 text-[#C03A31]"
              aria-hidden="true"
            />
            <span>Edition 01 · Ages 5–11 · 16 Printable Pages</span>
          </div>

          <h1 className="font-editorial mt-4 text-4xl sm:text-5xl font-bold leading-[1.06] tracking-[-0.025em] text-[#0B2228]">
            Junior Explorer:{" "}
            <span className="italic text-[#C03A31]">Paris Field Book</span>
          </h1>

          <p className="mt-4 text-base sm:text-lg leading-relaxed text-[#53676C]">
            Buy 2+ hours of screen-free plane quiet and zero museum-line
            meltdowns. Guided by <strong>Gaspard the Friendly Gargoyle</strong>,
            kids crack <em>The Case of the Missing Golden Croissant</em> across
            16 custom-illustrated pages of picture-icon Bingo, a full-page
            coloring scene, a solvable Paris Métro maze, 12 “Would You Rather”
            wait-buster cards, and a Master Detective Certificate.
          </p>
        </div>

        {/* Instant Free 3-Page Sample Card */}
        <div className="rounded-2xl border border-[#143D46]/25 bg-[#EFF5F3] p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#0F766E]">
                Try Before You Print · Zero Email Needed
              </p>
              <h2 className="font-editorial mt-1 text-xl font-bold text-[#0B2228]">
                Download the Free 3-Page Sample PDF
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-[#374B50]">
                Includes the full watercolor Cover, Gaspard’s Mystery Brief +
                Picture Flight Bingo, and Picture Parisian Bakery Bingo—prints
                crisply in color or black-and-white on US Letter or A4.
              </p>
            </div>
            <a
              href="/downloads/faroway-paris-junior-explorer-sample.pdf"
              download="faroway-paris-junior-explorer-sample.pdf"
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full border border-[#143D46] bg-white px-5 py-2.5 text-sm font-semibold text-[#143D46] hover:bg-[#143D46] hover:text-white transition-colors whitespace-nowrap"
            >
              <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Free 3-Page PDF</span>
            </a>
          </div>
        </div>

        {/* Full 16-Page Edition Card (Live Checkout OR Honest Pre-LLC Early Access) */}
        <div className="rounded-3xl border-2 border-[#0B2228] bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-[#DCE5E3]">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#C03A31]">
                Complete Printable Edition
              </span>
              <h2 className="font-editorial text-2xl font-bold text-[#0B2228]">
                All 16 Illustrated Pages (PDF)
              </h2>
            </div>
            <div className="text-right tabular-nums">
              {checkoutUrl ? (
                <span className="font-editorial text-3xl font-bold text-[#0B2228]">
                  $12
                </span>
              ) : (
                <div className="flex items-baseline gap-2">
                  <span className="text-sm text-[#53676C] line-through">
                    $12
                  </span>
                  <span className="font-editorial text-3xl font-bold text-[#0B2228]">
                    $9
                  </span>
                </div>
              )}
              <p className="text-[11px] font-medium text-[#53676C]">
                {checkoutUrl
                  ? "One-time · Family print license"
                  : "Founder launch price · One-time"}
              </p>
            </div>
          </div>

          <ul className="mt-4 grid gap-2 sm:grid-cols-2 text-xs sm:text-sm text-[#1E2F34]">
            {[
              "6-clue Missing Golden Croissant mystery arc",
              "Picture-icon Flight & Bakery Bingo (ages 5+)",
              "Full-page Paris line-art coloring spread",
              "Solvable Paris Métro maze + Word Search",
              "12 museum-line “Would You Rather” cards",
              "Solo French bakery card + 10 cut-out cards",
              "Cut-out backpack tag, postcard & 5-day log",
              "Prints crisp in color or B&W · Family license",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <Check
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="mt-6">
            {checkoutUrl ? (
              <a
                href={checkoutUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#C03A31] px-6 py-3 text-sm font-semibold text-white shadow-md hover:bg-[#A62E26] transition-colors"
              >
                <span>Get the Full 16-Page Paris PDF — $12</span>
                <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>
            ) : status === "success" ? (
              <div
                ref={statusRef}
                tabIndex={-1}
                role="status"
                className="flex items-start gap-2.5 rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-sm font-medium text-emerald-950"
              >
                <Sparkles
                  className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
                  aria-hidden="true"
                />
                <span>
                  You’re on the early-access list! We’ll email you as soon as
                  the full 16-page Paris Field Book opens at the $9 founder
                  price.
                </span>
              </div>
            ) : (
              <div>
                <p className="text-xs font-semibold text-[#143D46] mb-2">
                  Checkout opens shortly — reserve the $9 founder price (no
                  payment collected today):
                </p>
                <form
                  onSubmit={(e) => void handleWaitlistSubmit(e)}
                  className="flex flex-col sm:flex-row gap-2.5"
                >
                  <div className="flex-1 min-w-0">
                    <label htmlFor="paris-book-waitlist" className="sr-only">
                      Email address for Paris Field Book early access
                    </label>
                    <input
                      id="paris-book-waitlist"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck={false}
                      maxLength={254}
                      required
                      disabled={!hydrated || status === "loading"}
                      aria-invalid={status === "error" || undefined}
                      aria-describedby={
                        status === "error" ? "paris-book-error" : undefined
                      }
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (status === "error") {
                          setStatus("idle");
                          setErrorMsg(null);
                        }
                      }}
                      placeholder="parent@example.com"
                      className={`w-full min-h-11 rounded-xl border bg-[#FAF8F3] px-3.5 py-2.5 text-base sm:text-sm text-[#0B2228] placeholder:text-[#53676C] disabled:opacity-60 ${
                        status === "error"
                          ? "border-rose-600 focus:border-rose-700"
                          : "border-[#647D80] focus:border-[#0B2228]"
                      }`}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={!hydrated || status === "loading"}
                    className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#0B2228] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#143D46] transition-colors disabled:opacity-60 whitespace-nowrap"
                  >
                    {status === "loading" ? (
                      <Loader2
                        className="h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                    ) : (
                      <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                    )}
                    <span>
                      {status === "loading" ? "Saving…" : "Notify Me at Launch"}
                    </span>
                    <ArrowRight
                      className="h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                  </button>
                </form>
                {status === "error" && errorMsg && (
                  <p
                    id="paris-book-error"
                    role="alert"
                    className="mt-2 text-xs font-medium text-rose-700"
                  >
                    {errorMsg}
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 pt-4 border-t border-[#DCE5E3] text-xs text-[#53676C]">
            <span className="inline-flex items-center gap-1.5">
              <Printer
                className="h-3.5 w-3.5 text-[#143D46]"
                aria-hidden="true"
              />
              <span>US Letter &amp; A4 home-printer ready</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck
                className="h-3.5 w-3.5 text-[#0F766E]"
                aria-hidden="true"
              />
              <span>100% screen-free · Family entertainment only</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
