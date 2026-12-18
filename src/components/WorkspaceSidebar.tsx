"use client";

import { useMemo, useState } from "react";
import {
  HelpCircle,
  PanelLeftClose,
  Pin,
  Search,
  Sliders,
  SquarePen,
  Trash2,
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

export interface SidebarExample {
  label: string;
  text: string;
}

interface WorkspaceSidebarProps {
  open: boolean;
  onClose: () => void;
  examples: SidebarExample[];
  onSelectExample: (example: SidebarExample) => void;
  sessions: SidebarSession[];
  activeSessionId: string;
  onSelect: (id: string) => void;
  onCreate: () => void;
  onRename: (id: string, nextLabel: string) => void;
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
  examples,
  onSelectExample,
  sessions,
  activeSessionId,
  onSelect,
  onCreate,
  onRename,
  onTogglePin,
  onDelete,
  onOpenStudio,
  onToggleTour,
  onOpenAuth,
  userEmail,
}: WorkspaceSidebarProps) {
  const [query, setQuery] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftLabel, setDraftLabel] = useState("");

  const commitRename = (id: string) => {
    const trimmed = draftLabel.trim();
    if (trimmed) onRename(id, trimmed);
    setEditingId(null);
  };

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
    const isEditing = editingId === s.id;
    return (
      <div
        key={s.id}
        onClick={() => {
          if (!isEditing) onSelect(s.id);
        }}
        onDoubleClick={(e) => {
          e.stopPropagation();
          setEditingId(s.id);
          setDraftLabel(s.label || "Untitled Brief");
        }}
        title="Double-click to rename"
        className={`group flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-[13px] cursor-pointer transition-colors ${
          active
            ? "bg-black/[0.07] dark:bg-white/[0.11] text-[#091520] dark:text-[#f8fafc] font-medium"
            : "text-[#2c3f50] dark:text-[#cbd5e1] hover:bg-black/[0.04] dark:hover:bg-white/[0.06]"
        }`}
      >
        {isEditing ? (
          <input
            type="text"
            autoFocus
            value={draftLabel}
            onChange={(e) => setDraftLabel(e.target.value)}
            onBlur={() => commitRename(s.id)}
            onKeyDown={(e) => {
              if (e.key === "Enter") commitRename(s.id);
              if (e.key === "Escape") setEditingId(null);
            }}
            onClick={(e) => e.stopPropagation()}
            className="flex-1 min-w-0 bg-white dark:bg-[#0d172a] text-[#091520] dark:text-[#f8fafc] px-1.5 py-0.5 rounded border border-[#4bc7f4] text-[12.5px] outline-none"
          />
        ) : (
          <span className="truncate flex-1">{s.label || "Untitled Brief"}</span>
        )}
        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onTogglePin(s.id);
            }}
            title={s.pinned ? "Unpin" : "Pin"}
            className={`p-1 rounded hover:bg-black/[0.06] dark:hover:bg-white/10 cursor-pointer ${
              s.pinned ? "text-[#b7741a] dark:text-[#fbcf7d]" : "text-[#5a6b7a] dark:text-[#94a3b8]"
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
              className="p-1 rounded hover:bg-black/[0.06] dark:hover:bg-white/10 text-[#5a6b7a] hover:text-[#c92a35] dark:text-[#94a3b8] dark:hover:text-[#fda4af] cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>
    );
  };

  const initial = (userEmail?.[0] || "S").toUpperCase();

  return (
    <>
      {open && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-30 bg-black/35 backdrop-blur-[1px] md:hidden"
        />
      )}
      <aside
        aria-label="Brief history sidebar"
        className={`fixed inset-y-0 left-0 z-40 md:static md:z-auto shrink-0 transition-all duration-300 ease-out ${
          open
            ? "w-60 opacity-100 translate-x-0"
            : "w-0 opacity-0 -translate-x-4 pointer-events-none overflow-hidden"
        }`}
      >
        <div className="sticky top-0 md:top-14 h-screen md:h-[calc(100vh-3.5rem)] w-60 border-r border-black/[0.07] dark:border-white/[0.08] bg-white/90 md:bg-white/60 dark:bg-[#070d16]/95 md:dark:bg-[#070d16]/55 backdrop-blur-md flex flex-col px-2.5 py-3 gap-2">
        {/* Quiet ChatGPT/Claude-style New Brief & Collapse Row */}
        <div className="flex items-center justify-between gap-1">
          <button
            type="button"
            onClick={onCreate}
            className="flex-1 flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[13px] font-medium text-[#091520] dark:text-[#f1f5f9] hover:bg-black/[0.05] dark:hover:bg-white/[0.07] transition-colors cursor-pointer"
          >
            <SquarePen className="w-4 h-4 text-[#3d5163] dark:text-[#cbd5e1]" />
            <span>New brief</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            title="Hide sidebar"
            aria-label="Hide sidebar"
            className="p-1.5 rounded-lg text-[#4a5d6e] dark:text-[#94a3b8] hover:text-[#091520] dark:hover:text-white hover:bg-black/[0.05] dark:hover:bg-white/[0.07] transition-colors cursor-pointer"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        </div>

        {/* Subtle Search Input */}
        <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-black/[0.035] dark:bg-white/[0.05] text-xs">
          <Search className="w-3.5 h-3.5 text-[#5a6b7a] dark:text-[#94a3b8] shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search"
            className="w-full bg-transparent text-xs text-[#091520] dark:text-[#f1f5f9] placeholder:text-[#6b7c8c] dark:placeholder:text-[#94a3b8] outline-none"
          />
        </div>

        {/* History List */}
        <div className="flex-1 overflow-y-auto space-y-4 pt-1 pr-0.5">
          {/* Permanent Examples Section (Non-removable) */}
          <div className="space-y-0.5">
            <div className="px-2.5 pb-1 text-[11px] font-medium text-[#5a6b7a] dark:text-[#94a3b8]">
              Examples
            </div>
            {examples.map((ex) => (
              <button
                key={ex.label}
                type="button"
                onClick={() => onSelectExample(ex)}
                className="w-full text-left px-2.5 py-1.5 rounded-lg text-[12.5px] text-[#2c3f50] dark:text-[#cbd5e1] hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors truncate cursor-pointer"
              >
                {ex.label}
              </button>
            ))}
          </div>

          {pinned.length > 0 && (
            <div className="space-y-0.5">
              <div className="px-2.5 pb-1 text-[11px] font-medium text-[#5a6b7a] dark:text-[#94a3b8]">
                Pinned
              </div>
              {pinned.map(renderRow)}
            </div>
          )}

          {(["Today", "Yesterday", "Previous"] as const).map((bucket) =>
            grouped[bucket].length > 0 ? (
              <div key={bucket} className="space-y-0.5">
                <div className="px-2.5 pb-1 text-[11px] font-medium text-[#5a6b7a] dark:text-[#94a3b8]">
                  {bucket}
                </div>
                {grouped[bucket].map(renderRow)}
              </div>
            ) : null
          )}
        </div>

        {/* Minimal Bottom Dock */}
        <div className="pt-2 border-t border-black/[0.07] dark:border-white/[0.08] space-y-0.5">
          <button
            type="button"
            onClick={onOpenStudio}
            className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[12.5px] text-[#2c3f50] dark:text-[#cbd5e1] hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
          >
            <Sliders className="w-3.5 h-3.5 text-[#5a6b7a] dark:text-[#94a3b8]" />
            <span>Studio settings</span>
          </button>
          <button
            type="button"
            onClick={onToggleTour}
            className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[12.5px] text-[#2c3f50] dark:text-[#cbd5e1] hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5 text-[#5a6b7a] dark:text-[#94a3b8]" />
            <span>Quick guide</span>
          </button>
          <button
            type="button"
            onClick={onOpenAuth}
            className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[12.5px] font-medium text-[#091520] dark:text-[#f1f5f9] hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
          >
            <span className="w-5 h-5 rounded-full bg-[#091520]/10 dark:bg-white/15 text-[10px] font-bold inline-flex items-center justify-center shrink-0">
              {initial}
            </span>
            <span className="truncate">{userEmail || "Sign in"}</span>
          </button>
        </div>
      </div>
    </aside>
    </>
  );
}
