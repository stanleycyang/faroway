"use client";

import Link from "next/link";
import { TripRecovery } from "@/components/trips/TripRecovery";

export default function CreateTripError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <TripRecovery
      eyebrow="Plan your trip"
      title="The trip planner couldn’t load"
      description="Try loading it again in a moment. Any saved trips or drafts remain safe."
      error={error}
      reset={reset}
    >
      <Link
        href="/dashboard"
        className="inline-flex min-h-11 items-center text-sm font-semibold text-slate-700 underline underline-offset-4"
      >
        Back to my trips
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
