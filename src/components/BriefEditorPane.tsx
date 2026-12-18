"use client";

import { useState } from "react";
import {
  Check,
  Copy,
  FileDown,
  Lock,
  Plus,
  Quote,
  Trash2,
  AlertTriangle,
  HelpCircle,
  CheckCircle2,
} from "lucide-react";
import { downloadSowPdf } from "@/lib/briefready/exportSowPdf";
import { buildAcceptanceCriteria, buildOutOfScopeShield } from "@/lib/briefready/scopeShield";
import { applyInlineBracketLock, validateInlineAnswer } from "@/lib/briefready/spanVerifier";
import {
  exportContractPacketMarkdown,
  exportJiraCsv,
  exportLinearJson,
  exportNotionMarkdown,
} from "@/lib/briefready/taskBridges";
import {
  DISCIPLINE_LABELS,
  type AuditResult,
  type BriefItem,
  type CreativeDiscipline,
  type RequirementCategory,
  type RequirementStatus,
} from "@/lib/briefready/types";

interface Props {
  audit: AuditResult;
  onChangeAudit: (next: AuditResult) => void;
  onSyncRawText: (nextRawText: string) => void;
  onSwitchDiscipline: (discipline: CreativeDiscipline) => void;
  activeItemId: string | null;
  onSelectItem: (id: string) => void;
  hourlyRate?: number;
  customExclusions?: string[];
  roomSlug?: string | null;
  lockedHash?: string | null;
  onLockSow?: () => Promise<void> | void;
}

const STATUS_META: Record<
  RequirementStatus,
  { label: string; textClass: string; icon: typeof CheckCircle2 }
> = {
  confirmed: {
    label: "Confirmed",
    textClass: "text-[#0f9a6e]",
    icon: CheckCircle2,
  },
  unclear: {
    label: "Unclear",
    textClass: "text-[#9a5b0c]",
    icon: AlertTriangle,
  },
  missing: {
    label: "Missing",
    textClass: "text-[#c92a35]",
    icon: HelpCircle,
  },
};

const PRIORITY_META: Record<1 | 2 | 3, { label: string; dotClass: string; textClass: string }> = {
  1: {
    label: "High Risk",
    dotClass: "bg-[#c92a35]",
    textClass: "text-[#c92a35] bg-[#c92a35]/10 border-[#c92a35]/25",
  },
  2: {
    label: "Medium Risk",
    dotClass: "bg-[#b7741a]",
    textClass: "text-[#9a5b0c] bg-[#b7741a]/12 border-[#b7741a]/25",
  },
  3: {
    label: "Low Risk",
    dotClass: "bg-[#0f9a6e]",
    textClass: "text-[#0f9a6e] bg-[#0f9a6e]/10 border-[#0f9a6e]/25",
  },
};

