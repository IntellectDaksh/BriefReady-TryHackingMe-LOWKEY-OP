"use client";

import { useState } from "react";
import { CURRENCY_META, formatMoney, type CurrencyCode } from "@/lib/briefready/currency";
import { estimateEffort } from "@/lib/briefready/effortEstimator";
import {
  buildQuoteAndMilestones,
  detectOutOfScopeCreep,
  suggestRevisionCap,
} from "@/lib/briefready/scopeShield";
import type { AuditResult, RequirementCategory } from "@/lib/briefready/types";

interface Props {
  audit: AuditResult;
  onSelectItem: (id: string) => void;
}

const CATEGORY_LABELS: Array<{ key: RequirementCategory; label: string }> = [
  { key: "deliverable", label: "Deliverables" },
  { key: "feature", label: "Features" },
  { key: "date", label: "Timeline" },
  { key: "constraint", label: "Constraints" },
  { key: "responsibility", label: "Ownership" },
];

export function ScopeReadinessPanel({ audit, onSelectItem }: Props) {
  const total = Math.max(audit.items.length, 1);
  const confirmed = audit.summary.confirmedCount;
  const pct = Math.round((confirmed / total) * 100);
  const unclearPct = Math.round((audit.summary.unclearCount / total) * 100);
  const missingPct = Math.max(0, 100 - pct - unclearPct);
  const openCount = audit.summary.unclearCount + audit.summary.missingCount;

  const statusText =
    pct >= 85
      ? "Ready to quote & start"
      : pct >= 50
      ? `Almost ready — ${openCount} item${openCount === 1 ? "" : "s"} left`
      : `Hold quote — ${openCount} open item${openCount === 1 ? "" : "s"}`;

  const barColor =
    pct >= 85 ? "bg-[#0f9a6e]" : pct >= 50 ? "bg-[#b7741a]" : "bg-[#c92a35]";

  const topBlockers = audit.items
    .filter((i) => i.status !== "confirmed")
    .slice(0, 4);
  const effort = estimateEffort(audit);
  const [hourlyRate, setHourlyRate] = useState(50);
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [creepInput, setCreepInput] = useState("");
  const quote = buildQuoteAndMilestones(effort.totalMultiplier, 12, hourlyRate);
  const revisionCap = suggestRevisionCap(audit.discipline, quote.maxHours, hourlyRate);
  const creepCheck = creepInput.trim() ? detectOutOfScopeCreep(audit, creepInput, hourlyRate) : null;

  return (
    <div className="flex flex-col gap-4">
      {/* Card 1: Readiness & Counts */}
      <div className="workbench-surface rounded-xl p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[#091520]">Scope Readiness</span>
          <span className="font-mono text-xs font-semibold tabular-nums text-[#091520]">
            {pct}%
          </span>
        </div>

        <div className="h-2 w-full rounded-full bg-[#eef3fa] overflow-hidden border border-[rgba(28,55,73,0.08)] flex">
          <div
            className="h-full bg-[#0f9a6e] transition-all duration-300"
            style={{ width: `${pct}%` }}
            title={`Confirmed: ${pct}%`}
          />
          <div
            className="h-full bg-[#b7741a] transition-all duration-300"
            style={{ width: `${unclearPct}%` }}
            title={`Unclear: ${unclearPct}%`}
          />
          <div
            className="h-full bg-[#c92a35] transition-all duration-300"
            style={{ width: `${missingPct}%` }}
            title={`Missing: ${missingPct}%`}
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
      </div>

      {/* Card 2: Coverage by Area + Top Blockers */}
      <div className="workbench-surface rounded-xl p-4 flex flex-col gap-3">
        <span className="text-xs font-semibold text-[#091520]">Coverage by Area</span>

        <div className="space-y-2">
          {CATEGORY_LABELS.map(({ key, label }) => {
            const group = audit.items.filter((i) => i.category === key);
            const done = group.filter((i) => i.status === "confirmed").length;
            const catPct = group.length > 0 ? Math.round((done / group.length) * 100) : 0;
            return (
              <div key={key} className="text-[11.5px]">
                <div className="flex justify-between text-[#3d5163] mb-0.5">
                  <span>{label}</span>
                  <span className="font-mono tabular-nums text-[10.5px]">
                    {done}/{group.length}
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-[#eef3fa] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#0f9a6e] transition-all duration-300"
                    style={{ width: `${catPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {topBlockers.length > 0 && (
          <div className="pt-2 border-t border-[rgba(28,55,73,0.1)]">
            <span className="text-[11px] font-semibold text-[#3d5163] block mb-1.5">
              Top Open Blockers (Click to resolve)
            </span>
            <div className="flex flex-col gap-1.5">
              {topBlockers.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => onSelectItem(b.id)}
                  className="text-left text-[11.5px] text-[#091520] bg-white/55 hover:bg-[#eef6fc] rounded-lg px-2.5 py-1.5 border border-[rgba(28,55,73,0.1)] btn-ease cursor-pointer flex items-center justify-between gap-2"
                >
                  <span className="truncate">{b.title}</span>
                  <span
                    className={`text-[10px] font-semibold shrink-0 ${
                      b.status === "unclear" ? "text-[#9a5b0c]" : "text-[#c92a35]"
                    }`}
                  >
                    {b.status === "unclear" ? "Unclear" : "Missing"}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Card 3: Scope Creep & Effort Multiplier Estimator */}
      <div className="workbench-surface rounded-xl p-4 flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[#091520]">Effort Creep Multiplier</span>
          <span
            className={`font-mono text-xs font-bold px-2 py-0.5 rounded-full border ${
              effort.riskTier === "High Creep Risk"
                ? "text-[#c92a35] bg-[#c92a35]/10 border-[#c92a35]/25"
                : effort.riskTier === "Elevated"
                  ? "text-[#9a5b0c] bg-[#b7741a]/12 border-[#b7741a]/25"
                  : "text-[#0f9a6e] bg-[#0f9a6e]/10 border-[#0f9a6e]/25"
            }`}
          >
            {effort.totalMultiplier}x • {effort.riskTier}
          </span>
        </div>

        {effort.factors.length === 0 ? (
          <p className="text-[11.5px] text-[#5a6b7a]">
            Base 1.0x scope — no major hidden effort multipliers detected.
          </p>
        ) : (
          <div className="flex flex-col gap-1">
            {effort.factors.slice(0, 4).map((f) => (
              <button
                key={f.label}
                type="button"
                disabled={!f.itemId}
                onClick={() => f.itemId && onSelectItem(f.itemId)}
                className="flex items-center justify-between gap-2 text-left text-[11.5px] rounded-md px-2 py-1 bg-white/55 border border-[rgba(28,55,73,0.08)] hover:bg-[#eef6fc] disabled:cursor-default btn-ease"
              >
                <span className="text-[#3d5163] truncate">{f.label}</span>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="w-12 h-1.5 rounded-full bg-[#eef3fa] overflow-hidden">
                    <div
                      className="h-full bg-[#b7741a] rounded-full"
                      style={{ width: `${Math.min(100, Math.round((f.delta / 1.5) * 100))}%` }}
                    />
                  </div>
                  <span className="font-mono font-semibold text-[#9a5b0c]">{f.deltaLabel}</span>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Milestone & Quote Range Builder + Multi-Currency + Breakdown Bar + Revision Cap + Scope Creep */}
        <div className="pt-2 border-t border-[rgba(28,55,73,0.1)] space-y-2 text-[11.5px]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold text-[#091520]">Quote &amp; Milestones</span>
            <div className="flex items-center gap-1.5">
              <select
                aria-label="Currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="rounded px-1.5 py-0.5 bg-white/80 border border-[rgba(28,55,73,0.16)] font-mono text-[10.5px] text-[#091520] cursor-pointer"
              >
                {(Object.keys(CURRENCY_META) as CurrencyCode[]).map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <label className="inline-flex items-center gap-1 text-[11px] text-[#3d5163]">
                Rate/hr:
                <input
                  type="number"
                  min={10}
                  max={500}
                  value={hourlyRate}
                  onChange={(e) => setHourlyRate(Math.max(10, Number(e.target.value) || 50))}
                  className="w-12 rounded px-1.5 py-0.5 bg-white/80 border border-[rgba(28,55,73,0.16)] font-mono text-[11px] text-[#091520]"
                />
              </label>
            </div>
          </div>

          <div className="font-mono text-[11px] text-[#0f9a6e] font-semibold">
            {quote.minHours}–{quote.maxHours} hrs &bull; {formatMoney(quote.minCost, currency)}–{formatMoney(quote.maxCost, currency)}
          </div>

          {/* Interactive Quote Breakdown Bar (Discovery / Build / Revisions / Buffer) */}
          <div className="space-y-1">
            <div className="h-2 w-full rounded-full overflow-hidden flex border border-[rgba(28,55,73,0.1)]">
              <div className="bg-[#0284c7]" style={{ width: "15%" }} title="Discovery 15%" />
              <div className="bg-[#0f9a6e]" style={{ width: "60%" }} title="Build 60%" />
              <div className="bg-[#b7741a]" style={{ width: "15%" }} title="Revisions 15%" />
              <div className="bg-[#64748b]" style={{ width: "10%" }} title="Buffer 10%" />
            </div>
            <div className="flex justify-between text-[9.5px] text-[#5a6b7a]">
              <span>15% Discovery</span>
              <span>60% Build</span>
              <span>15% Revisions</span>
              <span>10% Buffer</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-1 text-[10px] text-[#5a6b7a]">
            {quote.milestones.map((m) => (
              <div key={m.label} className="rounded bg-white/55 px-1.5 py-1 border border-[rgba(28,55,73,0.08)]">
                <div className="font-semibold text-[#091520]">{m.pct}% &bull; {formatMoney(m.amountMin, currency)}</div>
                <div className="truncate">{m.label}</div>
              </div>
            ))}
          </div>

          {/* Revision Cap Calculator */}
          <div className="rounded-lg bg-white/60 px-2.5 py-1.5 border border-[rgba(28,55,73,0.08)] text-[10.5px] text-[#3d5163]">
            <span className="font-semibold text-[#091520]">Revision Cap:</span> {revisionCap.rounds} rounds included &bull; +{formatMoney(revisionCap.overageRate, currency)}/hr extra
          </div>

          {/* Live Scope Creep Detector */}
          <div className="pt-1.5 border-t border-[rgba(28,55,73,0.08)] space-y-1.5">
            <label className="block text-[10.5px] font-semibold text-[#3d5163]">
              Live Scope Creep Detector
            </label>
            <input
              type="text"
              value={creepInput}
              onChange={(e) => setCreepInput(e.target.value)}
              placeholder='Paste mid-project ask (e.g. "Also add Stripe + admin")'
              className="w-full rounded-lg px-2.5 py-1.5 bg-white/80 border border-[rgba(28,55,73,0.14)] text-[11px] text-[#091520] outline-none"
            />
            {creepCheck && (
              creepCheck.asks.length === 0 ? (
                <p className="text-[10.5px] text-[#0f9a6e]">No new out-of-scope asks detected.</p>
              ) : (
                <div className="rounded-lg bg-[#c92a35]/8 border border-[#c92a35]/20 p-2 space-y-1 text-[10.5px]">
                  <div className="font-semibold text-[#c92a35]">
                    +{creepCheck.totalExtraHours} hrs &bull; +{formatMoney(creepCheck.totalExtraCost, currency)} extra
                  </div>
                  {creepCheck.asks.map((a) => (
                    <div key={a.phrase} className="flex justify-between text-[#3d5163]">
                      <span>{a.phrase}</span>
                      <span className="font-mono">+{a.extraHours}h ({formatMoney(a.extraCost, currency)})</span>
                    </div>
                  ))}
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
