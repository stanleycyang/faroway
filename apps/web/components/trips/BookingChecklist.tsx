"use client";
import { removeLocalRetry } from "@/lib/trips/remove-local-retry";
import { z } from "zod";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ExternalLink } from "lucide-react";
import {
  formatAffiliatePartnerName,
  isAllowedAffiliateUrl,
  normalizeAffiliatePartner,
  readPrice,
  resolveAffiliatePartnerByUrl,
} from "@faroway/constants";
import type { ItineraryActivity, TripDay } from "@faroway/types";
import {
  BookingReportCommand,
  bookingLabels,
  type BookingReportInput,
} from "@/lib/trips/booking-checklist";
import { useTripCheckout } from "./TripCheckoutContext";
import { TrackedAffiliateButton } from "@/components/affiliates/TrackedAffiliateButton";
import { AffiliateDisclosure } from "@/components/affiliates/AffiliateDisclosure";
import { useViatorContentEnabled } from "./ViatorContentPolicy";
import { canDisplayViatorContent } from "@/lib/affiliates/viator-policy";

type Status = BookingReportInput["status"];
const ReportRow = z.object({
  id: z.string(),
  name: z.string(),
  date: z.string(),
  status: BookingReportCommand.shape.status,
});
const ChecklistRead = z
  .object({
    revision: z.string().min(1),
    generationId: z
      .string()
      .nullish()
      .transform((value) => value ?? ""),
    editable: z.boolean(),
    receipt: z.boolean(),
    items: z.array(
      ReportRow.extend({
        reportId: z.string().nullable(),
        needsReview: z.boolean(),
      }),
    ),
    earlier: z.array(ReportRow),
  })
  .refine((value) => !value.editable || value.generationId.length > 0);
type Checklist = z.infer<typeof ChecklistRead>;

function findMatchingActivity(
  days: TripDay[] | undefined,
  name: string,
  date: string,
): ItineraryActivity | undefined {
  if (!days?.length) return undefined;
  const normalizedName = name.trim().toLowerCase();
  const candidates: ItineraryActivity[] = [];
  for (const day of days) {
    for (const slot of [day.morning, day.afternoon, day.evening]) {
      if (!slot) continue;
      for (const act of Array.isArray(slot.activities) ? slot.activities : []) {
        if (act && act.name.trim().toLowerCase() === normalizedName) {
          if (day.date === date) return act;
          candidates.push(act);
        }
      }
    }
  }
  return candidates[0];
}

