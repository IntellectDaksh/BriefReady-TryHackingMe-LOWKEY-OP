"use client";

import { useMemo, useState } from "react";
import {
  HelpCircle,
  PanelLeftClose,
  Pin,
  Plus,
  Search,
  Sliders,
  Trash2,
  User,
} from "lucide-react";
import type { AuditResult } from "@/lib/briefready/types";

export interface SidebarSession {
  id: string;
  label: string;
  rawText: string;
  audit: AuditResult | null;
  pinned?: boolean;
  updatedAt: number;
}

interface WorkspaceSidebarProps {
  open: boolean;
  onClose: () => void;
  sessions: SidebarSession[];
  activeSessionId: string;
  onSelect: (id: string) => void;
  onCreate: () => void;
  onTogglePin: (id: string) => void;
  onDelete: (id: string) => void;
  onOpenStudio: () => void;
  onToggleTour: () => void;
  onOpenAuth: () => void;
  userEmail: string | null;
}

function dayBucket(ts: number): "Today" | "Yesterday" | "Previous" {
  const now = new Date();
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startYesterday = startToday - 86_400_000;
  if (ts >= startToday) return "Today";
  if (ts >= startYesterday) return "Yesterday";
  return "Previous";
}

export function WorkspaceSidebar({
  open,
  onClose,
  sessions,
  activeSessionId,
  onSelect,
  onCreate,
  onTogglePin,
  onDelete,
  onOpenStudio,
  onToggleTour,
  onOpenAuth,
  userEmail,
}: WorkspaceSidebarProps) {
  const [query, setQuery] = useState("");

  const { pinned, grouped } = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = q
      ? sessions.filter(
          (s) =>
            s.label.toLowerCase().includes(q) || s.rawText.toLowerCase().includes(q)
        )
      : sessions;

    const p = filtered.filter((s) => s.pinned);
    const rest = filtered.filter((s) => !s.pinned);
    const groups: Record<"Today" | "Yesterday" | "Previous", SidebarSession[]> = {
      Today: [],
      Yesterday: [],
      Previous: [],
    };
    for (const s of rest) {
      groups[dayBucket(s.updatedAt)].push(s);
    }
    return { pinned: p, grouped: groups };
  }, [sessions, query]);

  const renderRow = (s: SidebarSession) => {
    const active = s.id === activeSessionId;
    const readyPct = s.audit
      ? Math.round(
          (s.audit.summary.confirmedCount / Math.max(1, s.audit.items.length)) * 100
        )
      : 0;
    return (
      <div
        key={s.id}
        onClick={() => onSelect(s.id)}
        className={`group flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs cursor-pointer transition-colors ${
          active
            ? "bg-[#091520] dark:bg-[#38bdf8]/20 text-white dark:text-[#f1f5f9] font-semibold"
            : "text-[#1c3749] dark:text-[#cbd5e1] hover:bg-black/5 dark:hover:bg-white/8"
        }`}
      >
        <div className="min-w-0 flex-1 flex items-center gap-2">
          <span
            className={`w-1.5 h-1.5 rounded-full shrink-0 ${
              readyPct >= 80
                ? "bg-[#0f9a6e]"
                : readyPct >= 40
                ? "bg-[#f59e0b]"
                : "bg-[#ef4444]"
            }`}
          />
          <span className="truncate">{s.label || "Untitled Brief"}</span>
        </div>
        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onTogglePin(s.id);
            }}
            title={s.pinned ? "Unpin" : "Pin"}
            className={`p-1 rounded hover:bg-white/15 cursor-pointer ${
              s.pinned ? "text-[#f59e0b] opacity-100" : ""
            }`}
          >
            <Pin className="w-3 h-3" />
          </button>
          {sessions.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(s.id);
              }}
              title="Delete brief"
              className="p-1 rounded hover:bg-white/15 text-[#ef4444] cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <aside
      aria-label="Brief history sidebar"
      className={`shrink-0 transition-all duration-300 ease-out ${
        open
          ? "w-64 opacity-100 translate-x-0"
          : "w-0 opacity-0 -translate-x-4 pointer-events-none overflow-hidden"
      }`}
    >
      <div className="sticky top-14 h-[calc(100vh-3.5rem)] w-64 border-r border-black/10 dark:border-white/10 bg-white/75 dark:bg-[#070d16]/80 backdrop-blur-xl flex flex-col p-3 gap-3">
        {/* Top Actions */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onCreate}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-[#091520] dark:bg-[#38bdf8] text-white dark:text-[#091520] hover:opacity-90 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            New Brief
          </button>
          <button
            type="button"
            onClick={onClose}
            title="Dissolve sidebar"
            aria-label="Hide sidebar"
            className="p-2 rounded-xl border border-black/10 dark:border-white/12 bg-white/70 dark:bg-white/8 text-[#1c3749] dark:text-[#cbd5e1] hover:bg-black/5 dark:hover:bg-white/15 cursor-pointer"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        </div>

        {/* Search */}
        <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-black/10 dark:border-white/12 bg-white/80 dark:bg-white/5 text-xs">
          <Search className="w-3.5 h-3.5 text-[#5a6b7a] dark:text-[#94a3b8] shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search briefs..."
            className="w-full bg-transparent text-xs text-[#091520] dark:text-[#f1f5f9] placeholder:text-[#6b7c8c] dark:placeholder:text-[#94a3b8] outline-none"
          />
        </div>

        {/* History List */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-0.5">
          {pinned.length > 0 && (
            <div className="space-y-1">
              <div className="px-2 text-[10px] font-semibold uppercase tracking-wider text-[#5a6b7a] dark:text-[#94a3b8]">
                Pinned
              </div>
              {pinned.map(renderRow)}
            </div>
          )}

          {(["Today", "Yesterday", "Previous"] as const).map((bucket) =>
            grouped[bucket].length > 0 ? (
              <div key={bucket} className="space-y-1">
                <div className="px-2 text-[10px] font-semibold uppercase tracking-wider text-[#5a6b7a] dark:text-[#94a3b8]">
                  {bucket}
                </div>
                {grouped[bucket].map(renderRow)}
              </div>
            ) : null
          )}
        </div>

        {/* Bottom Settings & Account Dock */}
        <div className="pt-2 border-t border-black/10 dark:border-white/10 space-y-1">
          <button
            type="button"
            onClick={onOpenStudio}
            className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium text-[#1c3749] dark:text-[#cbd5e1] hover:bg-black/5 dark:hover:bg-white/8 cursor-pointer"
          >
            <Sliders className="w-3.5 h-3.5 text-[#0284c7] dark:text-[#38bdf8]" />
            Studio Rules &amp; Rates
          </button>
          <button
            type="button"
            onClick={onToggleTour}
            className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium text-[#1c3749] dark:text-[#cbd5e1] hover:bg-black/5 dark:hover:bg-white/8 cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5 text-[#5a6b7a] dark:text-[#94a3b8]" />
            Quick Guide
          </button>
          <button
            type="button"
            onClick={onOpenAuth}
            className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-semibold text-[#091520] dark:text-[#f1f5f9] bg-black/5 dark:bg-white/8 hover:bg-black/10 dark:hover:bg-white/12 cursor-pointer"
          >
            <User className="w-3.5 h-3.5 text-[#0f9a6e] dark:text-[#34d399] shrink-0" />
            <span className="truncate">{userEmail || "Sign In / Cloud Sync"}</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
