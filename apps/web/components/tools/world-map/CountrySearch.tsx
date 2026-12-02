"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { MapPin, Search, X } from "lucide-react";
import { NUMERIC_TO_ALPHA3 } from "@/lib/tools/world-map/iso";

interface CountryOption {
  iso: string;
  name: string;
}

interface Props {
  onPick: (iso: string, name: string) => void;
}

// Lazy-loaded list of (iso, name) pairs extracted from the TopoJSON names.
let CACHED: CountryOption[] | null = null;
async function loadCountries(signal: AbortSignal): Promise<CountryOption[]> {
  if (CACHED) return CACHED;
  const res = await fetch("/world-map/countries-110m.json", { signal });
  if (!res.ok) throw new Error("Country list unavailable");
  const json = await res.json();
  const geometries = json?.objects?.countries?.geometries;
  if (!Array.isArray(geometries)) throw new Error("Invalid country list");
  if (signal.aborted) throw new Error("Country search cancelled");
  const out: CountryOption[] = [];
  for (const g of geometries) {
    if (
      !g ||
      typeof g !== "object" ||
      !["string", "number"].includes(typeof g.id)
    )
      continue;
    const iso = NUMERIC_TO_ALPHA3[String(g.id).padStart(3, "0")];
    if (!iso) continue;
    out.push({
      iso,
      name: typeof g.properties?.name === "string" ? g.properties.name : iso,
    });
  }
  out.sort((a, b) => a.name.localeCompare(b.name));
  CACHED = out;
  return out;
}

