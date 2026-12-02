"use client";

import Link from "next/link";
import { TripRecovery } from "@/components/trips/TripRecovery";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <TripRecovery
      eyebrow="Your journeys"
      title="Your dashboard couldn’t load"
      description="We couldn’t retrieve your saved journeys right now. Try loading the page again in a moment."
      error={error}
      reset={reset}
    >
      <Link
        href="/create"
        className="inline-flex min-h-11 items-center text-sm font-semibold text-slate-700 underline underline-offset-4"
      >
        Plan a new trip
      </Link>
      <Link
        href="/support"
        className="inline-flex min-h-11 items-center text-sm font-semibold text-slate-700 underline underline-offset-4"
      >
        Get help
      </Link>
    </TripRecovery>
  );
}
