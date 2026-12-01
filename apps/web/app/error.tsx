"use client";

import { useEffect, useRef } from "react";
import * as Sentry from "@sentry/nextjs";
import Link from "next/link";
import { useRetrySegment } from "@/hooks/useRetrySegment";
import { AlertTriangle, RefreshCw, Home, MessageCircle } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  const { retry, retrying } = useRetrySegment(reset);
  useEffect(() => {
    heading.current?.focus();
    Sentry.captureException(error);
    console.error("Application error:", error);
  }, [error]);

  return (
    <main className="min-h-screen bg-[#FAF8F3] flex items-center justify-center p-4">
      <div className="max-w-lg w-full text-center">
        {/* Error Icon */}
        <div className="relative mb-8">
          <div className="w-32 h-32 mx-auto bg-white rounded-full shadow-lg flex items-center justify-center">
            <AlertTriangle className="w-16 h-16 text-red-500" />
          </div>
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-20 h-4 bg-black/10 rounded-full blur-md" />
        </div>

        {/* Error Message */}
        <h1
          ref={heading}
          tabIndex={-1}
          className="font-editorial text-3xl text-gray-900 mb-4 outline-none"
        >
          This page couldn’t load
        </h1>
        <p className="text-gray-600 mb-2">
          We hit some turbulence while loading this page.
        </p>
        <p className="text-gray-500 text-sm mb-8">
          Try loading the page again. If this happened while saving a change,
          check your saved trip before submitting it again.
        </p>

        {/* Error Details (only in development) */}
        {process.env.NODE_ENV === "development" && (
          <div className="mb-8 p-4 bg-red-50 border border-red-200 rounded-xl text-left">
            <p className="text-sm text-red-800 font-mono break-all">
              {error.message}
            </p>
            {error.digest && (
              <p className="text-xs text-red-600 mt-2">
                Error ID: {error.digest}
              </p>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            type="button"
            onClick={retry}
            disabled={retrying}
            aria-busy={retrying}
            className="inline-flex min-h-11 items-center justify-center gap-2 px-6 py-3 bg-primary-700 text-white rounded-full font-semibold hover:bg-primary-800 transition-all shadow-lg shadow-primary-900/20 hover:shadow-xl disabled:opacity-60"
          >
            <RefreshCw
              className={`w-5 h-5 ${retrying ? "animate-spin motion-reduce:animate-none" : ""}`}
              aria-hidden="true"
            />
            {retrying ? "Trying again…" : "Try again"}
          </button>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center justify-center gap-2 px-6 py-3 bg-white text-slate-700 rounded-full font-semibold border border-slate-300 hover:border-primary-700 hover:text-primary-700 transition-all"
          >
            <Home className="w-5 h-5" aria-hidden="true" />
            Back to Home
          </Link>
        </div>

        {/* Help Link */}
        <div className="mt-8 pt-6 border-t border-slate-200">
          <p className="text-sm text-slate-600 mb-2">Still having issues?</p>
          <a
            href="mailto:support@faroway.ai"
            className="inline-flex items-center gap-2 text-primary-700 hover:text-primary-800 font-medium transition-colors"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            Contact Support
          </a>
        </div>
      </div>
    </main>
  );
}
