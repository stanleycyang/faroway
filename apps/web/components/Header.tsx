"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Calculator, Menu, X } from "lucide-react";
import { Logo } from "./Logo";
import { useUser } from "@/hooks/useUser";

const NAV_ITEMS = [
  { label: "Wallet X-Ray", href: "/#wallet-xray" },
  { label: "Card Calculator", href: "/calculator" },
  { label: "Bonus Radar", href: "/#bonus-radar" },
  { label: "Card Guides", href: "/blog/category/money" },
  { label: "Blog", href: "/blog" },
];

export function Header() {
  const { user, loading: authLoading } = useUser();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 16);
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const closeOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) setMobileMenuOpen(false);
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
        toggleRef.current?.focus();
        return;
      }
      if (event.key === "Tab") {
        const menuItems = Array.from(
          menuRef.current?.querySelectorAll?.<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ) ?? [],
        );
        const focusables = [
          ...(toggleRef.current ? [toggleRef.current] : []),
          ...menuItems,
        ];
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement as HTMLElement | null;
        if (event.shiftKey) {
          if (!active || active === first || !focusables.includes(active)) {
            event.preventDefault();
            last.focus();
          }
        } else if (!active || active === last || !focusables.includes(active)) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    const onOutsidePointer = (event: Event) => {
      if (
        navRef.current &&
        event.target instanceof Node &&
        !navRef.current.contains(event.target)
      ) {
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onOutsidePointer);
    document.addEventListener("mousedown", onOutsidePointer);
    menuRef.current?.querySelector?.("a")?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onOutsidePointer);
      document.removeEventListener("mousedown", onOutsidePointer);
    };
  }, [mobileMenuOpen]);

  const closeMenu = () => setMobileMenuOpen(false);

  return (
    <header>
      <nav
        ref={navRef}
        aria-label="Main"
        className={`fixed top-0 left-0 right-0 z-50 pt-[env(safe-area-inset-top)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] transition-all duration-300 ${
          isScrolled
            ? "bg-[#FAF8F3]/95 backdrop-blur-2xl border-b border-[#C9D6D4]/80 shadow-xs"
            : "bg-[#FAF8F3]/85 backdrop-blur-md border-b border-[#DCE5E3]/70"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-2 h-16 lg:h-[4.5rem]">
            <Logo size="sm" variant="dark" className="shrink-0" />

            <div className="hidden lg:flex items-center gap-0.5 xl:gap-1">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="inline-flex min-h-11 items-center px-3 xl:px-3.5 rounded-full text-sm font-medium text-[#374B50] hover:text-[#0B2228] hover:bg-[#0B2228]/[0.05] transition-colors whitespace-nowrap"
                >
                  {item.label}
                </Link>
              ))}
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {/* Full-document <a> navigations isolate /auth/* and /dashboard under strict CSP */}
              {!authLoading && user ? (
                <a
                  href="/dashboard"
                  className="hidden md:inline-flex min-h-11 items-center rounded-full px-3 text-sm font-semibold text-[#143D46] hover:bg-[#0B2228]/[0.05] whitespace-nowrap"
                >
                  My trips
                </a>
              ) : (
                <a
                  href="/auth/login"
                  className="hidden md:inline-flex min-h-11 items-center rounded-full px-3 text-sm font-medium text-[#374B50] hover:text-[#0B2228] hover:bg-[#0B2228]/[0.05] whitespace-nowrap"
                >
                  Sign in
                </a>
              )}

              <Link
                href="/#wallet-xray"
                className="inline-flex min-h-11 items-center gap-1.5 bg-[#0B2228] hover:bg-[#143D46] text-[#FFF5EE] px-2.5 min-[360px]:px-3 sm:px-4 xl:px-5 py-2 rounded-full text-xs sm:text-sm font-semibold shadow-sm transition-colors whitespace-nowrap"
              >
                <Calculator
                  className="hidden min-[360px]:block w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0"
                  aria-hidden="true"
                />
                <span className="xl:hidden">Audit Cards</span>
                <span className="hidden xl:inline">Audit My Cards</span>
              </Link>

              <button
                ref={toggleRef}
                type="button"
                onClick={() => setMobileMenuOpen((open) => !open)}
                className="lg:hidden inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-[#143D46] hover:bg-[#0B2228]/[0.06] transition-colors"
                aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-nav"
              >
                {mobileMenuOpen ? (
                  <X className="w-5 h-5" aria-hidden="true" />
                ) : (
                  <Menu className="w-5 h-5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {mobileMenuOpen && (
            <div
              id="mobile-nav"
              ref={menuRef}
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation"
              className="lg:hidden border-t border-[#C9D6D4] bg-[#FAF8F3] pb-[max(1.25rem,env(safe-area-inset-bottom))] max-h-[calc(100dvh-4rem-env(safe-area-inset-top))] overflow-y-auto overscroll-contain"
            >
              <div className="flex flex-col gap-1 pt-2">
                {NAV_ITEMS.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={closeMenu}
                    className="flex min-h-11 items-center px-4 rounded-xl text-sm font-medium text-[#182B31] hover:bg-[#0B2228]/[0.06]"
                  >
                    {item.label}
                  </Link>
                ))}
                <Link
                  href="/disclosure"
                  onClick={closeMenu}
                  className="flex min-h-11 items-center px-4 rounded-xl text-sm font-medium text-[#53676C] hover:bg-[#0B2228]/[0.06]"
                >
                  Advertiser Disclosure
                </Link>
                {!(!authLoading && user) ? (
                  <a
                    href="/auth/login"
                    onClick={closeMenu}
                    className="flex min-h-11 items-center px-4 rounded-xl text-sm font-semibold text-[#143D46] hover:bg-[#0B2228]/[0.06]"
                  >
                    Sign in
                  </a>
                ) : (
                  <a
                    href="/dashboard"
                    onClick={closeMenu}
                    className="flex min-h-11 items-center px-4 rounded-xl text-sm font-semibold text-[#143D46] hover:bg-[#0B2228]/[0.06]"
                  >
                    My trips
                  </a>
                )}
                <Link
                  href="/#wallet-xray"
                  onClick={closeMenu}
                  className="mx-3 mt-2 inline-flex min-h-11 items-center justify-center gap-2 bg-primary-700 hover:bg-primary-800 text-white px-5 py-2.5 rounded-full text-sm font-semibold shadow-sm"
                >
                  <Calculator className="w-4 h-4" aria-hidden="true" />
                  Audit My Cards
                </Link>
              </div>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}
