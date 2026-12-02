"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import {
  Share2,
  Twitter,
  Facebook,
  Linkedin,
  Link2,
  Check,
  Mail,
  MessageCircle,
} from "lucide-react";

interface ShareButtonsProps {
  url: string;
  title: string;
  description?: string;
  hashtags?: string[];
  className?: string;
  compact?: boolean;
}

export function ShareButtons({
  url,
  title,
  description = "",
  hashtags = ["Faroway", "TravelPlanning", "AI"],
  className = "",
  compact = false,
}: ShareButtonsProps) {
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  useEffect(
    () => () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    },
    [],
  );

  useEffect(() => {
    if (!showDropdown) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setShowDropdown(false);
        triggerRef.current?.focus();
      }
    };
    const onMouseDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        event.target instanceof Node &&
        !containerRef.current.contains(event.target)
      ) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onMouseDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onMouseDown);
    };
  }, [showDropdown]);

  const shareUrl = url;
  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(title);
  const encodedDescription = encodeURIComponent(description);
  const hashtagString = hashtags.join(",");

  const shareLinks = {
    twitter: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}&hashtags=${hashtagString}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
    whatsapp: `https://wa.me/?text=${encodedTitle}%20${encodedUrl}`,
    email: `mailto:?subject=${encodedTitle}&body=${encodedDescription}%0A%0A${encodedUrl}`,
  };

  const handleCopyLink = async () => {
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error("Clipboard unavailable");
      }
      await navigator.clipboard.writeText(shareUrl);
      setCopyFailed(false);
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
      setCopyFailed(true);
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title,
          text: description,
          url: shareUrl,
        });
      } catch {
        // User cancelled or share failed — no action needed
      }
    } else {
      setShowDropdown((open) => !open);
    }
  };

  const openShareWindow = (targetUrl: string) => {
    window.open(
      targetUrl,
      "_blank",
      "noopener,noreferrer,width=600,height=400,scrollbars=yes",
    );
    setShowDropdown(false);
  };

  if (compact) {
    return (
      <div ref={containerRef} className={`relative ${className}`}>
        <button
          ref={triggerRef}
          type="button"
          onClick={handleNativeShare}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
          aria-label="Share"
          aria-expanded={showDropdown}
          aria-controls={showDropdown ? menuId : undefined}
        >
          <Share2 className="w-5 h-5 text-slate-600" aria-hidden="true" />
        </button>

        {showDropdown && (
          <div
            id={menuId}
            className="absolute right-0 top-full mt-2 bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden z-50 min-w-[220px]"
          >
            <div className="p-2">
              <button
                type="button"
                onClick={() => openShareWindow(shareLinks.twitter)}
                className="w-full min-h-11 flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-50 transition-colors"
              >
                <Twitter
                  className="w-4 h-4 text-[#0369A1]"
                  aria-hidden="true"
                />
                <span className="text-sm text-slate-700">Twitter</span>
              </button>
              <button
                type="button"
                onClick={() => openShareWindow(shareLinks.facebook)}
                className="w-full min-h-11 flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-50 transition-colors"
              >
                <Facebook
                  className="w-4 h-4 text-[#1877F2]"
                  aria-hidden="true"
                />
                <span className="text-sm text-slate-700">Facebook</span>
              </button>
              <button
                type="button"
                onClick={() => openShareWindow(shareLinks.linkedin)}
                className="w-full min-h-11 flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-50 transition-colors"
              >
                <Linkedin
                  className="w-4 h-4 text-[#0A66C2]"
                  aria-hidden="true"
                />
                <span className="text-sm text-slate-700">LinkedIn</span>
              </button>
              <button
                type="button"
                onClick={() => openShareWindow(shareLinks.whatsapp)}
                className="w-full min-h-11 flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-50 transition-colors"
              >
                <MessageCircle
                  className="w-4 h-4 text-[#15803D]"
                  aria-hidden="true"
                />
                <span className="text-sm text-slate-700">WhatsApp</span>
              </button>
              <a
                href={shareLinks.email}
                className="w-full min-h-11 flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-50 transition-colors"
              >
                <Mail className="w-4 h-4 text-slate-600" aria-hidden="true" />
                <span className="text-sm text-slate-700">Email</span>
              </a>
              <hr className="my-2 border-slate-100" />
              <button
                type="button"
                onClick={handleCopyLink}
                className="w-full min-h-11 flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-50 transition-colors"
              >
                {copied ? (
                  <>
                    <Check
                      className="w-4 h-4 text-emerald-700"
                      aria-hidden="true"
                    />
                    <span className="text-sm text-emerald-700">Copied!</span>
                  </>
                ) : (
                  <>
                    <Link2
                      className="w-4 h-4 text-slate-600"
                      aria-hidden="true"
                    />
                    <span className="text-sm text-slate-700">Copy Link</span>
                  </>
                )}
              </button>
              {copyFailed && (
                <div role="alert" className="mt-2 space-y-1.5 px-2 pb-1">
                  <p className="text-xs text-red-700">
                    Could not copy automatically. Copy the link below:
                  </p>
                  <input
                    type="text"
                    readOnly
                    value={shareUrl}
                    aria-label="Share URL"
                    onFocus={(event) => event.currentTarget.select()}
                    className="w-full rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-base sm:text-xs text-slate-800"
                  />
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="text-sm text-slate-600 mr-1">Share:</span>

        <button
          type="button"
          onClick={() => openShareWindow(shareLinks.twitter)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#0369A1] text-white hover:bg-[#075985] transition-colors"
          aria-label="Share on Twitter"
        >
          <Twitter className="w-4 h-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => openShareWindow(shareLinks.facebook)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#1877F2] text-white hover:bg-[#166fe5] transition-colors"
          aria-label="Share on Facebook"
        >
          <Facebook className="w-4 h-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => openShareWindow(shareLinks.linkedin)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#0A66C2] text-white hover:bg-[#095196] transition-colors"
          aria-label="Share on LinkedIn"
        >
          <Linkedin className="w-4 h-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => openShareWindow(shareLinks.whatsapp)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#15803D] text-white hover:bg-[#166534] transition-colors"
          aria-label="Share on WhatsApp"
        >
          <MessageCircle className="w-4 h-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={handleCopyLink}
          className={`inline-flex h-11 w-11 items-center justify-center rounded-full transition-all ${
            copied
              ? "bg-emerald-700 text-white"
              : "bg-slate-100 text-slate-700 hover:bg-slate-200"
          }`}
          aria-label={copied ? "Link copied" : "Copy link"}
        >
          {copied ? (
            <Check className="w-4 h-4" aria-hidden="true" />
          ) : (
            <Link2 className="w-4 h-4" aria-hidden="true" />
          )}
        </button>
        <span role="status" className="sr-only">
          {copied ? "Link copied to clipboard" : ""}
        </span>
      </div>
      {copyFailed && (
        <div role="alert" className="max-w-sm space-y-1.5">
          <p className="text-xs text-red-700">
            Could not copy automatically. Copy the link below:
          </p>
          <input
            type="text"
            readOnly
            value={shareUrl}
            aria-label="Share URL"
            onFocus={(event) => event.currentTarget.select()}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base sm:text-xs text-slate-800"
          />
        </div>
      )}
    </div>
  );
}
