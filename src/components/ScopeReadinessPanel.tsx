"use client";

import type { AuditResult } from "@/lib/briefready/types";

interface Props {
  audit: AuditResult;
  onSelectItem: (id: string) => void;
}

export function ScopeReadinessPanel({ audit, onSelectItem }: Props) {
  const total = Math.max(audit.items.length, 1);
  const confirmed = audit.summary.confirmedCount;
  const pct = Math.round((confirmed / total) * 100);
  const openCount = audit.summary.unclearCount + audit.summary.missingCount;

  const statusText =
    pct >= 85
      ? "Ready to quote & start"
      : pct >= 50
      ? `Almost ready — ${openCount} item${openCount === 1 ? "" : "s"} left`
      : `Hold quote — ${openCount} open item${openCount === 1 ? "" : "s"}`;

  const barColor =
    pct >= 85 ? "bg-[#0f9a6e]" : pct >= 50 ? "bg-[#b7741a]" : "bg-[#c92a35]";

  const nextBlocker =
    audit.items.find((i) => i.status === "missing") ||
    audit.items.find((i) => i.status === "unclear");

  return (
    <div className="workbench-surface rounded-xl p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[#091520]">Scope Readiness</span>
        <span className="font-mono text-xs font-semibold tabular-nums text-[#091520]">
          {pct}%
        </span>
      </div>

      <div className="h-2 w-full rounded-full bg-[#eef3fa] overflow-hidden border border-[rgba(28,55,73,0.08)]">
        <div
          className={`h-full rounded-full transition-all duration-300 ${barColor}`}
          style={{ width: `${pct}%` }}
        />
      </div>

      <p className="text-xs font-medium text-[#3d5163]">{statusText}</p>

      <div className="grid grid-cols-3 gap-2 pt-1 border-t border-[rgba(28,55,73,0.1)] text-center tabular-nums">
        <div className="rounded-lg bg-white/60 py-1.5 px-1">
          <div className="text-sm font-bold text-[#0f9a6e]">{confirmed}</div>
          <div className="text-[10.5px] text-[#5a6b7a]">Confirmed</div>
        </div>
        <div className="rounded-lg bg-white/60 py-1.5 px-1">
          <div className="text-sm font-bold text-[#9a5b0c]">{audit.summary.unclearCount}</div>
          <div className="text-[10.5px] text-[#5a6b7a]">Unclear</div>
        </div>
        <div className="rounded-lg bg-white/60 py-1.5 px-1">
          <div className="text-sm font-bold text-[#c92a35]">{audit.summary.missingCount}</div>
          <div className="text-[10.5px] text-[#5a6b7a]">Missing</div>
        </div>
      </div>

      {nextBlocker && (
        <button
          type="button"
          onClick={() => onSelectItem(nextBlocker.id)}
          className="text-left text-[11.5px] text-[#3d5163] hover:text-[#091520] bg-white/55 rounded-lg px-2.5 py-1.5 border border-[rgba(28,55,73,0.1)] btn-ease cursor-pointer truncate"
          title={nextBlocker.title}
        >
          <span className="font-semibold text-[#091520]">Next to resolve: </span>
          {nextBlocker.title}
        </button>
      )}
    </div>
  );
}
