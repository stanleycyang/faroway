"use client";

import { useRef, useState } from "react";
import { Camera, X } from "lucide-react";
import { compressImageToDataUrl } from "@/lib/tools/world-map/photo";

interface Props {
  value?: string;
  onChange: (dataUrl: string | undefined) => void;
}

export function PhotoUpload({ value, onChange }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const dataUrl = await compressImageToDataUrl(file);
      try {
        onChange(dataUrl);
      } catch (writeErr) {
        // Likely QuotaExceededError from localStorage once zustand persists.
        const msg =
          writeErr instanceof DOMException &&
          writeErr.name === "QuotaExceededError"
            ? "Browser storage is full — try removing a few photos first."
            : "Couldn't save the photo.";
        setError(msg);
      }
    } catch (err) {
      console.error("Photo compression failed", err);
      setError(
        err instanceof Error && err.message
          ? err.message
          : "Couldn't process that image.",
      );
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  if (value) {
    return (
      <div className="relative rounded-xl overflow-hidden ring-1 ring-slate-200/70 group">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={value} alt="Cover" className="w-full h-40 object-cover" />
        <button
          type="button"
          onClick={() => onChange(undefined)}
          className="absolute top-2 right-2 w-11 h-11 rounded-full bg-slate-900/80 text-white flex items-center justify-center hover:bg-slate-900 transition-colors"
          aria-label="Remove photo"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <label
        className={`relative flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-[#FAF8F3] hover:bg-[#EFF5F3] hover:border-primary-700/60 focus-within:ring-2 focus-within:ring-primary-700 focus-within:ring-offset-2 transition-colors py-8 cursor-pointer ${
          busy ? "opacity-60 pointer-events-none" : ""
        }`}
      >
        <Camera className="w-6 h-6 text-slate-600" aria-hidden="true" />
        <span className="text-sm text-slate-700 font-medium">
          {busy ? "Compressing…" : "Click to upload photo"}
        </span>
        <span className="text-xs text-slate-600">
          JPEG/PNG · auto-compressed to ~120KB
        </span>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error ? "photo-upload-error" : undefined}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          onChange={handleFile}
        />
      </label>
      {error && (
        <div
          id="photo-upload-error"
          role="alert"
          className="text-xs text-red-700 bg-red-50 rounded-lg px-3 py-2"
        >
          {error}
        </div>
      )}
    </div>
  );
}
