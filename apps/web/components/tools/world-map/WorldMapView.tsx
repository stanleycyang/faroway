"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Copy, Globe2, MapPin } from "lucide-react";
import {
  decodeProfileFromUrl,
  type DecodedProfile,
} from "@/lib/tools/world-map/share";
import { computeStats } from "@/lib/tools/world-map/stats";
import {
  useActiveProfile,
  useWorldMapStore,
} from "@/lib/tools/world-map/store";
import { nanoid } from "nanoid";
import { WorldMap } from "./WorldMap";

interface Props {
  encoded: string | null;
}

export function WorldMapView({ encoded }: Props) {
  const { decoded, error } = useMemo(() => {
    if (!encoded) {
      return {
        decoded: null as DecodedProfile | null,
        error: "No map data in this link." as string | null,
      };
    }
    const result = decodeProfileFromUrl(encoded);
    if (!result) {
      return {
        decoded: null,
        error: "This link is invalid or has been truncated." as string | null,
      };
    }
    return { decoded: result, error: null as string | null };
  }, [encoded]);

  const [importState, setImportState] = useState<"idle" | "imported">("idle");

  const mergeProfile = useWorldMapStore((s) => s.mergeProfile);
  const createProfile = useWorldMapStore((s) => s.createProfile);
  const profiles = useWorldMapStore((s) => s.profiles);
  const hasHydrated = useWorldMapStore((s) => s.hasHydrated);
  const ownProfile = useActiveProfile();
  const ownStats = useMemo(
    () => computeStats(ownProfile?.visits ?? {}),
    [ownProfile?.visits],
  );

  const visits = useMemo(() => decoded?.visits ?? {}, [decoded?.visits]);
  const stats = useMemo(() => computeStats(visits), [visits]);

  function handleImport() {
    if (!decoded) return;
    const incoming = {
      id: nanoid(),
      name: decoded.name,
      emoji: decoded.emoji,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      visits: decoded.visits,
    };
    if (profiles.length === 0) {
      createProfile(decoded.name, decoded.emoji);
    }
    mergeProfile(incoming, "merge");
    setImportState("imported");
  }

  if (error) {
    return (
      <div className="max-w-2xl mx-auto px-6 pt-10 lg:pt-14 text-center">
        <MapPin
          className="w-10 h-10 text-slate-400 mx-auto mb-4"
          aria-hidden="true"
        />
        <h1 className="font-editorial text-2xl font-bold text-slate-900 mb-2">
          Couldn&apos;t read this map
        </h1>
        <p className="text-slate-600 mb-6">{error}</p>
        <Link
          href="/tools/world-map"
          className="inline-flex items-center gap-2 text-primary-700 font-semibold hover:underline"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Start your own
          map
        </Link>
      </div>
    );
  }

  if (!decoded) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-slate-600 text-sm">Decoding map…</div>
      </div>
    );
  }

  const compareLine =
    hasHydrated && ownProfile && ownStats.totalVisited < stats.totalVisited
      ? ownStats.totalVisited === 0
        ? "You haven't pinned any countries yet."
        : `You've pinned ${ownStats.totalVisited} so far — ${
            stats.totalVisited - ownStats.totalVisited
          } behind.`
      : null;

  const topCountries = Object.values(visits).slice(0, 12);
  const percent = Math.round((stats.totalVisited / stats.totalCountries) * 100);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 lg:py-6 space-y-5">
      {/* Hero + challenge CTA */}
      <div className="rounded-3xl bg-gradient-to-br from-[#FAF8F3] via-white to-[#EFF5F3] ring-1 ring-[#DCE5E3] p-6 md:p-8">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-slate-600">
              <Globe2
                className="w-4 h-4 text-[#143D46] shrink-0"
                aria-hidden="true"
              />
              <span>{decoded.name}&apos;s World Map</span>
            </div>
            <h1 className="mt-2 text-4xl md:text-5xl font-bold text-slate-900 font-editorial leading-tight tabular-nums">
              {stats.totalVisited}
              <span className="text-slate-600 text-2xl md:text-3xl font-medium ml-2">
                / {stats.totalCountries}
              </span>
            </h1>
            <p className="mt-1.5 text-sm font-semibold text-slate-600">
              {stats.totalVisited === 1 ? "country" : "countries"} ·{" "}
              <span className="text-primary-700">{percent}%</span> of the world
              · {stats.continentsVisited}/{stats.continentsTotal} continents
            </p>
            {compareLine && (
              <p className="mt-2 text-sm text-slate-600">{compareLine}</p>
            )}
          </div>
          <Link
            href="/tools/world-map"
            className="inline-flex items-center gap-2 bg-primary-700 hover:bg-primary-800 text-white px-5 py-3 rounded-full text-sm font-bold shadow-sm transition-all"
          >
            Make your map →
          </Link>
        </div>
        <div className="mt-4 flex items-center gap-4 text-xs text-slate-600">
          <Link
            href="/tools/world-map"
            className="inline-flex items-center gap-1.5 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" /> Start fresh
          </Link>
          <span className="text-slate-600" aria-hidden="true">
            ·
          </span>
          <button
            type="button"
            onClick={handleImport}
            disabled={!hasHydrated || importState === "imported"}
            className="inline-flex items-center gap-1.5 hover:text-slate-900 disabled:opacity-60 transition-colors"
          >
            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
            {importState === "imported"
              ? "Saved to your map"
              : "Copy these pins into mine"}
          </button>
        </div>
      </div>

      <div className="bg-white rounded-3xl ring-1 ring-slate-200/70 shadow-sm p-5 md:p-8">
        <div className="relative w-full aspect-[2/1] md:aspect-[21/10]">
          <WorldMap visits={visits} readOnly />
        </div>
      </div>

      {topCountries.length > 0 && (
        <div className="bg-white rounded-3xl ring-1 ring-slate-200/70 shadow-sm p-5 md:p-6">
          <div className="text-xs font-bold uppercase tracking-[0.18em] text-slate-600 mb-3">
            On the map
          </div>
          <div className="flex flex-wrap gap-2">
            {topCountries.map((v) => (
              <div
                key={v.iso}
                className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#FAF8F3] ring-1 ring-[#DCE5E3]"
              >
                <span className="font-mono text-xs font-bold px-1.5 py-0.5 rounded bg-[#EFF5F3] text-[#143D46]">
                  {v.iso}
                </span>
                <div className="text-xs">
                  {v.pinnedCity ? (
                    <div className="font-medium text-slate-700 truncate">
                      {v.pinnedCity}
                    </div>
                  ) : (
                    <div className="text-slate-600">Pinned</div>
                  )}
                </div>
              </div>
            ))}
            {Object.keys(visits).length > topCountries.length && (
              <div className="flex items-center px-3 py-2 rounded-xl bg-[#FAF8F3] ring-1 ring-[#DCE5E3] text-xs font-semibold text-slate-600">
                + {Object.keys(visits).length - topCountries.length} more
              </div>
            )}
          </div>
        </div>
      )}

      <div className="text-center text-xs text-slate-600 py-2">
        Read-only share. Photos and notes stay on the sender&apos;s device.
      </div>
    </div>
  );
}
