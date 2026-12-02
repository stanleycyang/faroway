"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { validateRedirectUrl } from "@/lib/security/validate-redirect";
import { useHydrated } from "@/hooks/useHydrated";
import { ArrowLeft, Mail, Check } from "lucide-react";
import { Logo } from "@/components/Logo";
import { AuthRequestTimeoutError } from "@/lib/auth/request-deadline";
import { requestPasswordReset } from "@/lib/auth/password-reset";

const FORGOT_PASSWORD_ERRORS: Record<string, string> = {
  reset_link_expired:
    "Your password reset link has expired or was already used. Enter your email below to request a new one.",
};

function ForgotPasswordContent() {
  const searchParams = useSearchParams() ?? new URLSearchParams();
  const redirectTo = validateRedirectUrl(searchParams.get("redirectTo"));
  const urlErrorCode = searchParams.get("error");
  const initialUrlError = urlErrorCode
    ? (FORGOT_PASSWORD_ERRORS[urlErrorCode] ?? "")
    : "";
  const returnQuery =
    redirectTo === "/dashboard"
      ? ""
      : `?redirectTo=${encodeURIComponent(redirectTo)}`;
  const hydrated = useHydrated();
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [error, setError] = useState(initialUrlError);
  const [submittedEmail, setSubmittedEmail] = useState("");
  const submittingRef = useRef(false);
  const successHeadingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (emailSent) successHeadingRef.current?.focus();
  }, [emailSent]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;
    submittingRef.current = true;
    const address = email.trim();
    setSubmittedEmail(address);
    setIsLoading(true);
    setError("");

    try {
      const { error: resetError } = await requestPasswordReset(
        address,
        redirectTo,
      );
      if (resetError) throw resetError;

      setEmailSent(true);
    } catch (err) {
      setError(
        err instanceof AuthRequestTimeoutError
          ? "We couldn’t confirm whether your reset email was sent. Check your inbox before trying again."
          : err instanceof Error
            ? err.message
            : "Couldn’t request a reset link. Please try again.",
      );
    } finally {
      submittingRef.current = false;
      setIsLoading(false);
    }
  };

  if (emailSent) {
    return (
      <main
        id="main-content"
        tabIndex={-1}
        className="min-h-screen flex items-center justify-center bg-paper px-4 py-12"
      >
        <div className="w-full max-w-md text-center">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-emerald-100 flex items-center justify-center">
            <Check className="w-10 h-10 text-emerald-700" aria-hidden="true" />
          </div>

          <h1
            ref={successHeadingRef}
            tabIndex={-1}
            className="font-editorial text-3xl text-slate-900 mb-3 outline-none"
          >
            Check your email
          </h1>
          <p className="text-gray-600 mb-8">
            If an account uses <strong>{submittedEmail}</strong>, you’ll receive
            a password reset link. Open the link in that email to choose a new
            password.
          </p>

          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6 text-left">
            <p className="text-sm text-blue-800">
              <strong>Didn&apos;t receive the email?</strong> Check your spam
              folder or wait a few minutes and try again.
            </p>
          </div>

          <div className="flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setEmailSent(false);
                setError("");
              }}
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
            >
              Try a different email
            </button>
            <Link
              href={`/auth/login${returnQuery}`}
              className="inline-flex min-h-11 items-center gap-2 text-slate-700 hover:text-slate-900 font-medium transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Back to sign in
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="min-h-screen flex items-center justify-center bg-paper px-4 py-12"
    >
      <div className="w-full max-w-md">
        {/* Back Button */}
        <Link
          href={`/auth/login${returnQuery}`}
          className="inline-flex min-h-11 items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to sign in
        </Link>

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <Logo size="lg" variant="dark" />
          </div>
          <h1 className="mt-6 font-editorial text-3xl text-slate-900">
            Reset your password
          </h1>
          <p className="mt-2 text-gray-600">
            Enter your email and we&apos;ll send you a reset link
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div
            id="forgot-password-error"
            role="alert"
            className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm"
          >
            {error}
          </div>
        )}

        {/* Form */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Email address
              </label>
              <div className="relative">
                <Mail
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-600"
                  aria-hidden="true"
                />
                <input
                  id="email"
                  type="email"
                  inputMode="email"
                  enterKeyHint="send"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  autoComplete="email"
                  disabled={!hydrated || isLoading}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  aria-invalid={Boolean(error) || undefined}
                  aria-describedby={error ? "forgot-password-error" : undefined}
                  placeholder="you@example.com"
                  className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-base text-gray-900 placeholder-slate-500 outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={!hydrated || isLoading || !email}
              className="w-full py-3 bg-slate-900 hover:bg-slate-800 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-xl font-semibold transition-colors shadow-sm"
            >
              {isLoading ? "Sending..." : "Send reset link"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-600">
            Remember your password?{" "}
            <Link
              href={`/auth/login${returnQuery}`}
              className="font-semibold text-slate-700 hover:text-slate-900 transition-colors"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}

export default function ForgotPasswordPage() {
  return (
    <Suspense
      fallback={
        <div
          role="status"
          className="min-h-screen flex items-center justify-center"
        >
          Loading password recovery…
        </div>
      }
    >
      <ForgotPasswordContent />
    </Suspense>
  );
}
