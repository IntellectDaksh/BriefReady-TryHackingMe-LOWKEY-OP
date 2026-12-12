"use client";

import { useState } from "react";
import {
  Check,
  Copy,
  GitMerge,
  Plus,
  Quote,
  Trash2,
  AlertTriangle,
  HelpCircle,
  CheckCircle2,
} from "lucide-react";
import { mergeClientReply } from "@/lib/briefready/replyDiff";
import type {
  AuditResult,
  BriefItem,
  ClientQuestion,
  RequirementCategory,
  RequirementStatus,
} from "@/lib/briefready/types";

interface Props {
  audit: AuditResult;
  onChangeAudit: (next: AuditResult) => void;
  activeItemId: string | null;
  onSelectItem: (id: string) => void;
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
    label: "To be confirmed",
    textClass: "text-[#c92a35]",
    icon: HelpCircle,
  },
};

export function BriefEditorPane({ audit, onChangeAudit, activeItemId, onSelectItem }: Props) {
  const [filter, setFilter] = useState<"all" | RequirementStatus>("all");
  const [copiedType, setCopiedType] = useState<"brief" | "questions" | null>(null);
  const [replyInput, setReplyInput] = useState("");
  const [mergeBanner, setMergeBanner] = useState<string | null>(null);
  const [newItemTitle, setNewItemTitle] = useState("");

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

  const addCustomItem = () => {
    const title = newItemTitle.trim();
    if (!title) return;
    const nextItem: BriefItem = {
      id: `custom-${Date.now()}`,
      category: "deliverable" as RequirementCategory,
      status: "missing",
      title,
      detail: "Added manually — To be confirmed with client.",
      source: "explicit",
      checked: false,
    };
    const nextItems = [...audit.items, nextItem];
    onChangeAudit({ ...audit, items: nextItems, summary: recalcSummary(nextItems) });
    setNewItemTitle("");
  };

  const updateQuestion = (id: string, questionText: string) => {
    const nextQ: ClientQuestion[] = audit.questions.map((q) =>
      q.id === id ? { ...q, question: questionText } : q
    );
    onChangeAudit({ ...audit, questions: nextQ });
  };

  const handleMergeReply = () => {
    if (!replyInput.trim()) return;
    const { updated, resolvedIds } = mergeClientReply(audit, replyInput);
    onChangeAudit(updated);
    setMergeBanner(
      resolvedIds.length > 0
        ? `Merged reply: ${resolvedIds.length} item(s) confirmed with client quote.`
        : "No open blockers matched automatically — toggle any item manually above."
    );
    setReplyInput("");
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
      "# BriefReady — Draft Scope & Deliverables Checklist",
      `> Original Request: "${audit.rawText.trim()}"`,
      "",
      section("Confirmed Requirements", confirmed),
      section("Unclear Wording (Needs Clarification)", unclear),
      section("Missing Decisions (To be confirmed)", missing),
      "## Questions for Client",
      formatQuestionsText(),
    ].join("\n");
  };

  const handleCopy = async (type: "brief" | "questions") => {
    const text = type === "brief" ? formatBriefMarkdown() : formatQuestionsText();
    await navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2000);
  };

  const filteredItems =
    filter === "all" ? audit.items : audit.items.filter((i) => i.status === filter);

  return (
    <div className="workbench-surface rounded-xl flex flex-col overflow-hidden">
      {/* Toolbar: Segmented Filter + Copy Brief */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-[rgba(28,55,73,0.11)] bg-white/50">
        <div
          role="tablist"
          aria-label="Filter brief items by status"
          className="inline-flex items-center rounded-lg bg-[#eef3fa] p-0.5 border border-[rgba(28,55,73,0.1)] text-xs tabular-nums"
        >
          {(
            [
              { key: "all", label: `All (${audit.items.length})` },
              { key: "confirmed", label: `Confirmed (${audit.summary.confirmedCount})` },
              { key: "unclear", label: `Unclear (${audit.summary.unclearCount})` },
              { key: "missing", label: `To be confirmed (${audit.summary.missingCount})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={filter === tab.key}
              onClick={() => setFilter(tab.key)}
              className={`px-2.5 py-1 rounded-md font-medium btn-ease cursor-pointer ${
                filter === tab.key
                  ? "bg-white text-[#091520] shadow-xs"
                  : "text-[#3d5163] hover:text-[#091520]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => handleCopy("brief")}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#091520] text-white hover:bg-[#13293d] btn-ease cursor-pointer"
        >
          {copiedType === "brief" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          {copiedType === "brief" ? "Copied Brief" : "Copy Brief"}
        </button>
      </div>

      {/* Checklist Rows (Flat hairline-divided rows, zero nested card clutter) */}
      <div className="divide-y divide-[rgba(28,55,73,0.1)] bg-white/60">
        {filteredItems.map((item) => {
          const meta = STATUS_META[item.status];
          const StatusIcon = meta.icon;
          const isSelected = item.id === activeItemId;

          return (
            <div
              key={item.id}
              onClick={() => onSelectItem(item.id)}
              className={`px-4 py-3 transition-colors ${
                isSelected ? "bg-[#eef6fc]" : "hover:bg-white/80"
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
                    <input
                      type="text"
                      aria-label="Requirement detail"
                      value={item.detail}
                      onChange={(e) => updateItem(item.id, { detail: e.target.value })}
                      className="w-full text-xs text-[#3d5163] bg-transparent border-b border-transparent focus:border-[#4bc7f4] focus:outline-none py-0.5"
                    />

                    {item.status !== "confirmed" && item.needToKnow && (
                      <p className="mt-1 text-xs text-[#091520] bg-[#f8fbff] border border-[rgba(28,55,73,0.1)] rounded-md px-2 py-1">
                        <span className="font-semibold text-[#3d5163]">Need to know: </span>
                        {item.needToKnow}
                      </p>
                    )}

                    {item.exactQuote && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectItem(item.id);
                        }}
                        className="mt-1 inline-flex items-center gap-1 text-[11px] font-mono text-[#3d5163] hover:text-[#091520] bg-[#f1f6fb] hover:bg-[#c8f1ff]/55 border border-[rgba(28,55,73,0.12)] rounded px-2 py-0.5 btn-ease cursor-pointer"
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
                    <option value="missing">To be confirmed</option>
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
            placeholder="Add custom deliverable or decision (marked To be confirmed)..."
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

      {/* Prioritized Client Questions */}
      <div className="border-t border-[rgba(28,55,73,0.12)] px-4 py-3.5 bg-white/50">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div>
            <h3 className="text-sm font-semibold text-[#091520]">Questions for Client</h3>
            <p className="text-[11.5px] text-[#5a6b7a]">
              Prioritized by scope risk. Edit inline and copy into WhatsApp or email.
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleCopy("questions")}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#c8f1ff]/65 text-[#091520] border border-[#4bc7f4]/50 hover:bg-[#c8f1ff] btn-ease cursor-pointer"
          >
            {copiedType === "questions" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedType === "questions" ? "Copied Questions" : "Copy Questions"}
          </button>
        </div>

        <ol className="divide-y divide-[rgba(28,55,73,0.08)] border border-[rgba(28,55,73,0.11)] rounded-lg bg-white/80">
          {audit.questions.map((q, idx) => (
            <li key={q.id} className="px-3 py-2.5 text-xs">
              <div className="flex items-center justify-between gap-2 mb-0.5">
                <span className="font-semibold text-[#091520]">
                  {idx + 1}. {q.topic}
                </span>
                <span className="font-mono text-[10.5px] font-medium text-[#3d5163]">P{q.priority}</span>
              </div>
              <input
                type="text"
                aria-label={`Question ${idx + 1}`}
                value={q.question}
                onChange={(e) => updateQuestion(q.id, e.target.value)}
                className="w-full text-[#091520] bg-transparent border-b border-transparent focus:border-[#4bc7f4] focus:outline-none py-0.5"
              />
              {q.options.length > 0 && (
                <div className="mt-1 pl-2 text-[11px] text-[#3d5163] space-y-0.5">
                  {q.options.map((opt, i) => (
                    <div key={i}>{opt}</div>
                  ))}
                </div>
              )}
            </li>
          ))}
        </ol>
      </div>

      {/* Client Reply Merge Diff */}
      <div className="border-t border-[rgba(28,55,73,0.12)] px-4 py-3.5 bg-[#f7f9ff]/70">
        <div className="flex items-center gap-1.5 mb-1">
          <GitMerge className="w-4 h-4 text-[#0f9a6e]" />
          <h3 className="text-sm font-semibold text-[#091520]">Client Reply Merge</h3>
        </div>
        <p className="text-[11.5px] text-[#5a6b7a] mb-2">
          Paste the client&apos;s follow-up reply to resolve open &ldquo;To be confirmed&rdquo; items.
        </p>
        <div className="flex gap-2">
          <textarea
            rows={2}
            aria-label="Client follow-up reply"
            value={replyInput}
            onChange={(e) => setReplyInput(e.target.value)}
            placeholder='e.g. "5 pages (Home, Menu, Order, About, Contact). We will send photos. Launch by Friday using Stripe."'
            className="flex-1 rounded-lg bg-white border border-[rgba(28,55,73,0.15)] px-3 py-2 text-xs text-[#091520] placeholder:text-[#6b7c8c]"
          />
          <button
            type="button"
            onClick={handleMergeReply}
            className="self-end px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#0f9a6e] text-white hover:bg-[#0c825c] btn-ease cursor-pointer shrink-0"
          >
            Merge Reply
          </button>
        </div>
        {mergeBanner && (
          <p aria-live="polite" className="mt-1.5 text-xs font-medium text-[#0f9a6e]">
            {mergeBanner}
          </p>
        )}
      </div>
    </div>
  );
}