export function BookingChecklist({
  tripId,
  userId,
  days,
}: {
  tripId: string;
  userId: string;
  days?: TripDay[];
}) {
  const checkout = useTripCheckout();
  const viatorContentEnabled = useViatorContentEnabled();
  const [data, setData] = useState<Checklist | null>(null);
  const [unreadableRetry, setUnreadableRetry] = useState(false);
  const [pending, setPending] = useState<BookingReportInput | null>(null);
  const [review, setReview] = useState<{
    command: BookingReportInput;
    name: string;
  } | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const saving = useRef(false);
  const readSequence = useRef(0);
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      readSequence.current += 1;
    };
  }, []);
  const endpoint = `/api/trips/${tripId}/bookings`;
  const key = `faroway:booking-report:${userId}:${tripId}`;
  const refresh = useCallback(
    async (requestId?: string) => {
      const sequence = ++readSequence.current;
      try {
        const response = await fetch(
          endpoint + (requestId ? `?requestId=${requestId}` : ""),
          { cache: "no-store", signal: AbortSignal.timeout(15_000) },
        );
        const value = await response.json().catch(() => null);
        if (!mounted.current || sequence !== readSequence.current) return null;
        if (!response.ok || !value)
          throw new Error(
            typeof value?.error === "string"
              ? value.error
              : "Could not load booking progress.",
          );
        const verified = ChecklistRead.safeParse(value);
        if (!verified.success)
          throw new Error(
            "Saved booking progress could not be verified. Your pending report is kept; try refreshing again.",
          );
        setData(verified.data);
        return verified.data;
      } catch (error) {
        if (!mounted.current || sequence !== readSequence.current) return null;
        throw error;
      }
    },
    [endpoint],
  );
  const clearPending = () => {
    setPending(null);
    // A verified server receipt can release the UI even if local cleanup fails.
    removeLocalRetry(key);
  };
  useEffect(() => {
    try {
      const stored = localStorage.getItem(key);
      if (stored) {
        const parsed = BookingReportCommand.safeParse(JSON.parse(stored));
        if (parsed.success) setPending(parsed.data);
        else setUnreadableRetry(true);
      }
    } catch {
      setUnreadableRetry(true);
    }
    void refresh().catch((error) => {
      if (mounted.current) setMessage(error.message);
    });
  }, [key, refresh]);
  const check = async () => {
    if (saving.current) return;
    saving.current = true;
    setBusy(true);
    try {
      const latest = await refresh(pending?.requestId);
      if (!latest) return;
      if (pending && latest.receipt) {
        clearPending();
        setMessage(
          "Your earlier report was saved. The latest progress is shown; review any trip changes.",
        );
      } else
        setMessage(
          pending
            ? "No saved receipt was found. Review the current trip before retrying or discarding this report."
            : "Your latest saved progress is shown.",
        );
    } catch (error) {
      if (!mounted.current) return;
      setMessage(
        error instanceof Error
          ? error.message
          : "Could not check saved progress.",
      );
    } finally {
      saving.current = false;
      if (mounted.current) setBusy(false);
    }
  };
  const save = async (command: BookingReportInput) => {
    if (saving.current || unreadableRetry) return;
    saving.current = true;
    readSequence.current += 1;
    setBusy(true);
    setMessage(null);
    setPending(command);
    try {
      localStorage.setItem(key, JSON.stringify(command));
    } catch {
      /* Request IDs remain server-verified. */
    }
    let saved = false;
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(command),
        signal: AbortSignal.timeout(20_000),
      });
      const result = await response.json().catch(() => null);
      if (!mounted.current) return;
      if (
        !response.ok ||
        !result ||
        !["applied", "replayed"].includes(result?.state) ||
        !z.string().uuid().safeParse(result?.reportId).success ||
        result?.requestId !== command.requestId
      )
        throw new Error(
          typeof result?.error === "string"
            ? result.error
            : "Save not confirmed.",
        );
      saved = true;
      clearPending();
      setReview(null);
      const latest = await refresh();
      if (!latest) return;
      setMessage(
        "Progress saved to your trip checklist. Check your provider’s email for official booking confirmation.",
      );
    } catch (error) {
      if (!mounted.current) return;
      if (saved) setData(null);
      setMessage(
        saved
          ? "Your report was saved, but progress could not refresh. Refresh saved progress; do not submit it again."
          : `${error instanceof Error ? error.message : "Save interrupted."} Check saved progress before retrying.`,
      );
    } finally {
      saving.current = false;
      if (mounted.current) setBusy(false);
    }
  };

  const matchedActivities = useMemo(() => {
    const map = new Map<string, ItineraryActivity>();
    if (!data?.items?.length || !days?.length) return map;
    for (const item of data.items) {
      const match = findMatchingActivity(days, item.name, item.date);
      if (match) map.set(item.id, match);
    }
    return map;
  }, [data?.items, days]);

  const resolvedItemBookings = useMemo(() => {
    const map = new Map<
      string,
      {
        matchedActivity: ItineraryActivity;
        bookingUrl: string | undefined;
        hasAllowedUrl: boolean;
        isViatorHosted: boolean;
        canBookNow: boolean;
        canRenderBookButton: boolean;
      }
    >();
    if (!data?.items?.length) return map;
    for (const item of data.items) {
      const matchedActivity = matchedActivities.get(item.id);
      if (!matchedActivity) continue;
      const viatorAllowed = canDisplayViatorContent(
        matchedActivity,
        viatorContentEnabled,
      );
      const bookingUrl = matchedActivity.bookingInfo?.bookingUrl;
      const hasAllowedUrl = Boolean(
        viatorAllowed && bookingUrl && isAllowedAffiliateUrl(bookingUrl),
      );
      const isViatorHosted = Boolean(
        viatorAllowed &&
        checkout?.mode === "owner" &&
        checkout.enabled &&
        matchedActivity.bookingInfo?.affiliateId === "viator" &&
        /^activity_v_[a-zA-Z0-9]+$/.test(matchedActivity.id),
      );
      const canBookNow =
        viatorAllowed &&
        item.status !== "traveler_booked" &&
        (hasAllowedUrl || isViatorHosted);
      const canRenderBookButton =
        canBookNow && (Boolean(checkout) || hasAllowedUrl);
      map.set(item.id, {
        matchedActivity,
        bookingUrl,
        hasAllowedUrl,
        isViatorHosted,
        canBookNow,
        canRenderBookButton,
      });
    }
    return map;
  }, [data?.items, matchedActivities, viatorContentEnabled, checkout]);

  const hasAnyBookableCta = useMemo(
    () =>
      Array.from(resolvedItemBookings.values()).some(
        (entry) => entry.canRenderBookButton,
      ),
    [resolvedItemBookings],
  );

  return (
    <section
      aria-label="Booking checklist"
      className="mb-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
    >
      <h2 className="text-lg font-bold text-gray-900">Booking checklist</h2>
      <p className="mt-1 text-sm text-gray-600">
        Keep track of activities to arrange. Some activities need no
        reservation. Opening a partner link does not confirm a booking.
      </p>
      <p className="mt-2 rounded-lg bg-[#EFF5F3] p-3 text-sm text-slate-700">
        Statuses here are saved by you for planning — opening a link or marking
        an item booked doesn’t automatically sync with providers.
      </p>
      {message && (
        <p role="status" className="mt-3 text-sm">
          {message}
        </p>
      )}
      <button
        type="button"
        onClick={() => void check()}
        disabled={busy}
        className="min-h-11 mt-2 font-medium underline hover:text-slate-900 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {busy ? "Refreshing…" : "Refresh saved progress"}
      </button>
      {unreadableRetry && (
        <div
          role="status"
          className="mt-3 rounded-lg border border-amber-200 p-3"
        >
          <p className="text-sm">
            We could not read your interrupted report. Refresh saved progress
            and review it before recording anything again. Your saved server
            reports remain available.
          </p>
          <button
            type="button"
            disabled={busy}
            className="min-h-11 underline hover:text-slate-900 disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={() => {
              if (removeLocalRetry(key)) {
                setUnreadableRetry(false);
                setMessage(
                  "Unreadable retry cleared from this browser. Saved reports and reservations remain unchanged.",
                );
              } else {
                setMessage(
                  "This browser could not clear the interrupted retry. Try again before recording a new report.",
                );
              }
            }}
          >
            Discard unreadable retry
          </button>
        </div>
      )}
      {pending && (
        <div className="mt-3 rounded-lg border border-amber-200 p-3">
          <p className="text-sm">
            An interrupted report is waiting. Check its saved status before
            retrying. A changed trip may require a fresh review.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={busy}
              onClick={() => void check()}
              className="min-h-11 underline hover:text-slate-900 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {busy ? "Checking…" : "Check saved report"}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void save(pending)}
              className="min-h-11 underline hover:text-slate-900 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {busy ? "Retrying…" : "Retry same report"}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                if (!removeLocalRetry(key)) {
                  setMessage(
                    "This browser couldn’t discard the pending report. It is kept for recovery; try again before recording a new report.",
                  );
                  return;
                }
                setPending(null);
                setReview(null);
                setMessage(
                  "Pending retry discarded. Any report already saved on the server remains; refresh to check it.",
                );
              }}
              className="min-h-11 underline hover:text-slate-900 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Discard pending retry
            </button>
          </div>
        </div>
      )}
      {data && !data.editable && (
        <p className="mt-3 text-sm text-amber-900">
          This trip needs a current finished plan before progress can be
          updated. Earlier reports remain saved; check existing reservations
          with the provider.
        </p>
      )}
      {!data && !message && (
        <p className="mt-3 text-sm">Loading booking progress…</p>
      )}
      {data?.items.length === 0 && (
        <p className="mt-3 text-sm">No available activities to track yet.</p>
      )}
      <ul className="mt-3 space-y-3">
        {data?.items.map((item) => {
          const resolved = resolvedItemBookings.get(item.id);
          const matchedActivity = resolved?.matchedActivity;
          const bookingUrl = resolved?.bookingUrl;
          const hasAllowedUrl = Boolean(resolved?.hasAllowedUrl);
          const isViatorHosted = Boolean(resolved?.isViatorHosted);
          const canBookNow = Boolean(resolved?.canBookNow);
          const partner = hasAllowedUrl
            ? (resolveAffiliatePartnerByUrl(bookingUrl!) ??
              normalizeAffiliatePartner(
                matchedActivity?.bookingInfo?.affiliateId,
              ) ??
              "viator")
            : "viator";
          const partnerLabel = formatAffiliatePartnerName(partner);
          const price = readPrice(
            matchedActivity?.estimatedCost?.amount,
            matchedActivity?.estimatedCost?.currency,
          );

          return (
            <li key={item.id} className="rounded-xl border border-gray-200 p-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-slate-900">{item.name}</h3>
                  <p className="text-sm text-gray-600">{item.date}</p>
                  <p className="mt-1 text-sm text-slate-800">
                    {bookingLabels[item.status]}
                  </p>
                </div>
                {canBookNow && matchedActivity && (
                  <div className="shrink-0">
                    {checkout ? (
                      <button
                        type="button"
                        onClick={(event) => {
                          event.currentTarget.focus();
                          checkout.review({
                            id: matchedActivity.id,
                            name: matchedActivity.name,
                            date: item.date,
                            mode: isViatorHosted
                              ? "viator_hosted"
                              : "partner_click",
                            itemType: "activity",
                            partner,
                            partnerLabel,
                            affiliateUrl: hasAllowedUrl
                              ? bookingUrl
                              : undefined,
                            price: price?.amount,
                            currency: price?.currency,
                            source: "booking_checklist",
                            placement: "booking_checklist",
                          });
                        }}
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-primary-700 px-3.5 py-2 text-sm font-semibold text-white hover:bg-primary-800 transition-colors"
                      >
                        <span>Book now</span>
                        <ExternalLink
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                      </button>
                    ) : hasAllowedUrl ? (
                      <TrackedAffiliateButton
                        variant="primary"
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-primary-700 px-3.5 py-2 text-sm font-semibold text-white hover:bg-primary-800 transition-colors"
                        label="Book now"
                        affiliateUrl={bookingUrl!}
                        partner={partner}
                        itemType="activity"
                        itemId={matchedActivity.id}
                        itemName={matchedActivity.name}
                        tripId={tripId}
                        price={price?.amount}
                        currency={price?.currency}
                        source="booking_checklist"
                        placement="booking_checklist"
                      />
                    ) : null}
                  </div>
                )}
              </div>
              {item.needsReview && (
                <p className="mt-1 text-sm text-amber-900">
                  Trip changed — review this report against your current dates
                  and activity. Existing reservations were not changed.
                </p>
              )}
              {data.editable && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {(Object.keys(bookingLabels) as Status[]).map((status) => (
                    <button
                      type="button"
                      key={status}
                      disabled={
                        busy || !!pending || unreadableRetry || !data.editable
                      }
                      onClick={() =>
                        setReview({
                          name: item.name,
                          command: {
                            requestId: crypto.randomUUID(),
                            expectedUpdatedAt: data.revision,
                            generationId: data.generationId,
                            itemId: item.id,
                            expectedReportId: item.reportId,
                            status,
                          },
                        })
                      }
                      className="min-h-11 rounded-lg border border-gray-300 px-3 text-sm hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {status === "needed"
                        ? "Still needed"
                        : status === "provider_opened"
                          ? "I opened the provider"
                          : "I booked this"}
                    </button>
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {review && !pending && !unreadableRetry && (
        <div
          role="region"
          aria-label="Review booking report"
          className="mt-4 rounded-xl border border-teal-300 bg-teal-50 p-4"
        >
          <h3 className="font-semibold">Review your report</h3>
          <p className="mt-1 text-sm">
            {review.name}: {bookingLabels[review.command.status]}
          </p>
          <p className="mt-2 text-sm">
            This records your own progress only. It does not make, change or
            cancel a reservation. If you previously booked, changing this status
            does not cancel it.
          </p>
          <button
            type="button"
            disabled={busy}
            onClick={() => void save(review.command)}
            className="min-h-11 mt-3 rounded-lg bg-teal-800 px-4 text-white hover:bg-teal-900 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {busy ? "Saving…" : "Save my report"}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => setReview(null)}
            className="min-h-11 ml-3 underline hover:text-slate-900 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Keep current status
          </button>
        </div>
      )}
      {!!data?.earlier.length && (
        <details className="mt-4">
          <summary className="min-h-11 cursor-pointer font-medium">
            Reports from earlier or unavailable activities (
            {data.earlier.length})
          </summary>
          <p className="text-sm text-gray-600">
            These reports do not transfer to a new plan. Confirm dates and any
            changes directly with your provider.
          </p>
          <ul className="mt-2 space-y-2">
            {data.earlier.map((item) => (
              <li key={item.id} className="text-sm">
                {item.name} · {item.date} · {bookingLabels[item.status]}
              </li>
            ))}
          </ul>
        </details>
      )}
      {hasAnyBookableCta && (
        <AffiliateDisclosure className="mt-3 text-xs text-slate-600" />
      )}
      <p className="mt-3 text-xs text-slate-600">
        This checklist tracks itinerary activities. Use the Bookings drawer to
        open stay, flight, dining, and trip essential links.
      </p>
    </section>
  );
}