export function BriefEditorPane({
  audit,
  onChangeAudit,
  onSyncRawText,
  onSwitchDiscipline,
  activeItemId,
  onSelectItem,
  hourlyRate = 75,
  customExclusions = [],
  roomSlug = null,
  lockedHash = null,
  onLockSow,
}: Props) {
  const [filter, setFilter] = useState<"all" | RequirementStatus>("all");
  const [copiedBrief, setCopiedBrief] = useState(false);
  const [newItemTitle, setNewItemTitle] = useState("");
  const [inlineAnswers, setInlineAnswers] = useState<Record<string, string>>({});
  const [inlineErrors, setInlineErrors] = useState<Record<string, string>>({});
  const [briefFieldOverrides, setBriefFieldOverrides] = useState<Record<string, string>>({});
  const [showSowPreview, setShowSowPreview] = useState(false);
  const [hideResolved, setHideResolved] = useState(false);
  const [lockedToast, setLockedToast] = useState<string | null>(null);
  const [showExportMenu, setShowExportMenu] = useState(false);

  const triggerDownload = (filename: string, content: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    setShowExportMenu(false);
  };

  const confirmedByCategory = (cats: RequirementCategory[]) => {
    const matched = audit.items.filter(
      (i) => i.status === "confirmed" && cats.includes(i.category)
    );
    return matched.length > 0
      ? matched.map((m) => (m.exactQuote ? `${m.title} ("${m.exactQuote}")` : m.title)).join("; ")
      : "To be confirmed";
  };

  const briefFields = [
    { key: "deliverables", label: "Deliverables", value: confirmedByCategory(["deliverable"]) },
    { key: "features", label: "Features", value: confirmedByCategory(["feature"]) },
    { key: "timeline", label: "Deadline", value: confirmedByCategory(["date"]) },
    { key: "constraints", label: "Constraints & Budget", value: confirmedByCategory(["constraint"]) },
    { key: "responsibilities", label: "Responsibilities", value: confirmedByCategory(["responsibility"]) },
  ];

  const recalcSummary = (items: BriefItem[]): AuditResult["summary"] => ({
    confirmedCount: items.filter((i) => i.status === "confirmed").length,
    unclearCount: items.filter((i) => i.status === "unclear").length,
    missingCount: items.filter((i) => i.status === "missing").length,
    impliedDependencyCount: items.filter((i) => i.source === "dependency_graph").length,
  });

  const updateItem = (id: string, patch: Partial<BriefItem>) => {
    const nextItems = audit.items.map((it) => (it.id === id ? { ...it, ...patch } : it));
    onChangeAudit({ ...audit, items: nextItems, summary: recalcSummary(nextItems) });
  };

  const deleteItem = (id: string) => {
    const nextItems = audit.items.filter((it) => it.id !== id);
    onChangeAudit({ ...audit, items: nextItems, summary: recalcSummary(nextItems) });
  };

  /**
   * Feeds the user's typed decision directly into:
   * 1) The Original Client Request text (with exact [start, end] span highlight)
   * 2) The main prompt input textarea (via onSyncRawText)
   * 3) The checklist item (flips to Confirmed + removes linked question)
   */
  const lockInlineAnswer = (item: BriefItem) => {
    const answer = (inlineAnswers[item.id] || "").trim();
    const check = validateInlineAnswer(item, answer);
    if (!check.ok) {
      setInlineErrors((prev) => ({
        ...prev,
        [item.id]: check.reason || "Answer is still too vague to lock.",
      }));
      return;
    }

    setInlineErrors((prev) => {
      const copy = { ...prev };
      delete copy[item.id];
      return copy;
    });

    const nextAudit = applyInlineBracketLock(audit, item, answer);
    onSyncRawText(nextAudit.rawText);
    onChangeAudit(nextAudit);

    setInlineAnswers((prev) => {
      const copy = { ...prev };
      delete copy[item.id];
      return copy;
    });
    onSelectItem(item.id);
    setLockedToast(item.title);
    setTimeout(() => setLockedToast(null), 2200);
  };

  const addCustomItem = () => {
    const title = newItemTitle.trim();
    if (!title) return;
    const nextItem: BriefItem = {
      id: `custom-${Date.now()}`,
      category: "deliverable" as RequirementCategory,
      status: "missing",
      title,
      detail: "Added manually — To be confirmed with client.",
      needToKnow: `Confirm exact details for "${title}".`,
      source: "explicit",
      checked: false,
    };
    const nextItems = [...audit.items, nextItem];
    onChangeAudit({ ...audit, items: nextItems, summary: recalcSummary(nextItems) });
    setNewItemTitle("");
  };

  const formatQuestionsText = () => {
    const lines = ["Hi! Before we lock scope and timeline, could you confirm these quick points?\n"];
    audit.questions.forEach((q, idx) => {
      lines.push(`${idx + 1}. ${q.topic}: ${q.question}`);
      if (q.options.length > 0) {
        q.options.forEach((opt) => lines.push(`   ${opt}`));
      }
    });
    return lines.join("\n");
  };

  const formatBriefMarkdown = () => {
    const confirmed = audit.items.filter((i) => i.status === "confirmed");
    const unclear = audit.items.filter((i) => i.status === "unclear");
    const missing = audit.items.filter((i) => i.status === "missing");

    const section = (heading: string, list: BriefItem[]) =>
      list.length === 0
        ? `## ${heading}\n- None\n`
        : `## ${heading}\n` +
          list
            .map(
              (i) =>
                `- [${i.checked ? "x" : " "}] **${i.title}** (${i.category}): ${i.detail}${
                  i.needToKnow && i.status !== "confirmed" ? ` | Need to know: ${i.needToKnow}` : ""
                }${i.exactQuote ? ` — Quote: "${i.exactQuote}"` : ""}`
            )
            .join("\n") +
          "\n";

    return [
      `# Lockinn — Draft Brief & Scope of Work (${DISCIPLINE_LABELS[audit.discipline]})`,
      `**Project Goal:** ${audit.projectGoal}`,
      `> Original Request: "${audit.rawText.trim()}"`,
      "",
      section("Confirmed Requirements", confirmed),
      section("Unclear Wording (Needs Clarification)", unclear),
      section("Missing Decisions", missing),
      "## Questions for Client",
      formatQuestionsText(),
    ].join("\n");
  };

  const handleCopyBrief = async () => {
    await navigator.clipboard.writeText(formatBriefMarkdown());
    setCopiedBrief(true);
    setTimeout(() => setCopiedBrief(false), 2000);
  };

  const filteredItems =
    filter === "all" ? audit.items : audit.items.filter((i) => i.status === filter);

  return (
    <div className="workbench-surface rounded-xl flex flex-col overflow-hidden">
      {/* BLOCK 1: Draft Brief Summary & Discipline Switcher */}
      <div className="px-4 py-3.5 border-b border-[rgba(28,55,73,0.11)] bg-white/65">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-[#091520]">1. Draft Brief</h2>
            <select
              aria-label="Creative discipline"
              value={audit.discipline}
              onChange={(e) => onSwitchDiscipline(e.target.value as CreativeDiscipline)}
              className="text-[11.5px] font-medium rounded-md border border-[rgba(28,55,73,0.15)] bg-[#eef6fc] px-2 py-0.5 text-[#091520]"
            >
              {(Object.keys(DISCIPLINE_LABELS) as CreativeDiscipline[]).map((key) => (
                <option key={key} value={key}>
                  {DISCIPLINE_LABELS[key]}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg p-0.5 bg-white/75 border border-[rgba(28,55,73,0.16)] text-[11px]">
              <button
                type="button"
                onClick={() => setShowSowPreview(false)}
                className={`px-2.5 py-1 rounded-md font-medium btn-ease cursor-pointer ${
                  !showSowPreview ? "bg-[#091520] text-white" : "text-[#3d5163]"
                }`}
              >
                Audit Editor
              </button>
              <button
                type="button"
                onClick={() => setShowSowPreview(true)}
                className={`px-2.5 py-1 rounded-md font-medium btn-ease cursor-pointer ${
                  showSowPreview ? "bg-[#091520] text-white" : "text-[#3d5163]"
                }`}
              >
                Live SOW View
              </button>
            </div>
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowExportMenu((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-white/10 border border-[rgba(28,55,73,0.18)] dark:border-white/15 text-[#091520] dark:text-[#f1f5f9] hover:bg-[#eef6fc] dark:hover:bg-white/15 btn-ease cursor-pointer"
              >
                <FileDown className="w-3.5 h-3.5" />
                Export &darr;
              </button>
              {showExportMenu && (
                <div className="absolute right-0 mt-1 w-52 rounded-xl border border-[rgba(28,55,73,0.18)] dark:border-white/15 bg-white dark:bg-[#0d172a] text-[#091520] dark:text-[#f1f5f9] shadow-xl z-30 py-1 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      downloadSowPdf(audit);
                      setShowExportMenu(false);
                    }}
                    className="w-full text-left px-3 py-2 hover:bg-black/5 dark:hover:bg-white/10 font-semibold cursor-pointer"
                  >
                    Download SOW PDF
                  </button>
                  {onLockSow && (
                    <button
                      type="button"
                      onClick={() => {
                        void onLockSow();
                        setShowExportMenu(false);
                      }}
                      className="w-full text-left px-3 py-2 hover:bg-black/5 dark:hover:bg-white/10 text-[#0f9a6e] dark:text-[#34d399] font-semibold cursor-pointer"
                    >
                      {lockedHash ? `Locked (${lockedHash.slice(0, 6)})` : "Lock Scope (SHA-256)"}
                    </button>
                  )}
                  <div className="my-1 border-t border-black/10 dark:border-white/10" />
                  <button
                    type="button"
                    onClick={() =>
                      triggerDownload(
                        "Lockinn-linear.json",
                        exportLinearJson(audit, hourlyRate, customExclusions),
                        "application/json"
                      )
                    }
                    className="w-full text-left px-3 py-1.5 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                  >
                    Linear Tasks (JSON)
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      triggerDownload("Lockinn-jira.csv", exportJiraCsv(audit), "text/csv")
                    }
                    className="w-full text-left px-3 py-1.5 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                  >
                    Jira Import (CSV)
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      triggerDownload(
                        "Lockinn-notion.md",
                        exportNotionMarkdown(audit, hourlyRate, customExclusions),
                        "text/markdown"
                      )
                    }
                    className="w-full text-left px-3 py-1.5 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                  >
                    Notion Spec (Markdown)
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      triggerDownload(
                        "Lockinn-contract-packet.md",
                        exportContractPacketMarkdown(audit, hourlyRate, customExclusions, {
                          roomSlug,
                          contentHash: lockedHash,
                        }),
                        "text/markdown"
                      )
                    }
                    className="w-full text-left px-3 py-1.5 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                  >
                    Contract Packet (MD)
                  </button>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={handleCopyBrief}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#091520] dark:bg-[#38bdf8] text-white dark:text-[#091520] hover:opacity-90 btn-ease cursor-pointer"
            >
              {copiedBrief ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedBrief ? "Copied Brief" : "Copy Brief"}
            </button>
          </div>
        </div>

        {/* Modern Bento Brief Property Grid (Inline-Editable) */}
        <div className="grid grid-cols-1 sm:grid-cols-6 gap-2.5">
          {briefFields.map((field, idx) => {
            const currentVal = briefFieldOverrides[field.key] ?? field.value;
            const isUnresolved = currentVal.trim() === "To be confirmed";
            const colSpan = idx < 2 ? "sm:col-span-3" : "sm:col-span-2";
            return (
              <div
                key={field.key}
                className={`${colSpan} rounded-xl px-3.5 py-2.5 border transition-colors ${
                  isUnresolved
                    ? "bg-[#c92a35]/[0.04] dark:bg-[#fb7185]/[0.06] border-[#c92a35]/20 dark:border-[#fb7185]/20"
                    : "bg-white/80 dark:bg-white/[0.06] border-black/[0.08] dark:border-white/10"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[#5a6b7a] dark:text-[#94a3b8]">
                    {field.label}
                  </span>
                  <span
                    className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                      isUnresolved ? "bg-[#c92a35] dark:bg-[#fb7185]" : "bg-[#0f9a6e] dark:bg-[#34d399]"
                    }`}
                  />
                </div>
                <textarea
                  rows={idx < 2 && currentVal.length > 52 ? 2 : 1}
                  aria-label={field.label}
                  value={currentVal}
                  onChange={(e) =>
                    setBriefFieldOverrides((prev) => ({ ...prev, [field.key]: e.target.value }))
                  }
                  className={`w-full resize-none text-[12.5px] leading-snug bg-transparent border-b border-transparent focus:border-[#4bc7f4] focus:outline-none ${
                    isUnresolved
                      ? "text-[#c92a35] dark:text-[#fda4af] font-medium"
                      : "text-[#091520] dark:text-[#f1f5f9] font-medium"
                  }`}
                />
              </div>
            );
          })}
        </div>

        {showSowPreview && (() => {
          const criteria = buildAcceptanceCriteria(audit.items);
          const shield = buildOutOfScopeShield(audit);
          return (
            <div className="mt-3 rounded-lg bg-white/90 border border-[rgba(28,55,73,0.16)] p-4 text-xs space-y-3 animate-panel-in">
              <div className="flex items-center justify-between border-b border-[rgba(28,55,73,0.1)] pb-2">
                <div>
                  <div className="font-display font-bold text-sm text-[#091520]">STATEMENT OF WORK (LIVE PREVIEW)</div>
                  <div className="text-[11px] text-[#5a6b7a]">{DISCIPLINE_LABELS[audit.discipline]}</div>
                </div>
                <span className="font-mono text-[11px] px-2 py-0.5 rounded-full bg-[#0f9a6e]/12 text-[#0f9a6e] font-semibold">
                  {audit.summary.confirmedCount} Locked
                </span>
              </div>
              <div>
                <div className="font-mono text-[10px] uppercase text-[#5a6b7a] mb-0.5">1. Objective</div>
                <p className="text-[#091520]">{audit.projectGoal}</p>
              </div>
              {criteria.length > 0 && (
                <div>
                  <div className="font-mono text-[10px] uppercase text-[#5a6b7a] mb-1">2. Confirmed Deliverables &amp; Acceptance Criteria</div>
                  <ul className="space-y-1 text-[#091520]">
                    {criteria.map((c, idx) => (
                      <li key={idx} className="rounded bg-[#0f9a6e]/8 px-2.5 py-1.5 border border-[#0f9a6e]/20">
                        <span className="font-semibold">{c.deliverableTitle}:</span> {c.criterion}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <div>
                <div className="font-mono text-[10px] uppercase text-[#5a6b7a] mb-1">3. Out-of-Scope Shield</div>
                <ul className="space-y-1 text-[#3d5163] text-[11.5px]">
                  {shield.map((s, idx) => (
                    <li key={idx}>• {s}</li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })()}
      </div>

      {/* Unresolved Quick-Filter Banner */}
      {audit.summary.unclearCount + audit.summary.missingCount > 0 && (
        <div className="px-4 py-2 bg-[#b7741a]/10 border-b border-[#b7741a]/20 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-[#9a5b0c] font-medium">
            {audit.summary.unclearCount + audit.summary.missingCount} open blocker(s) left before safe quote
          </span>
          <button
            type="button"
            onClick={() => {
              setFilter("unclear");
              const nextOpen = audit.items.find((i) => i.status !== "confirmed");
              if (nextOpen) onSelectItem(nextOpen.id);
            }}
            className="font-semibold text-[#091520] underline underline-offset-2 cursor-pointer"
          >
            Jump to next blocker →
          </button>
        </div>
      )}

      {/* BLOCK 2: Deliverables & Scope Checklist */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-[rgba(28,55,73,0.1)] bg-white/45">
        <div className="flex items-center gap-2">
          {(() => {
            const pct = Math.round(
              (audit.summary.confirmedCount / Math.max(1, audit.items.length)) * 100
            );
            const r = 7;
            const c = 2 * Math.PI * r;
            const offset = c - (pct / 100) * c;
            return (
              <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
                <circle cx="9" cy="9" r={r} fill="none" stroke="rgba(28,55,73,0.14)" strokeWidth="2.5" />
                <circle
                  cx="9"
                  cy="9"
                  r={r}
                  fill="none"
                  stroke="#0f9a6e"
                  strokeWidth="2.5"
                  strokeDasharray={c}
                  strokeDashoffset={offset}
                  strokeLinecap="round"
                  transform="rotate(-90 9 9)"
                />
              </svg>
            );
          })()}
          <h3 className="text-xs font-semibold uppercase tracking-wide text-[#3d5163]">
            2. Deliverables &amp; Decisions Checklist
          </h3>
          {lockedToast && (
            <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded-full bg-[#0f9a6e]/12 text-[#0f9a6e] border border-[#0f9a6e]/25">
              Locked ✓
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              const nextItems = audit.items.map((it) =>
                it.status === "confirmed" ? { ...it, checked: true } : it
              );
              onChangeAudit({ ...audit, items: nextItems });
            }}
            className="text-[10.5px] px-2 py-1 rounded-md bg-white/75 border border-[rgba(28,55,73,0.12)] text-[#3d5163] hover:text-[#091520] cursor-pointer"
          >
            Check Confirmed
          </button>
          <button
            type="button"
            onClick={() => setHideResolved((v) => !v)}
            className="text-[10.5px] px-2 py-1 rounded-md bg-white/75 border border-[rgba(28,55,73,0.12)] text-[#3d5163] hover:text-[#091520] cursor-pointer"
          >
            {hideResolved ? "Show Resolved" : "Hide Resolved"}
          </button>
          <button
            type="button"
            onClick={() => {
              const nextMissing = audit.items.find((i) => i.status !== "confirmed");
              if (nextMissing) onSelectItem(nextMissing.id);
            }}
            className="text-[10.5px] px-2 py-1 rounded-md bg-white/75 border border-[rgba(28,55,73,0.12)] text-[#c92a35] font-medium cursor-pointer"
          >
            Next Open
          </button>
        </div>
        <div
          role="tablist"
          aria-label="Filter brief items by status"
          className="inline-flex flex-wrap items-center rounded-lg bg-[#eef3fa] p-0.5 border border-[rgba(28,55,73,0.1)] text-[11.5px] tabular-nums"
        >
          {(
            [
              { key: "all", label: `All (${audit.items.length})` },
              { key: "confirmed", label: `Confirmed (${audit.summary.confirmedCount})` },
              { key: "unclear", label: `Unclear (${audit.summary.unclearCount})` },
              { key: "missing", label: `Missing (${audit.summary.missingCount})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={filter === tab.key}
              onClick={() => setFilter(tab.key)}
              className={`px-2 py-1 rounded-md font-medium btn-ease cursor-pointer ${
                filter === tab.key
                  ? "bg-white text-[#091520] shadow-xs"
                  : "text-[#3d5163] hover:text-[#091520]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-3 grid grid-cols-1 md:grid-cols-2 gap-2.5 bg-white/40 dark:bg-transparent">
        {filteredItems
          .filter((i) => (!hideResolved ? true : i.status !== "confirmed"))
          .map((item) => {
          const meta = STATUS_META[item.status];
          const StatusIcon = meta.icon;
          const isSelected = item.id === activeItemId;
          const borderAccent =
            item.status === "confirmed"
              ? "border-l-[3px] border-l-[#0f9a6e]"
              : item.status === "unclear"
                ? "border-l-[3px] border-l-[#b7741a]"
                : "border-l-[3px] border-l-[#c92a35]";

          return (
            <div
              key={item.id}
              onClick={() => onSelectItem(item.id)}
              className={`rounded-xl border border-black/[0.08] dark:border-white/10 px-3.5 py-2.5 transition-colors ${borderAccent} ${
                isSelected ? "bg-[#eef6fc] dark:bg-white/12" : "bg-white/85 dark:bg-white/[0.05] hover:bg-white dark:hover:bg-white/10"
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2.5">
                <div className="flex items-start gap-2.5 flex-1 min-w-0">
                  <input
                    type="checkbox"
                    checked={item.checked}
                    onChange={(e) => updateItem(item.id, { checked: e.target.checked })}
                    aria-label={`Mark ${item.title} checked`}
                    className="mt-1 h-4 w-4 rounded border-slate-300 accent-[#091520] cursor-pointer"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-0.5 text-[11px]">
                      <span className={`inline-flex items-center gap-1 font-semibold ${meta.textClass}`}>
                        <StatusIcon className="w-3.5 h-3.5" />
                        {meta.label}
                      </span>
                      <span className="text-[#8e9cab]">&middot;</span>
                      <span className="font-mono uppercase text-[#5a6b7a] text-[10.5px]">
                        {item.category}
                      </span>
                      {item.source === "dependency_graph" && (
                        <>
                          <span className="text-[#8e9cab]">&middot;</span>
                          <span className="text-[#3d5163] font-medium">Implied dependency</span>
                        </>
                      )}
                      {item.source === "user_filled" && (
                        <>
                          <span className="text-[#8e9cab]">&middot;</span>
                          <span className="text-[#0f9a6e] font-medium">Locked by you</span>
                        </>
                      )}
                      {item.source === "reply_diff" && (
                        <>
                          <span className="text-[#8e9cab]">&middot;</span>
                          <span className="text-[#0f9a6e] font-medium">Resolved via reply</span>
                        </>
                      )}
                    </div>

                    <input
                      type="text"
                      aria-label="Requirement title"
                      value={item.title}
                      onChange={(e) => updateItem(item.id, { title: e.target.value })}
                      className="w-full font-semibold text-sm text-[#091520] bg-transparent border-b border-transparent focus:border-[#4bc7f4] focus:outline-none py-0.5"
                    />
                    {!(item.status === "missing" && item.needToKnow && item.detail === "Not stated in original request.") && (
                      <textarea
                        rows={item.detail.length > 72 ? 2 : 1}
                        aria-label="Requirement detail"
                        value={item.detail}
                        onChange={(e) => updateItem(item.id, { detail: e.target.value })}
                        className="w-full resize-none text-xs text-[#3d5163] bg-transparent border-b border-transparent focus:border-[#4bc7f4] focus:outline-none py-0.5 leading-relaxed"
                      />
                    )}

                    {item.status !== "confirmed" && (
                      isSelected ? (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="mt-1.5 rounded-lg bg-[#f8fbff] border border-[rgba(28,55,73,0.12)] p-2 space-y-1.5"
                        >
                          {item.needToKnow && (
                            <p className="text-xs text-[#091520]">
                              <span className="font-semibold text-[#3d5163]">Need to know: </span>
                              {item.needToKnow}
                            </p>
                          )}
                          <div className="flex gap-1.5">
                            <input
                              type="text"
                              aria-label={`Enter decision for ${item.title}`}
                              value={inlineAnswers[item.id] || ""}
                              onChange={(e) => {
                                setInlineAnswers((prev) => ({ ...prev, [item.id]: e.target.value }));
                                if (inlineErrors[item.id]) {
                                  setInlineErrors((prev) => {
                                    const copy = { ...prev };
                                    delete copy[item.id];
                                    return copy;
                                  });
                                }
                              }}
                              onKeyDown={(e) => e.key === "Enter" && lockInlineAnswer(item)}
                              placeholder="Type concrete decision (verified before locking)..."
                              className="flex-1 rounded-md bg-white border border-[rgba(28,55,73,0.16)] px-2.5 py-1 text-xs text-[#091520] placeholder:text-[#6b7c8c]"
                            />
                            <button
                              type="button"
                              onClick={() => lockInlineAnswer(item)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-[#0f9a6e] text-white hover:bg-[#0c825c] btn-ease cursor-pointer shrink-0"
                            >
                              <Lock className="w-3 h-3" /> Lock
                            </button>
                          </div>
                          {inlineErrors[item.id] && (
                            <p role="alert" className="text-[11px] font-medium text-[#c92a35]">
                              {inlineErrors[item.id]}
                            </p>
                          )}
                        </div>
                      ) : (
                        item.needToKnow && (
                          <p className="mt-0.5 text-[11.5px] text-[#5a6b7a]">
                            <span className="font-medium text-[#3d5163]">Need to know:</span>{" "}
                            {item.needToKnow}{" "}
                            <span className="text-[#4bc7f4] font-medium underline underline-offset-2">
                              Click to answer
                            </span>
                          </p>
                        )
                      )
                    )}

                    {item.exactQuote && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectItem(item.id);
                        }}
                        className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-mono text-[#3d5163] hover:text-[#091520] bg-[#f1f6fb] hover:bg-[#c8f1ff]/55 border border-[rgba(28,55,73,0.12)] rounded px-2 py-0.5 btn-ease cursor-pointer"
                      >
                        <Quote className="w-3 h-3 text-[#4bc7f4]" />
                        &ldquo;{item.exactQuote}&rdquo;
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-1.5 shrink-0 pl-6 sm:pl-0">
                  <select
                    aria-label={`Status for ${item.title}`}
                    value={item.status}
                    onChange={(e) =>
                      updateItem(item.id, { status: e.target.value as RequirementStatus })
                    }
                    className="text-[11.5px] rounded-md border border-[rgba(28,55,73,0.15)] bg-white px-2 py-1 text-[#091520]"
                  >
                    <option value="confirmed">Confirmed</option>
                    <option value="unclear">Unclear</option>
                    <option value="missing">Missing</option>
                  </select>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteItem(item.id);
                    }}
                    aria-label={`Remove ${item.title}`}
                    className="p-1.5 rounded-md text-[#5a6b7a] hover:text-[#c92a35] hover:bg-[#c92a35]/8 btn-ease cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {/* Add Custom Item Row */}
        <div className="px-4 py-2.5 flex gap-2 bg-white/40">
          <input
            type="text"
            aria-label="Add custom deliverable or decision"
            value={newItemTitle}
            onChange={(e) => setNewItemTitle(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addCustomItem()}
            placeholder="Add custom deliverable or decision (marked Missing)..."
            className="flex-1 rounded-lg bg-white border border-[rgba(28,55,73,0.14)] px-3 py-1.5 text-xs text-[#091520] placeholder:text-[#6b7c8c]"
          />
          <button
            type="button"
            onClick={addCustomItem}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-[rgba(28,55,73,0.16)] text-[#091520] hover:bg-[#c8f1ff]/40 btn-ease cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
        </div>
      </div>
    </div>
  );
}
