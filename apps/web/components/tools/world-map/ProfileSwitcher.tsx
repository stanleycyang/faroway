"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Globe2, Pencil, Plus, Trash2 } from "lucide-react";
import { useWorldMapStore } from "@/lib/tools/world-map/store";

export function ProfileSwitcher() {
  const profiles = useWorldMapStore((s) => s.profiles);
  const activeId = useWorldMapStore((s) => s.activeProfileId);
  const createProfile = useWorldMapStore((s) => s.createProfile);
  const switchProfile = useWorldMapStore((s) => s.switchProfile);
  const renameProfile = useWorldMapStore((s) => s.renameProfile);
  const deleteProfile = useWorldMapStore((s) => s.deleteProfile);

  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const active = profiles.find((p) => p.id === activeId);

  useEffect(() => {
    if (!open) return;
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node))
        setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      if (editingId) return;
      e.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
    }
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, editingId]);

  if (!active) return null;

  return (
    <div className="relative" ref={ref}>
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls={open ? "world-map-profile-menu" : undefined}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex min-h-11 items-center gap-2 bg-white ring-1 ring-slate-200 hover:ring-slate-300 text-slate-700 px-3.5 py-2 rounded-full text-sm font-semibold transition-all"
      >
        <Globe2
          className="w-4 h-4 text-[#143D46] shrink-0"
          aria-hidden="true"
        />
        <span className="max-w-[120px] truncate">{active.name}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          id="world-map-profile-menu"
          className="absolute left-0 sm:left-auto sm:right-0 top-full mt-2 w-[min(16rem,calc(100vw-2rem))] bg-white rounded-2xl shadow-xl ring-1 ring-slate-200/70 overflow-hidden z-40 animate-fade-in"
        >
          <div className="px-4 py-2 text-[10px] uppercase tracking-wider text-slate-600 font-semibold">
            Profiles
          </div>
          {profiles.map((p) => {
            const isActive = p.id === activeId;
            const isEditing = editingId === p.id;
            return (
              <div
                key={p.id}
                className={`flex items-center gap-1 px-3 py-1 ${
                  isActive ? "bg-primary-50" : "hover:bg-slate-50"
                } transition-colors`}
              >
                {isEditing ? (
                  <div className="flex items-center gap-2 flex-1 min-w-0 py-1">
                    <Globe2
                      className="w-4 h-4 text-[#143D46] shrink-0"
                      aria-hidden="true"
                    />
                    <input
                      autoFocus
                      aria-label={`Rename ${p.name} profile`}
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      onBlur={() => {
                        renameProfile(p.id, editName);
                        setEditingId(null);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          renameProfile(p.id, editName);
                          setEditingId(null);
                        }
                        if (e.key === "Escape") {
                          e.stopPropagation();
                          setEditingId(null);
                        }
                      }}
                      className="flex-1 min-w-0 text-base sm:text-sm bg-white ring-1 ring-primary-700/40 rounded px-2 py-1"
                    />
                  </div>
                ) : (
                  <button
                    type="button"
                    aria-current={isActive ? "true" : undefined}
                    onClick={() => {
                      switchProfile(p.id);
                      setOpen(false);
                    }}
                    className="flex min-h-11 items-center gap-2 flex-1 min-w-0 text-left"
                  >
                    <Globe2
                      className="w-4 h-4 text-[#143D46] shrink-0"
                      aria-hidden="true"
                    />
                    <span
                      className={`text-sm font-semibold truncate ${
                        isActive ? "text-primary-700" : "text-slate-700"
                      }`}
                    >
                      {p.name}
                    </span>
                  </button>
                )}
                <button
                  type="button"
                  aria-label={`Rename ${p.name} profile`}
                  disabled={isEditing}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!isEditing) {
                      setEditingId(p.id);
                      setEditName(p.name);
                    }
                  }}
                  className="w-11 h-11 rounded-lg hover:bg-slate-200/70 text-slate-600 hover:text-slate-900 flex items-center justify-center flex-shrink-0 disabled:opacity-40"
                >
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                {profiles.length > 1 ? (
                  <button
                    type="button"
                    aria-label={`Delete ${p.name} profile`}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (
                        confirm(
                          `Delete "${p.name}"? This clears all their pins on this device.`,
                        )
                      ) {
                        deleteProfile(p.id);
                      }
                    }}
                    className="w-11 h-11 rounded-lg hover:bg-red-50 text-slate-600 hover:text-red-700 flex items-center justify-center flex-shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                ) : null}
              </div>
            );
          })}
          <div className="border-t border-slate-100" />
          <button
            type="button"
            onClick={() => {
              const name = prompt("Name the new profile:");
              if (name) {
                createProfile(name);
                setOpen(false);
              }
            }}
            className="w-full min-h-11 flex items-center gap-2 px-4 py-2.5 hover:bg-slate-50 text-sm font-semibold text-primary-700 transition-colors"
          >
            <Plus className="w-4 h-4" aria-hidden="true" /> New profile
          </button>
        </div>
      )}
    </div>
  );
}
