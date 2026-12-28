import Link from "next/link";
import { MapPin, Home, Search } from "lucide-react";
import { GoBackButton } from "@/components/GoBackButton";

export default function NotFound() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="min-h-screen bg-[#FAF8F3] flex items-center justify-center p-4"
    >
      <div className="max-w-lg w-full text-center">
        {/* Animated Map Pin */}
        <div className="relative mb-8">
          <div className="w-32 h-32 mx-auto bg-white rounded-full shadow-lg flex items-center justify-center">
            <MapPin
              className="w-16 h-16 text-primary-700 animate-bounce"
              aria-hidden="true"
            />
          </div>
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-20 h-4 bg-black/10 rounded-full blur-md" />
        </div>

        {/* Error Message */}
        <h1 className="font-editorial text-6xl font-bold text-slate-900 mb-4">
          404
        </h1>
        <h2 className="font-editorial text-2xl font-semibold text-slate-800 mb-3">
          Looks like you&apos;re lost!
        </h2>
        <p className="text-slate-600 mb-8 max-w-md mx-auto">
          We couldn&apos;t find that page. Jump back to our Wallet X-Ray, 2027
          points calculator, or browse our curated guides below.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center justify-center gap-2 px-6 py-3 bg-primary-700 text-white rounded-full font-semibold hover:bg-primary-800 transition-all shadow-lg shadow-primary-900/20 hover:shadow-xl"
          >
            <Home className="w-5 h-5" aria-hidden="true" />
            Back to Home
          </Link>
          <Link
            href="/calculator"
            className="inline-flex min-h-11 items-center justify-center gap-2 px-6 py-3 bg-white text-slate-700 rounded-full font-semibold border border-slate-300 hover:border-primary-700 hover:text-primary-700 transition-all"
          >
            <Search className="w-5 h-5" aria-hidden="true" />
            Card Calculator
          </Link>
        </div>

        {/* Go Back Link */}
        <GoBackButton />

        {/* Popular Guides Suggestion */}
        <div className="mt-12 pt-8 border-t border-slate-200">
          <p className="text-sm text-slate-600 mb-4">
            Popular destinations &amp; guides to explore:
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {[
              { label: "Tokyo", href: "/destinations/tokyo" },
              { label: "Paris", href: "/destinations/paris" },
              { label: "Bali", href: "/destinations/bali" },
              { label: "Card Guides", href: "/blog/category/money" },
              { label: "Bonus Radar", href: "/#bonus-radar" },
            ].map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="inline-flex min-h-11 items-center px-4 py-2 bg-white rounded-full text-sm text-slate-700 hover:text-primary-700 hover:border-primary-700 border border-slate-200 transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
