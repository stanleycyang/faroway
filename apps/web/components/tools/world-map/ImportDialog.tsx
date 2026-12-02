"use client";

import { useRef, useState } from "react";
import { Upload, X } from "lucide-react";
import { useModalFocusTrap } from "@/hooks/useModalFocusTrap";
import {
  migrateAndSanitize,
  migrateAndSanitizeProfile,
} from "@/lib/tools/world-map/migrations";
import { useWorldMapStore } from "@/lib/tools/world-map/store";
import type { AppState, Profile } from "@/lib/tools/world-map/types";

interface Props {
  open: boolean;
  onClose: () => void;
}

type Parsed =
  | { kind: "state"; state: AppState }
  | { kind: "profile"; profile: Profile };

export function parseImportPayload(json: unknown): Parsed | null {
  if (!json || typeof json !== "object" || Array.isArray(json)) return null;
  const obj = json as Record<string, unknown>;
  if (Array.isArray(obj.profiles) && typeof obj.activeProfileId === "string") {
    const sanitized = migrateAndSanitize(obj);
    if (obj.profiles.length > 0 && sanitized.profiles.length === 0) {
      return null;
    }
    return { kind: "state", state: sanitized };
  }
  if (
    typeof obj.id === "string" &&
    obj.visits &&
    typeof obj.visits === "object" &&
    !Array.isArray(obj.visits)
  ) {
    const sanitized = migrateAndSanitizeProfile(obj);
    if (!sanitized) return null;
    return { kind: "profile", profile: sanitized };
  }
  return null;
}

export function ImportDialog({ open, onClose }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const [parsed, setParsed] = useState<Parsed | null>(null);
  const [error, setError] = useState<string | null>(null);
  const mergeProfile = useWorldMapStore((s) => s.mergeProfile);
  const mergeProfiles = useWorldMapStore((s) => s.mergeProfiles);
  const replaceAll = useWorldMapStore((s) => s.replaceAll);

  useModalFocusTrap({ open, dialogRef, onClose });

  function reset() {
    setParsed(null);
    setError(null);
    if (fileRef.current) fileRef.current.value = "";
  }

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const json = JSON.parse(text);
      const validated = parseImportPayload(json);
      if (!validated) {
        setError("This doesn't look like a valid backup file.");
        setParsed(null);
        return;
      }
      setParsed(validated);
      setError(null);
    } catch (err) {
      console.error(err);
      setError("Couldn't parse that file.");
      setParsed(null);
    }
  }

  function doImport(mode: "merge" | "replace") {
    if (!parsed) return;
    if (mode === "replace") {
      const message =
        parsed.kind === "state"
          ? "Replace everything on this device? This will permanently overwrite all existing profiles and pins."
          : "Replace the current profile's pins with this backup? Existing pins in this profile will be overwritten.";
      if (typeof window !== "undefined" && !window.confirm(message)) {
        return;
      }
    }
    if (parsed.kind === "state") {
      if (mode === "replace") {
        replaceAll(parsed.state);
      } else {
        // Merge every incoming profile — overlapping IDs merge visits, new IDs
        // are added as additional profiles.
        mergeProfiles(parsed.state.profiles, "merge");
      }
    } else {
      mergeProfile(parsed.profile, mode);
    }
    reset();
    onClose();
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm animate-fade-in p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          reset();
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="import-backup-title"
        tabIndex={-1}
        className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden animate-slide-up outline-none"
      >
        <div className="flex items-center justify-between px-6 pt-5 pb-3 border-b border-slate-100">
          <h2
            id="import-backup-title"
            className="text-lg font-bold text-slate-900 font-editorial"
          >
            Restore from backup
          </h2>
          <button
            type="button"
            onClick={() => {
              reset();
              onClose();
            }}
            className="w-11 h-11 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-600"
            aria-label="Close"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <label className="relative flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-[#FAF8F3] hover:bg-[#EFF5F3] hover:border-primary-700/60 focus-within:ring-2 focus-within:ring-primary-700 focus-within:ring-offset-2 transition-colors py-8 cursor-pointer">
            <Upload className="w-6 h-6 text-slate-600" aria-hidden="true" />
            <span className="text-sm text-slate-700 font-medium">
              Choose a JSON backup file
            </span>
            <span className="text-xs text-slate-600">
              Previously exported from this page
            </span>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              aria-invalid={Boolean(error) || undefined}
              aria-describedby={error ? "import-backup-error" : undefined}
              onChange={handleFile}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
          </label>

          {error && (
            <div
              id="import-backup-error"
              role="alert"
              className="text-sm text-red-700 bg-red-50 rounded-lg px-3 py-2"
            >
              {error}
            </div>
          )}

          {parsed && (
            <div className="space-y-3">
              <div className="rounded-xl bg-emerald-50 ring-1 ring-emerald-200 p-3 text-sm text-emerald-800">
                {parsed.kind === "state" ? (
                  <>
                    Backup contains {parsed.state.profiles.length}{" "}
                    {parsed.state.profiles.length === 1
                      ? "profile"
                      : "profiles"}
                    .
                  </>
                ) : (
                  <>
                    Profile &ldquo;{parsed.profile.name}&rdquo; ·{" "}
                    {Object.keys(parsed.profile.visits).length} countries.
                  </>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => doImport("merge")}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#143D46] text-white text-sm font-semibold hover:bg-[#0E2C33] transition-colors"
                >
                  Merge into current
                </button>
                <button
                  type="button"
                  onClick={() => doImport("replace")}
                  className="w-full py-2.5 px-4 rounded-xl ring-1 ring-red-200 text-red-700 bg-red-50/50 text-sm font-semibold hover:bg-red-50 transition-colors"
                >
                  {parsed.kind === "state"
                    ? "Replace everything on this device"
                    : "Replace current profile"}
                </button>
              </div>
              <p className="text-xs text-slate-600 text-center">
                {parsed.kind === "state"
                  ? "Merge keeps existing pins where they overlap · Replace deletes all profiles on this device"
                  : "Merge keeps existing pins where they overlap · Replace overwrites the current profile"}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
