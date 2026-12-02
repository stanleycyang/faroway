"use client";

import { useState, type ReactNode } from "react";
import {
  Check,
  ChevronDown,
  Compass,
  Hotel,
  MapPin,
  Sparkles,
  Utensils,
  Plane,
  ArrowDown,
  BookOpen,
  Eye,
} from "lucide-react";
import type { TripDay } from "@faroway/types";
import type {
  SearchProgress,
  StreamingSpecBlock,
} from "@/hooks/useTripGeneration";
import {
  draftChapters,
  extractAgentDiscoveries,
  mergeDiscoveries,
  streamStepState,
  type AgentDiscovery,
  type AgentDiscoveryAgent,
  type DraftChapter,
} from "@/lib/trips/streaming-dossier";
import { formatTripDate, parseTripDate } from "@/lib/trips/date-duration";
import { Logo } from "@/components/Logo";
import { TripCoverImage } from "./TripCoverImage";

export type GenerationPhase =
  | "connecting"
  | "orchestrator"
  | "searching"
  | "composing"
  | "complete"
  | "error";
const steps = [
  { key: "orchestrator", label: "Reading your preferences", icon: Compass },
  { key: "hotels", label: "Scouting stays & neighborhoods", icon: Hotel },
  {
    key: "activities",
    label: "Finding activities & attractions",
    icon: MapPin,
  },
  { key: "dining", label: "Discovering restaurants", icon: Utensils },
  { key: "transport", label: "Checking flight options", icon: Plane },
  { key: "enrichment", label: "Adding local gems", icon: Sparkles },
  { key: "aggregator", label: "Polishing your itinerary", icon: BookOpen },
] as const;
const phases: Record<GenerationPhase, string> = {
  connecting: "Opening your dossier",
  orchestrator: "Getting to know your trip",
  searching: "Discovering your destination",
  composing: "Bringing your days together",
  complete: "Your journey is ready",
  error: "Planning interrupted",
};

export interface ItineraryGenerationLoaderProps {
  destination: string;
  heroImageUrl?: string;
  hotelPreview?: {
    name: string;
    image?: string;
    description?: string;
    amenities?: string[];
  };
  children?: ReactNode;
  nights: number;
  travelers: number;
  startDate?: string;
  endDate?: string;
  phase: GenerationPhase;
  failureConfirmed?: boolean;
  progress: number;
  message: string;
  summary?: string;
  onOpenTrip?: () => void;
  searchProgress: SearchProgress | null;
  activitiesCount: number;
  diningCount: number;
  transportCount: number;
  days?: TripDay[] | null;
  specBlocks?: StreamingSpecBlock[];
  discoveries?: AgentDiscovery[];
  onPeekDayOne?: () => void;
}

const agentMeta: Record<
  AgentDiscoveryAgent,
  { label: string; icon: typeof Compass; tone: string }
> = {
  orchestrator: {
    label: "Brief",
    icon: Compass,
    tone: "bg-slate-100 text-slate-700",
  },
  hotels: {
    label: "Stays",
    icon: Hotel,
    tone: "bg-teal-50 text-teal-800",
  },
  activities: {
    label: "Activities",
    icon: MapPin,
    tone: "bg-primary-50 text-primary-800",
  },
  dining: {
    label: "Dining",
    icon: Utensils,
    tone: "bg-amber-50 text-amber-800",
  },
  transport: {
    label: "Flights",
    icon: Plane,
    tone: "bg-sky-50 text-sky-800",
  },
  enrichment: {
    label: "Local",
    icon: Sparkles,
    tone: "bg-emerald-50 text-emerald-800",
  },
  aggregator: {
    label: "Itinerary",
    icon: BookOpen,
    tone: "bg-teal-50 text-teal-800",
  },
};