export function CountrySearch({ onPick }: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [options, setOptions] = useState<CountryOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [retry, setRetry] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const closeSearch = (restoreFocus = false) => {
    setOpen(false);
    setQuery("");
    setActiveIndex(0);
    if (restoreFocus) {
      requestAnimationFrame(() => triggerRef.current?.focus());
    }
  };

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    const controller = new AbortController();
    const deadline = setTimeout(() => {
      if (cancelled) return;
      controller.abort();
      setLoading(false);
      setLoadError(true);
    }, 15_000);
    loadCountries(controller.signal)
      .then((countries) => {
        if (cancelled || controller.signal.aborted) return;
        setOptions(countries);
        setLoading(false);
        setLoadError(false);
      })
      .catch(() => {
        if (cancelled || controller.signal.aborted) return;
        setLoading(false);
        setLoadError(true);
      })
      .finally(() => clearTimeout(deadline));
    return () => {
      cancelled = true;
      controller.abort();
      clearTimeout(deadline);
    };
  }, [open, retry]);

  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [open]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (
        e.key === "/" &&
        tag !== "INPUT" &&
        tag !== "TEXTAREA" &&
        tag !== "SELECT" &&
        !target?.isContentEditable &&
        !e.metaKey &&
        !e.ctrlKey &&
        !(
          typeof document !== "undefined" &&
          typeof document.querySelector === "function" &&
          document.querySelector('[aria-modal="true"]')
        )
      ) {
        e.preventDefault();
        setOpen(true);
      }
      if (e.key === "Escape") {
        setOpen((wasOpen) => {
          if (wasOpen) {
            requestAnimationFrame(() => triggerRef.current?.focus());
          }
          return false;
        });
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options.slice(0, 8);
    return options
      .filter(
        (o) => o.name.toLowerCase().includes(q) || o.iso.toLowerCase() === q,
      )
      .slice(0, 8);
  }, [options, query]);

  const clampedActiveIndex =
    filtered.length > 0 ? Math.min(activeIndex, filtered.length - 1) : -1;
  const activeOption =
    clampedActiveIndex >= 0 ? filtered[clampedActiveIndex] : undefined;
  const listboxOpen = open && !loading && !loadError && filtered.length > 0;

  return (
    <div
      ref={containerRef}
      className={open ? "relative w-full sm:w-auto" : "relative"}
    >
      {open ? (
        <div className="flex items-center gap-1.5 bg-white rounded-full ring-1 ring-slate-200 focus-within:ring-2 focus-within:ring-primary-700 pl-3 pr-1 py-0.5 shadow-sm min-w-0 w-full sm:w-64">
          <Search
            className="w-4 h-4 text-slate-600 shrink-0"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="search"
            role="combobox"
            aria-label="Search countries"
            aria-expanded={listboxOpen}
            aria-controls={listboxOpen ? "country-search-results" : undefined}
            aria-autocomplete="list"
            aria-activedescendant={
              listboxOpen && activeOption
                ? `country-option-${activeOption.iso}`
                : undefined
            }
            enterKeyHint="search"
            placeholder="Find a country…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown" && listboxOpen) {
                e.preventDefault?.();
                setActiveIndex((idx) => (idx + 1) % filtered.length);
              } else if (e.key === "ArrowUp" && listboxOpen) {
                e.preventDefault?.();
                setActiveIndex(
                  (idx) => (idx - 1 + filtered.length) % filtered.length,
                );
              } else if (e.key === "Home" && listboxOpen) {
                e.preventDefault?.();
                setActiveIndex(0);
              } else if (e.key === "End" && listboxOpen) {
                e.preventDefault?.();
                setActiveIndex(filtered.length - 1);
              } else if (e.key === "Enter" && listboxOpen && activeOption) {
                e.preventDefault?.();
                onPick(activeOption.iso, activeOption.name);
                closeSearch(false);
              } else if (e.key === "Escape") {
                e.preventDefault?.();
                closeSearch(true);
              }
            }}
            className="flex-1 min-w-0 bg-transparent py-2 text-base sm:text-sm focus:outline-none"
          />
          <button
            type="button"
            onClick={() => closeSearch(true)}
            className="w-11 h-11 shrink-0 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-600"
            aria-label="Close search"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <button
          ref={triggerRef}
          type="button"
          aria-label="Search countries (keyboard shortcut slash)"
          onClick={() => {
            setOpen(true);
          }}
          className="inline-flex min-h-11 items-center gap-2 bg-white ring-1 ring-slate-200 hover:ring-slate-300 text-slate-600 px-3.5 py-2 rounded-full text-sm font-medium transition-all"
        >
          <Search className="w-4 h-4" aria-hidden="true" />
          <span className="hidden md:inline">Search</span>
          <kbd className="hidden md:inline-block text-[10px] font-mono bg-slate-100 text-slate-600 rounded px-1.5 py-0.5 ml-1">
            /
          </kbd>
        </button>
      )}

      {open && (loading || loadError || filtered.length === 0) && (
        <div className="absolute left-0 sm:left-auto sm:right-0 top-full mt-2 w-[min(16rem,calc(100vw-2rem))] rounded-xl bg-white p-4 shadow-xl ring-1 ring-slate-200/70 z-50">
          {loadError ? (
            <>
              <p role="alert" className="text-sm text-slate-700">
                Country search couldn’t load. You can still select countries on
                the map.
              </p>
              <button
                type="button"
                className="mt-3 min-h-11 inline-flex items-center text-sm font-semibold text-primary-700 hover:underline"
                onClick={() => {
                  setLoading(true);
                  setLoadError(false);
                  setRetry((value) => value + 1);
                }}
              >
                Try again
              </button>
            </>
          ) : (
            <p role="status" className="text-sm text-slate-600">
              {loading
                ? "Loading countries…"
                : "No matching countries. Try another name."}
            </p>
          )}
        </div>
      )}
      {listboxOpen && (
        <div
          id="country-search-results"
          role="listbox"
          aria-label="Country search results"
          className="absolute left-0 sm:left-auto sm:right-0 top-full mt-2 w-[min(16rem,calc(100vw-2rem))] bg-white rounded-xl shadow-xl ring-1 ring-slate-200/70 overflow-hidden z-50 animate-fade-in"
        >
          {filtered.map((o, idx) => {
            const isActive = idx === clampedActiveIndex;
            return (
              <button
                key={o.iso}
                id={`country-option-${o.iso}`}
                role="option"
                aria-selected={isActive}
                type="button"
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => {
                  onPick(o.iso, o.name);
                  closeSearch(false);
                }}
                className={`w-full min-h-11 flex items-center gap-3 px-4 py-2 text-left transition-colors ${
                  isActive ? "bg-slate-100" : "hover:bg-slate-50"
                }`}
              >
                <MapPin
                  className="w-3.5 h-3.5 text-[#143D46] shrink-0"
                  aria-hidden="true"
                />
                <span className="text-sm font-medium text-slate-900 flex-1 truncate">
                  {o.name}
                </span>
                <span className="text-xs font-mono text-slate-600">
                  {o.iso}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
