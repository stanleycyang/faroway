"use client";

import React, { useEffect, useRef, useState } from "react";
import { Calculator, ShieldCheck } from "lucide-react";
import { WalletXRayAuditor } from "./WalletXRayAuditor";
import { HotelPointsCalculator } from "./HotelPointsCalculator";

type WorkbenchTab = "xray" | "next-card";

const TAB_ORDER: readonly WorkbenchTab[] = ["xray", "next-card"];

export function CardCFOWorkbench() {
  const [activeTab, setActiveTab] = useState<WorkbenchTab>("xray");
  const xrayTabRef = useRef<HTMLButtonElement>(null);
  const nextCardTabRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const syncFromHash = () => {
      if (window.location.hash === "#points-calculator") {
        setActiveTab("next-card");
      } else if (window.location.hash === "#wallet-xray") {
        setActiveTab("xray");
      }
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, []);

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
      setActiveTab(nextTab);
      focusTab(nextTab);
    }
  };

  const handleSwitchToNextCard = () => {
    setActiveTab("next-card");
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
            onClick={() => setActiveTab("xray")}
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
            onClick={() => setActiveTab("next-card")}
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

      <div
        id="panel-wallet-xray"
        role="tabpanel"
        aria-labelledby="tab-wallet-xray"
        hidden={activeTab !== "xray"}
      >
        {activeTab === "xray" && (
          <WalletXRayAuditor onSwitchToNextCard={handleSwitchToNextCard} />
        )}
      </div>

      <div
        id="panel-next-card"
        role="tabpanel"
        aria-labelledby="tab-next-card"
        hidden={activeTab !== "next-card"}
      >
        {activeTab === "next-card" && (
          <HotelPointsCalculator variant="full" newsletterSource="landing" />
        )}
      </div>
    </div>
  );
}
