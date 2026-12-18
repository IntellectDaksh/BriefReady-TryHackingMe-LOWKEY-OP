"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Trash2 } from "lucide-react";
import { runCouncilDebate } from "@/lib/briefready/councilEngine";
import { PROJECT_SUGGESTIONS } from "@/lib/briefready/suggestedOptions";
import type { AuditResult } from "@/lib/briefready/types";

export function CouncilAndSuggestions({ audit }: { audit: AuditResult }) {
  const council = useMemo(() => runCouncilDebate(audit), [audit]);
  const defaultType = /kyc|payment|wallet|admin/i.test(audit.rawText)
    ? "payment_kyc"
    : audit.discipline === "branding"
    ? "branding"
    : audit.discipline === "video"
    ? "video"
    : "web";

  const [projectType, setProjectType] = useState<string>(defaultType);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  const catalog = PROJECT_SUGGESTIONS[projectType] ?? PROJECT_SUGGESTIONS.payment_kyc;
  const chosenOptions = catalog.options.filter((o) => selectedIds.includes(o.id));
  const groups = Array.from(new Set(catalog.options.map((o) => o.group)));

  const toggleOption = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const copyChosen = async () => {
    if (chosenOptions.length === 0) return;
    const text = [
      `Suggested Options to Confirm (${catalog.label}):`,
      ...chosenOptions.map((o) => `- ${o.label} (${o.note})`),
    ].join("\n");
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="flex flex-col gap-4">
      {/* 3-Agent AI Council Debate */}
      <section className="workbench-surface rounded-xl p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-[#091520] dark:text-[#f1f5f9]">
              AI Council Debate
            </h3>
            <p className="text-[11.5px] text-[#5a6b7a] dark:text-[#94a3b8]">
              Three opposing checks verify facts, challenge vague scope, and enforce zero silent invention.
            </p>
          </div>
          <span className="text-[10.5px] font-mono px-2 py-0.5 rounded-full bg-black/5 dark:bg-white/10 text-[#3d5163] dark:text-[#cbd5e1]">
            3 Agents
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          {council.map((turn) => (
            <div
              key={turn.agent}
              className="rounded-xl p-3 bg-white/65 dark:bg-white/[0.04] border border-black/10 dark:border-white/10 space-y-1.5"
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#091520] dark:text-white">{turn.agent}</span>
                <span
                  className={`text-[10px] font-mono uppercase font-semibold ${
                    turn.stance === "confirmed"
                      ? "text-[#0f9a6e]"
                      : turn.stance === "challenge"
                      ? "text-[#b7741a]"
                      : "text-[#0284c7] dark:text-sky-400"
                  }`}
                >
                  {turn.role}
                </span>
              </div>
              <ul className="space-y-1 text-[11.5px] text-[#3d5163] dark:text-[#cbd5e1]">
                {turn.points.map((pt, i) => (
                  <li key={i}>&bull; {pt}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Curated Suggested Options (kept strictly separate from client-confirmed facts) */}
      <section className="workbench-surface rounded-xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-[#091520] dark:text-[#f1f5f9]">
              Suggested Options
            </h3>
            <p className="text-[11.5px] text-[#5a6b7a] dark:text-[#94a3b8]">
              Suggested options are never added to confirmed scope automatically. Ticked items go only to &ldquo;Chosen by user&rdquo;.
            </p>
          </div>
          <label className="inline-flex items-center gap-1.5 text-xs text-[#3d5163] dark:text-[#cbd5e1]">
            Project type:
            <select
              value={projectType}
              onChange={(e) => {
                setProjectType(e.target.value);
                setSelectedIds([]);
              }}
              className="rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#0f172a] text-[#091520] dark:text-white px-2.5 py-1 text-xs cursor-pointer"
            >
              {Object.entries(PROJECT_SUGGESTIONS).map(([key, val]) => (
                <option key={key} value={key}>
                  {val.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 space-y-3">
            {groups.map((grp) => (
              <div
                key={grp}
                className="rounded-xl p-3 bg-white/60 dark:bg-white/[0.03] border border-black/10 dark:border-white/10 space-y-2"
              >
                <div className="text-[10.5px] font-mono uppercase tracking-wider font-semibold text-[#3d5163] dark:text-[#cbd5e1]">
                  {grp}
                </div>
                <div className="space-y-1.5">
                  {catalog.options
                    .filter((o) => o.group === grp)
                    .map((opt) => (
                      <label
                        key={opt.id}
                        className="flex items-start gap-2.5 text-xs cursor-pointer hover:bg-black/[0.03] dark:hover:bg-white/[0.04] rounded-lg p-1.5 -mx-1.5"
                      >
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(opt.id)}
                          onChange={() => toggleOption(opt.id)}
                          className="mt-0.5 rounded"
                        />
                        <span>
                          <strong className="font-medium text-[#091520] dark:text-white">
                            {opt.label}
                          </strong>{" "}
                          <span className="text-[#5a6b7a] dark:text-[#94a3b8]">({opt.note})</span>
                        </span>
                      </label>
                    ))}
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-5 rounded-xl p-3.5 border border-dashed border-[#0284c7]/40 bg-[#0284c7]/[0.04] dark:bg-sky-500/[0.05] flex flex-col justify-between gap-3">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#091520] dark:text-white">Chosen by user</span>
                <span className="font-mono text-[10.5px] px-2 py-0.5 rounded-full bg-[#0284c7]/15 text-[#0284c7] dark:text-sky-300 font-semibold">
                  {chosenOptions.length} selected
                </span>
              </div>
              {chosenOptions.length === 0 ? (
                <p className="text-xs italic text-[#5a6b7a] dark:text-[#94a3b8]">
                  Tick any screen, compliance check, or role on the left to build a proposal list to confirm with the client.
                </p>
              ) : (
                <ul className="space-y-1.5 text-xs text-[#1c3749] dark:text-[#e2e8f0]">
                  {chosenOptions.map((o) => (
                    <li key={o.id} className="flex items-start justify-between gap-2">
                      <span>&bull; {o.label}</span>
                      <button
                        type="button"
                        onClick={() => toggleOption(o.id)}
                        className="text-[#c92a35] shrink-0 cursor-pointer"
                        aria-label={`Remove ${o.label}`}
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-black/10 dark:border-white/10">
              <button
                type="button"
                disabled={chosenOptions.length === 0}
                onClick={() => setSelectedIds([])}
                className="px-3 py-1.5 rounded-lg text-xs font-medium border border-black/15 dark:border-white/15 disabled:opacity-40 cursor-pointer"
              >
                Clear choices
              </button>
              <button
                type="button"
                disabled={chosenOptions.length === 0}
                onClick={copyChosen}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#091520] dark:bg-white text-white dark:text-[#091520] disabled:opacity-40 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? "Copied" : "Copy Chosen"}
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