export function ItineraryGenerationLoader({
  destination,
  heroImageUrl,
  hotelPreview,
  children,
  nights,
  travelers,
  startDate,
  endDate,
  phase,
  failureConfirmed = false,
  progress,
  message,
  summary,
  onOpenTrip,
  searchProgress,
  activitiesCount,
  diningCount,
  transportCount,
  days,
  specBlocks,
  discoveries,
  onPeekDayOne,
}: ItineraryGenerationLoaderProps) {
  const [dayOnePreviewOpen, setDayOnePreviewOpen] = useState(false);
  const percentage = Number.isFinite(progress)
    ? Math.round(Math.max(0, Math.min(100, progress)))
    : 0;
  const stillWorking =
    phase !== "complete" &&
    phase !== "error" &&
    /still generating in background|reconnect for updates/i.test(message);
  const chapters = draftChapters(days, specBlocks);
  const candidateDayOneChapter =
    Array.isArray(days) && days.length > 0 && phase !== "complete"
      ? (chapters.find((chapter) => chapter.number === 1) ??
        chapters[0] ??
        null)
      : null;
  const hasDayOneReady = Boolean(
    candidateDayOneChapter && candidateDayOneChapter.stops.length > 0,
  );
  const dayOneChapter = hasDayOneReady ? candidateDayOneChapter : null;
  const feedDiscoveries =
    discoveries && discoveries.length > 0
      ? mergeDiscoveries([], discoveries)
      : extractAgentDiscoveries({
          searchProgress,
          activitiesCount,
          diningCount,
          transportCount,
          days,
        });
  const recentDiscoveries = [...feedDiscoveries].reverse();
  const discoveryCount =
    Math.max(0, activitiesCount) + Math.max(0, diningCount);
  const activeSteps = steps.filter(
    (step) => streamStepState(step.key, phase, searchProgress) === "active",
  );
  const interruptedSteps = steps.filter(
    (step) =>
      streamStepState(step.key, phase, searchProgress) === "interrupted",
  );
  const expectedDays = Math.max(1, nights + 1);
  const validDates =
    startDate &&
    endDate &&
    !Number.isNaN(parseTripDate(startDate).getTime()) &&
    !Number.isNaN(parseTripDate(endDate).getTime());
  const goToChapters = () => {
    const section = document.getElementById("live-journey-chapters");
    section?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
    section?.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true });
  };
  return (
    <div className="concierge-dossier fixed inset-0 z-[100] overflow-y-auto bg-[#FAF8F3] text-slate-900">
      <div className="mx-auto min-h-dvh lg:grid lg:grid-cols-[minmax(340px,0.82fr)_minmax(0,1.18fr)]">
        <aside className="relative min-h-[380px] overflow-hidden bg-slate-900 text-white sm:min-h-[440px] lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto">
          <TripCoverImage
            src={heroImageUrl}
            className="object-cover"
            journeyFallback
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/20 to-slate-950/95" />
          <div className="relative flex min-h-[380px] flex-col justify-between p-6 sm:min-h-[440px] sm:p-10 lg:h-full lg:p-12 xl:p-16">
            <div className="flex items-center justify-between gap-3">
              <a
                href="/dashboard"
                aria-label="Faroway"
                className="inline-flex items-center hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                <Logo size="sm" variant="light" asLink={false} />
              </a>
              <a
                href="/dashboard"
                className="inline-flex min-h-11 items-center rounded-full border border-white/30 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                My trips
              </a>
            </div>
            <div className="mt-16 lg:mt-auto">
              <p className="mb-4 text-sm text-white/80">
                {phase === "complete"
                  ? "Your next chapter starts here."
                  : "A journey, coming to life."}
              </p>
              <h1 className="font-editorial break-words text-balance text-5xl leading-[1.05] tracking-[-0.045em] sm:text-6xl xl:text-7xl">
                {destination || "Your next chapter"}
              </h1>
              <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-white/85">
                <span>
                  {validDates
                    ? `${formatTripDate(startDate)} – ${formatTripDate(endDate)}`
                    : `${nights} ${nights === 1 ? "night" : "nights"}`}
                </span>
                <span>
                  {travelers} {travelers === 1 ? "traveler" : "travelers"}
                </span>
              </div>
              <p className="mt-6 max-w-sm text-sm leading-7 text-white/75">
                Places to linger. Moments to remember. A little room for the
                unexpected.
              </p>
              <button
                onClick={goToChapters}
                className="mt-8 inline-flex min-h-11 items-center gap-3 rounded-full border border-white/30 px-5 py-2.5 text-sm font-medium hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                <ArrowDown className="h-4 w-4" />
                {phase === "complete"
                  ? "Explore your journey"
                  : "Explore your emerging journey"}
              </button>
            </div>
            <p className="mt-10 hidden text-xs text-white/80 lg:block">
              A personal itinerary, thoughtfully brought together.
            </p>
          </div>
        </aside>
        <main className="min-w-0 px-5 pb-[max(7rem,env(safe-area-inset-bottom))] pt-8 sm:px-10 sm:pt-10 lg:px-12 xl:px-16">
          <div className="mx-auto max-w-2xl">
            <div className="flex items-center justify-between gap-4">
              <p className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${phase === "error" ? "bg-amber-600" : "bg-teal-700 motion-safe:animate-pulse"}`}
                />
                {phase === "error"
                  ? "Your draft is preserved"
                  : phase === "complete"
                    ? "Your journey is ready"
                    : "Your concierge is at work"}
              </p>
              <span className="text-xs font-medium tabular-nums text-slate-600">
                {stillWorking ? "Still working" : `${percentage}%`}
              </span>
            </div>
            <div
              role="progressbar"
              aria-label="Itinerary generation progress"
              aria-valuemin={stillWorking ? undefined : 0}
              aria-valuemax={stillWorking ? undefined : 100}
              aria-valuenow={stillWorking ? undefined : percentage}
              aria-valuetext={
                stillWorking
                  ? "Still working. This page will keep checking."
                  : phase === "error"
                    ? `Last received progress: ${percentage}%`
                    : `${percentage} percent`
              }
              className="mt-4 h-0.5 overflow-hidden rounded-full bg-slate-200"
            >
              <div
                className={`h-full bg-primary-700 motion-safe:transition-[width] duration-700 ${stillWorking ? "w-2/5 motion-safe:animate-pulse" : ""}`}
                style={stillWorking ? undefined : { width: `${percentage}%` }}
              />
            </div>
            <h2 className="mt-8 font-editorial text-balance text-3xl leading-tight tracking-tight sm:text-4xl">
              {phase === "error" && !failureConfirmed
                ? "Live updates paused"
                : phases[phase]}
            </h2>
            <p
              role="status"
              aria-live="polite"
              aria-atomic="true"
              className="mt-3 min-h-12 text-sm leading-6 text-slate-600"
            >
              {(phase === "complete" ? summary : undefined) ||
                message ||
                "We’re reading your brief and shaping a journey around you."}
            </p>
            {hasDayOneReady && dayOneChapter && (
              <section
                aria-label="Day 1 preview ready"
                data-testid="day-one-preview-panel"
                className="dossier-arrival mt-5 rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50/90 via-white to-white p-5 shadow-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="inline-flex items-center gap-2 text-xs font-semibold text-teal-800">
                      <span className="h-1.5 w-1.5 rounded-full bg-teal-600 motion-safe:animate-pulse" />
                      Day 1 unlocked while the rest finishes
                    </p>
                    <h3 className="mt-1.5 font-editorial text-xl leading-snug text-slate-900">
                      Day 1 is ready — preview now
                    </h3>
                    <p className="mt-1 text-xs leading-5 text-slate-600">
                      {dayOneChapter.title ? `${dayOneChapter.title} · ` : ""}
                      {dayOneChapter.stops.length > 0
                        ? `${dayOneChapter.stops.length} ${dayOneChapter.stops.length === 1 ? "stop" : "stops"} ready to read`
                        : "First chapter drafted"}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      data-testid="peek-day-one-button"
                      aria-expanded={dayOnePreviewOpen}
                      onClick={() => {
                        setDayOnePreviewOpen((open) => !open);
                      }}
                      className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      {dayOnePreviewOpen ? "Hide Day 1" : "Preview Day 1"}
                    </button>
                    {onPeekDayOne && (
                      <button
                        type="button"
                        data-testid="open-day-one-view-button"
                        onClick={onPeekDayOne}
                        className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border border-teal-300 bg-white px-4 py-2 text-xs font-semibold text-teal-900 hover:bg-teal-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
                      >
                        Open Day 1 in trip view
                      </button>
                    )}
                  </div>
                </div>
                {dayOnePreviewOpen && (
                  <div className="mt-4 border-t border-teal-100 pt-4">
                    {dayOneChapter.summary && (
                      <p className="mb-3 text-xs leading-6 text-slate-600">
                        {dayOneChapter.summary}
                      </p>
                    )}
                    {dayOneChapter.stops.length > 0 ? (
                      <ol className="space-y-2">
                        {dayOneChapter.stops.slice(0, 5).map((stop, index) => (
                          <li
                            key={`peek:${stop.period}:${stop.name}:${index}`}
                            className="flex items-start justify-between gap-3 rounded-xl border border-slate-200/80 bg-white px-3.5 py-2.5"
                          >
                            <div className="min-w-0">
                              <p className="text-[11px] font-medium capitalize text-slate-500">
                                {stop.kind === "dining" ? "Dining" : "Activity"}
                                {stop.period ? ` · ${stop.period}` : ""}
                              </p>
                              <p className="mt-0.5 text-sm font-medium text-slate-900">
                                {stop.name}
                              </p>
                              {stop.description && (
                                <p className="mt-0.5 line-clamp-2 text-xs leading-5 text-slate-600">
                                  {stop.description}
                                </p>
                              )}
                            </div>
                          </li>
                        ))}
                      </ol>
                    ) : (
                      <p className="text-xs text-slate-600">
                        Stops are still arriving for Day 1.
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={goToChapters}
                      className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-teal-800 hover:underline"
                    >
                      Jump to full Day 1 chapter
                      <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </section>
            )}
            <details className="mt-4 border-y border-slate-200 py-4">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 text-sm">
                <span className="font-semibold">Behind the journey</span>
                <span className="ml-auto text-xs text-slate-600">
                  {activeSteps.length
                    ? `${activeSteps.length} ${activeSteps.length === 1 ? "task" : "tasks"} active`
                    : phase === "complete"
                      ? "Finished"
                      : "View activity"}
                </span>
                <ChevronDown className="h-4 w-4 shrink-0 text-slate-600" />
              </summary>
              <ul
                aria-label="Generation steps"
                className="mt-4 grid gap-3 sm:grid-cols-2"
              >
                {steps.map((step) => {
                  const state = streamStepState(
                    step.key,
                    phase,
                    searchProgress,
                  );
                  return (
                    <li
                      key={step.key}
                      className="flex items-center gap-2.5 text-xs leading-5 text-slate-600"
                    >
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${state === "done" ? "bg-teal-50 text-teal-800" : state === "active" ? "bg-primary-50 text-primary-800" : state === "interrupted" ? "bg-amber-50 text-amber-800" : "bg-slate-100 text-slate-500"}`}
                      >
                        {state === "done" ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <step.icon className="h-3.5 w-3.5" />
                        )}
                      </span>
                      {step.label}
                      {state === "interrupted" ? (
                        <span className="text-amber-800">Did not finish</span>
                      ) : null}
                      <span className="sr-only">
                        :{" "}
                        {state === "done"
                          ? "Complete"
                          : state === "active"
                            ? "In progress"
                            : state === "interrupted"
                              ? "Interrupted"
                              : phase === "complete"
                                ? "No final status reported"
                                : "Waiting"}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </details>
            <section aria-label="Live discoveries" className="mt-8">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-sm font-semibold">
                  The discoveries so far
                </h2>
                <span className="text-xs text-slate-600">
                  {discoveryCount > 0
                    ? `${discoveryCount} places found`
                    : "An open canvas"}
                </span>
              </div>
              <div className="mt-4 grid grid-cols-3 divide-x divide-slate-200 rounded-2xl border border-slate-200 bg-white py-4">
                <DiscoveryCount
                  icon={MapPin}
                  count={activitiesCount}
                  label="Experiences"
                />
                <DiscoveryCount
                  icon={Utensils}
                  count={diningCount}
                  label="Places to eat"
                />
                <DiscoveryCount
                  icon={Plane}
                  count={transportCount}
                  label="Flight options"
                />
              </div>
              <div
                aria-label="Live Agent Scout Feed"
                data-testid="live-agent-scout-feed"
                className="mt-4 rounded-2xl border border-slate-200 bg-white p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 rounded-full ${
                        phase === "complete"
                          ? "bg-teal-600"
                          : phase === "error"
                            ? "bg-amber-600"
                            : "bg-teal-600 motion-safe:animate-pulse"
                      }`}
                    />
                    <h3 className="text-xs font-semibold tracking-wide text-slate-800">
                      Live Agent Scout Feed
                    </h3>
                  </div>
                  <span className="text-[11px] tabular-nums text-slate-500">
                    {recentDiscoveries.length > 0
                      ? `${recentDiscoveries.length} ${recentDiscoveries.length === 1 ? "find" : "finds"}`
                      : "Listening"}
                  </span>
                </div>
                {recentDiscoveries.length > 0 ? (
                  <ol
                    aria-live="polite"
                    aria-relevant="additions text"
                    className="mt-3 max-h-64 space-y-2 overflow-y-auto pr-1"
                  >
                    {recentDiscoveries.map((item) => {
                      const meta = agentMeta[item.agent];
                      const Icon = meta.icon;
                      const isSafetyBadge =
                        item.badge === "Safety filter" ||
                        item.badge === "Accessibility";
                      const isDayOneBadge = item.badge === "Day 1 ready";
                      return (
                        <li
                          key={item.id}
                          data-testid="scout-feed-item"
                          className="dossier-arrival flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2.5"
                        >
                          <span
                            className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${meta.tone}`}
                            aria-hidden="true"
                          >
                            <Icon className="h-3.5 w-3.5" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-xs font-semibold leading-5 text-slate-900">
                                {item.headline}
                              </p>
                              {item.badge && (
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                                    isDayOneBadge
                                      ? "bg-teal-100 text-teal-900"
                                      : isSafetyBadge
                                        ? "bg-amber-100 text-amber-900"
                                        : "bg-white text-slate-600 ring-1 ring-slate-200/80"
                                  }`}
                                >
                                  {item.badge}
                                </span>
                              )}
                            </div>
                            {item.detail && (
                              <p className="mt-0.5 text-xs leading-5 text-slate-600">
                                {item.detail}
                              </p>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                ) : (
                  <p
                    aria-live="polite"
                    className="mt-2.5 text-xs leading-5 text-slate-500"
                  >
                    Scout updates appear here as each specialist returns real
                    results.
                  </p>
                )}
              </div>
            </section>
            <section aria-label="Suggested stay" className="mt-8">
              {hotelPreview ? (
                <div className="dossier-arrival overflow-hidden rounded-2xl border border-slate-200 bg-white">
                  {hotelPreview.image && (
                    <div className="relative h-44 overflow-hidden sm:h-48">
                      <TripCoverImage
                        src={hotelPreview.image}
                        className="object-cover"
                      />
                      <span className="absolute bottom-3 left-4 rounded-full bg-white/95 px-3 py-1.5 text-xs font-medium text-slate-700">
                        A place to settle in
                      </span>
                    </div>
                  )}
                  <div className="p-5 sm:p-6">
                    {!hotelPreview.image && (
                      <p className="mb-2 flex items-center gap-2 text-xs text-slate-600">
                        <Hotel className="h-4 w-4" />A place to settle in
                      </p>
                    )}
                    <h3 className="font-editorial text-2xl leading-tight">
                      {hotelPreview.name}
                    </h3>
                    {hotelPreview.description && (
                      <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-600">
                        {hotelPreview.description}
                      </p>
                    )}
                    {hotelPreview.amenities?.length ? (
                      <p className="mt-4 text-xs leading-5 text-slate-600">
                        {hotelPreview.amenities.slice(0, 4).join(" · ")}
                      </p>
                    ) : null}
                    <p className="mt-4 text-xs text-teal-800">
                      Suggested stay. Review availability in your finished plan.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-4 rounded-2xl border border-dashed border-slate-300 px-5 py-6">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-slate-500">
                    <Hotel className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="text-sm font-medium">
                      {streamStepState("hotels", phase, searchProgress) ===
                      "interrupted"
                        ? "Hotel search did not finish"
                        : phase === "complete"
                          ? "No stay suggestion in this plan"
                          : "Finding a place to settle in"}
                    </h3>
                    <p className="mt-1 text-sm leading-6 text-slate-600">
                      {streamStepState("hotels", phase, searchProgress) ===
                      "interrupted"
                        ? "No stay is shown because that search did not return."
                        : phase === "complete"
                          ? "Review your route before choosing where to stay."
                          : "A stay card appears here only after a result arrives."}
                    </p>
                  </div>
                </div>
              )}
            </section>
            <section
              id="live-journey-chapters"
              aria-label="Your emerging itinerary"
              className="mt-10 scroll-mt-6"
            >
              <div className="flex items-center justify-between gap-4">
                <h2
                  tabIndex={-1}
                  className="font-editorial text-2xl tracking-tight outline-none sm:text-3xl"
                >
                  Your days, taking shape
                </h2>
                <span className="rounded-full bg-white px-3 py-1.5 text-xs text-slate-600">
                  {chapters.length
                    ? `${chapters.length} ${chapters.length === 1 ? "chapter" : "chapters"}`
                    : "In the making"}
                </span>
              </div>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                Explore as we plan. New chapters arrive here, without
                interrupting the one you’re reading.
              </p>
              {interruptedSteps.length > 0 && (
                <p
                  role="status"
                  className="mt-4 rounded-2xl bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-950"
                >
                  {interruptedSteps.map((step) => step.label).join(", ")} did
                  not finish. Cards below are only the results that arrived.
                  Nothing from an unfinished search is marked ready.
                </p>
              )}
              <div className="mt-6 space-y-4">
                {chapters.length ? (
                  chapters.map((chapter) => (
                    <Chapter key={chapter.number} chapter={chapter} />
                  ))
                ) : (
                  <div className="rounded-2xl border border-slate-200 bg-white p-6">
                    <BookOpen className="h-5 w-5 text-slate-500" />
                    <p className="mt-3 text-sm font-medium">
                      Making room for memorable days
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      Your first chapter will appear when the itinerary begins
                      to arrive.
                    </p>
                  </div>
                )}
                {phase !== "complete" &&
                  Array.from(
                    {
                      length: Math.max(0, expectedDays - chapters.length),
                    },
                    (_, index) => chapters.length + index + 1,
                  )
                    .slice(0, 4)
                    .map((number) => (
                      <DaySkeleton key={`skeleton-${number}`} number={number} />
                    ))}
              </div>
              {phase !== "complete" && chapters.length > 0 && (
                <p className="mt-5 flex items-center gap-2 text-xs text-slate-600">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary-700 motion-safe:animate-pulse" />
                  {phase === "error"
                    ? "The chapters above are kept while planning reconnects."
                    : "More details are on their way. These chapters are still a draft."}
                </p>
              )}
            </section>
            <div className="mt-10 border-t border-slate-200 pt-6">
              {children}
            </div>
          </div>
        </main>
      </div>
      {phase === "complete" && onOpenTrip && (
        <div className="fixed inset-x-0 bottom-0 z-10 border-t border-slate-200 bg-[#FAF8F3]/95 px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur sm:px-10 lg:left-[41%] lg:px-12 xl:px-16">
          <div className="mx-auto max-w-2xl">
            <button
              onClick={onOpenTrip}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-slate-900 px-6 py-4 text-sm font-semibold text-white hover:bg-slate-700"
            >
              <BookOpen className="h-4 w-4" />
              Open my trip
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function DaySkeleton({ number }: { number: number }) {
  return (
    <article className="rounded-2xl border border-dashed border-slate-300 bg-white p-5">
      <div className="flex items-center gap-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-50 text-sm font-semibold tabular-nums text-slate-500">
          {number}
        </span>
        <p className="min-w-0 text-sm leading-6 text-slate-600">
          Day {number} is waiting for places. Nothing is ready here yet.
        </p>
      </div>
    </article>
  );
}

function DiscoveryCount({
  icon: Icon,
  count,
  label,
}: {
  icon: typeof MapPin;
  count: number;
  label: string;
}) {
  const value = Number.isFinite(count) ? Math.max(0, count) : 0;
  return (
    <div className="px-2 text-center">
      <Icon className="mx-auto h-4 w-4 text-slate-500" aria-hidden="true" />
      <p className="mt-2 text-xl font-semibold tabular-nums text-slate-900">
        {value > 0 ? value : "—"}
      </p>
      <p className="mt-1 text-[11px] text-slate-600">{label}</p>
    </div>
  );
}

function Chapter({ chapter }: { chapter: DraftChapter }) {
  const [open, setOpen] = useState(chapter.number === 1);
  const id = `draft-chapter-${chapter.number}`;
  const validDate =
    chapter.date && !Number.isNaN(parseTripDate(chapter.date).getTime());
  return (
    <article className="dossier-arrival overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <button
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-start gap-4 p-5 text-left focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-primary-700 sm:p-6"
      >
        <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-50 text-sm font-semibold tabular-nums text-slate-600">
          {chapter.number}
        </span>
        <span className="min-w-0 flex-1">
          <span className="text-xs text-slate-600">
            Day {chapter.number}
            {validDate ? ` · ${formatTripDate(chapter.date)}` : ""}
          </span>
          <span className="mt-1 block font-editorial text-xl leading-snug">
            {chapter.title || `A day in your destination`}
          </span>
        </span>
        <ChevronDown
          className={`mt-2 h-4 w-4 shrink-0 text-slate-600 motion-safe:transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      <div id={id} hidden={!open} className="px-5 pb-6 sm:px-6">
        {chapter.summary && (
          <p className="mb-5 text-sm leading-7 text-slate-600">
            {chapter.summary}
          </p>
        )}
        {chapter.stops.length ? (
          <ol className="space-y-3">
            {chapter.stops.map((stop, index) => (
              <li
                key={`${stop.period}:${stop.name}:${index}`}
                data-testid="generation-stop-card"
                className="dossier-arrival rounded-2xl border border-slate-200 bg-slate-50 p-4"
              >
                <p className="text-sm capitalize leading-6 text-slate-600">
                  {stop.kind === "dining" ? "Dining" : "Activity"}
                  {stop.period ? ` · ${stop.period}` : ""}
                </p>
                <h4 className="mt-1 text-base font-semibold leading-snug">
                  {stop.name}
                </h4>
                {stop.description && (
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {stop.description}
                  </p>
                )}
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  {stop.supplierLink
                    ? "Booking options will be in your saved plan. Check them before you book."
                    : "No booking link yet for this stop."}
                </p>
                {stop.pickedForYou && (
                  <details className="mt-3 rounded-xl bg-teal-50/60 px-3 py-2">
                    <summary className="min-h-11 cursor-pointer text-sm font-medium text-teal-900">
                      Why this fits your trip
                    </summary>
                    <p className="mt-2 text-sm leading-6 text-teal-900/80">
                      {stop.pickedForYou}
                    </p>
                  </details>
                )}
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-sm leading-6 text-slate-600">
            The finer details are still arriving.
          </p>
        )}
      </div>
    </article>
  );
}
