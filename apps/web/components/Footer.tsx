import React from "react";
import Link from "next/link";
import { AFFILIATE_DISCLOSURE_FULL } from "@faroway/constants";
import { Logo } from "./Logo";
import { AppStoreButtons } from "./AppStoreButtons";

export function Footer() {
  return (
    <footer className="bg-[#0E2C33] border-t border-white/10 text-white py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {/* Brand */}
          <div>
            <div className="mb-4">
              <Logo size="md" variant="light" asLink={true} />
            </div>
            <p className="text-[#EFF5F3]/80 text-sm mb-4 leading-relaxed">
              AI-powered travel planning with day-by-day itineraries and partner
              options from one place.
            </p>
            <AppStoreButtons />
          </div>

          {/* Product */}
          <div>
            <h2 className="font-semibold mb-4 text-[#FFF5EE]">Product</h2>
            <ul className="space-y-2.5 text-sm text-[#EFF5F3]/80">
              <li>
                <Link
                  href="/destinations"
                  prefetch={false}
                  className="hover:text-white transition-colors"
                >
                  Destinations
                </Link>
              </li>
              <li>
                <Link
                  href="/tools"
                  prefetch={false}
                  className="hover:text-white transition-colors"
                >
                  Travel Tools
                </Link>
              </li>
              <li>
                <Link
                  href="/tools/travel-quiz"
                  prefetch={false}
                  className="hover:text-white transition-colors"
                >
                  Destination Quiz
                </Link>
              </li>
              <li>
                <Link
                  href="/tools/packing-list"
                  prefetch={false}
                  className="hover:text-white transition-colors"
                >
                  Packing List
                </Link>
              </li>
              <li>
                <Link
                  href="/tools/trip-cost"
                  prefetch={false}
                  className="hover:text-white transition-colors"
                >
                  Cost Estimator
                </Link>
              </li>
              <li>
                <Link
                  href="/tools/visa-checker"
                  prefetch={false}
                  className="hover:text-white transition-colors"
                >
                  Visa Checker
                </Link>
              </li>
              <li>
                <Link
                  href="/create"
                  prefetch={false}
                  className="hover:text-white transition-colors"
                >
                  Start Planning
                </Link>
              </li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h2 className="font-semibold mb-4 text-[#FFF5EE]">Company</h2>
            <ul className="space-y-2.5 text-sm text-[#EFF5F3]/80">
              <li>
                <Link
                  href="/about"
                  prefetch={false}
                  className="hover:text-white transition-colors"
                >
                  About
                </Link>
              </li>
              <li>
                <Link
                  href="/blog"
                  prefetch={false}
                  className="hover:text-white transition-colors"
                >
                  Blog
                </Link>
              </li>
              <li>
                <Link
                  href="/blog/guides"
                  prefetch={false}
                  className="hover:text-white transition-colors"
                >
                  Travel Guides
                </Link>
              </li>
              <li>
                <Link
                  href="/support"
                  prefetch={false}
                  className="hover:text-white transition-colors"
                >
                  Support
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h2 className="font-semibold mb-4 text-[#FFF5EE]">Legal</h2>
            <ul className="space-y-2.5 text-sm text-[#EFF5F3]/80">
              <li>
                <Link
                  href="/privacy"
                  prefetch={false}
                  className="hover:text-white transition-colors"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  prefetch={false}
                  className="hover:text-white transition-colors"
                >
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-white/10 pt-8 flex flex-col gap-4">
          <p className="text-[#EFF5F3]/85 text-xs leading-relaxed">
            {AFFILIATE_DISCLOSURE_FULL}
          </p>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <p className="text-[#EFF5F3]/80 text-sm">
              © {new Date().getFullYear()} Faroway. All rights reserved.
            </p>
            <div className="flex gap-6 text-sm text-[#EFF5F3]/80">
              <Link
                href="/support"
                prefetch={false}
                className="hover:text-white transition-colors"
              >
                Support
              </Link>
              <Link
                href="/privacy"
                prefetch={false}
                className="hover:text-white transition-colors"
              >
                Privacy
              </Link>
              <Link
                href="/terms"
                prefetch={false}
                className="hover:text-white transition-colors"
              >
                Terms
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
