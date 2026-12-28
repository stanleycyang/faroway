"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Calculator, ShieldCheck } from "lucide-react";
import { WalletXRayAuditor } from "./WalletXRayAuditor";
import type { CardChain } from "@/lib/monetization/card-catalog";

const HotelPointsCalculator = dynamic(
  () =>
    import("./HotelPointsCalculator").then((mod) => mod.HotelPointsCalculator),
  {
    ssr: false,
    loading: () => (
      <div className="rounded-3xl border border-[#C9D6D4] bg-white p-8 text-center text-sm text-[#53676C]">
        Loading 2027 Free Nights Calculator…
      </div>
    ),
  },
);

type WorkbenchTab = "xray" | "next-card";

const TAB_ORDER: readonly WorkbenchTab[] = ["xray", "next-card"];

export function CardCFOWorkbench() {
  const [activeTab, setActiveTab] = useState<WorkbenchTab>("xray");
  const [hasVisitedNextCard, setHasVisitedNextCard] = useState(false);
  const [switchPreset, setSwitchPreset] = useState<{
    chain: "any" | CardChain;
    monthlySpend?: number;
    version: number;
  } | null>(null);
  const xrayTabRef = useRef<HTMLButtonElement>(null);
  const nextCardTabRef = useRef<HTMLButtonElement>(null);

  const selectTab = useCallback(
    (tab: WorkbenchTab, options: { syncHash?: boolean } = {}) => {
      setActiveTab(tab);
      if (tab === "next-card") {
        setHasVisitedNextCard(true);
      }
      if (options.syncHash !== false && typeof window !== "undefined") {
        const nextHash =
          tab === "next-card" ? "#points-calculator" : "#wallet-xray";
        if (window.location.hash !== nextHash) {
          window.history.replaceState(null, "", nextHash);
        }
      }
    },
    [],
  );

  useEffect(() => {
    const syncFromHash = () => {
      if (window.location.hash === "#points-calculator") {
        selectTab("next-card", { syncHash: false });
      } else if (window.location.hash === "#wallet-xray") {
        selectTab("xray", { syncHash: false });
      }
    };
    const onDocumentClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute("href") || "";
      if (href === "#points-calculator" || href === "/#points-calculator") {
        selectTab("next-card", { syncHash: false });
      } else if (href === "#wallet-xray" || href === "/#wallet-xray") {
        selectTab("xray", { syncHash: false });
      }
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    window.addEventListener("popstate", syncFromHash);
    document.addEventListener("click", onDocumentClick);
    return () => {
      window.removeEventListener("hashchange", syncFromHash);
      window.removeEventListener("popstate", syncFromHash);
      document.removeEventListener("click", onDocumentClick);
    };
  }, [selectTab]);

  const focusTab = (tab: WorkbenchTab) => {
    requestAnimationFrame(() => {
      if (tab === "xray") {
        xrayTabRef.current?.focus();
      } else {
        nextCardTabRef.current?.focus();
      }
    });
  };

  const handleTabKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    const currentIndex = TAB_ORDER.indexOf(activeTab);
    let nextTab: WorkbenchTab | null = null;
    if (event.key === "ArrowRight") {
      nextTab = TAB_ORDER[(currentIndex + 1) % TAB_ORDER.length];
    } else if (event.key === "ArrowLeft") {
      nextTab =
        TAB_ORDER[(currentIndex - 1 + TAB_ORDER.length) % TAB_ORDER.length];
    } else if (event.key === "Home") {
      nextTab = TAB_ORDER[0];
    } else if (event.key === "End") {
      nextTab = TAB_ORDER[TAB_ORDER.length - 1];
    }
    if (nextTab) {
      event.preventDefault();
      selectTab(nextTab);
      focusTab(nextTab);
    }
  };

  const handleSwitchToNextCard = (context?: {
    chain?: "any" | CardChain;
    monthlySpend?: number;
  }) => {
    if (context) {
      setSwitchPreset((prev) => ({
        chain: context.chain ?? "any",
        monthlySpend: context.monthlySpend,
        version: (prev?.version ?? 0) + 1,
      }));
    }
    selectTab("next-card");
    focusTab("next-card");
  };

  return (
    <div>
      {/* Accessible Segmented Mode Switch (WAI-ARIA roving tabindex + arrow keys) */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div
          role="tablist"
          aria-label="Faroway Card CFO tools"
          className="inline-flex flex-wrap rounded-2xl border border-[#C9D6D4] bg-[#EFF5F3] p-1.5 gap-1"
        >
          <button
            ref={xrayTabRef}
            id="tab-wallet-xray"
            type="button"
            role="tab"
            tabIndex={activeTab === "xray" ? 0 : -1}
            aria-selected={activeTab === "xray"}
            aria-controls="panel-wallet-xray"
            onClick={() => selectTab("xray")}
            onKeyDown={handleTabKeyDown}
            className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-colors ${
              activeTab === "xray"
                ? "bg-[#0B2228] text-white shadow-sm"
                : "text-[#143D46] hover:bg-white/70"
            }`}
          >
            <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>1. Audit My Current Cards (Wallet X-Ray)</span>
          </button>

          <button
            ref={nextCardTabRef}
            id="tab-next-card"
            type="button"
            role="tab"
            tabIndex={activeTab === "next-card" ? 0 : -1}
            aria-selected={activeTab === "next-card"}
            aria-controls="panel-next-card"
            onClick={() => selectTab("next-card")}
            onKeyDown={handleTabKeyDown}
            className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-colors ${
              activeTab === "next-card"
                ? "bg-[#0B2228] text-white shadow-sm"
                : "text-[#143D46] hover:bg-white/70"
            }`}
          >
            <Calculator className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>2. Find My Next Card (Free Nights Math)</span>
          </button>
        </div>

        <p className="text-xs text-[#53676C]">
          Zero bank logins · Deterministic 2027 math
        </p>
      </div>

      {/* Anchor target for #points-calculator links */}
      <span id="points-calculator" className="block scroll-mt-28" />

      {/* Keep visited panels mounted under hidden so switching tabs preserves user inputs */}
      <div
        id="panel-wallet-xray"
        role="tabpanel"
        aria-labelledby="tab-wallet-xray"
        hidden={activeTab !== "xray"}
      >
        <WalletXRayAuditor
          isActive={activeTab === "xray"}
          onSwitchToNextCard={handleSwitchToNextCard}
        />
      </div>

      <div
        id="panel-next-card"
        role="tabpanel"
        aria-labelledby="tab-next-card"
        hidden={activeTab !== "next-card"}
      >
        {hasVisitedNextCard && (
          <HotelPointsCalculator
            variant="full"
            newsletterSource="landing"
            isActive={activeTab === "next-card"}
            preset={switchPreset}
          />
        )}
      </div>
    </div>
  );
}
