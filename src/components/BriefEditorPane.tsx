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
  { label: string; badgeClass: string; icon: typeof CheckCircle2 }
> = {
  confirmed: {
    label: "Confirmed",
    badgeClass: "bg-[#0f9a6e]/12 text-[#0f9a6e] border-[#0f9a6e]/30",
    icon: CheckCircle2,
  },
  unclear: {
    label: "Unclear",
    badgeClass: "bg-[#b7741a]/12 text-[#b7741a] border-[#b7741a]/30",
    icon: AlertTriangle,
  },
  missing: {
    label: "To be confirmed",
    badgeClass: "bg-[#e0464f]/12 text-[#e0464f] border-[#e0464f]/30",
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
        ? `Merged reply: ${resolvedIds.length} item(s) flipped to Confirmed with new client quote.`
        : "Reply saved, but no open blockers matched automatically — you can toggle any item manually."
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
                  i.exactQuote ? ` — Quote: "${i.exactQuote}"` : ""
                }`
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
    <div className="glass-panel rounded-2xl p-5 flex flex-col gap-4">
      {/* Top Bar: Summary + Copy Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[rgba(28,55,73,0.1)] pb-3">
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <button
            type="button"
            onClick={() => setFilter("all")}
            className={`px-2.5 py-1 rounded-full border font-medium cursor-pointer transition ${
              filter === "all"
                ? "bg-[#091520] text-white border-[#091520]"
                : "bg-white/75 text-[#3d5163] border-[rgba(28,55,73,0.14)]"
            }`}
          >
            All ({audit.items.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter("confirmed")}
            className={`px-2.5 py-1 rounded-full border font-medium cursor-pointer transition ${
              filter === "confirmed"
                ? "bg-[#0f9a6e] text-white border-[#0f9a6e]"
                : "bg-[#0f9a6e]/10 text-[#0f9a6e] border-[#0f9a6e]/25"
            }`}
          >
            Confirmed ({audit.summary.confirmedCount})
          </button>
          <button
            type="button"
            onClick={() => setFilter("unclear")}
            className={`px-2.5 py-1 rounded-full border font-medium cursor-pointer transition ${
              filter === "unclear"
                ? "bg-[#b7741a] text-white border-[#b7741a]"
                : "bg-[#b7741a]/10 text-[#b7741a] border-[#b7741a]/25"
            }`}
          >
            Unclear ({audit.summary.unclearCount})
          </button>
          <button
            type="button"
            onClick={() => setFilter("missing")}
            className={`px-2.5 py-1 rounded-full border font-medium cursor-pointer transition ${
              filter === "missing"
                ? "bg-[#e0464f] text-white border-[#e0464f]"
                : "bg-[#e0464f]/10 text-[#e0464f] border-[#e0464f]/25"
            }`}
          >
            To be confirmed ({audit.summary.missingCount})
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleCopy("brief")}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#091520] text-white hover:bg-[#13293d] transition cursor-pointer"
          >
            {copiedType === "brief" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedType === "brief" ? "Copied Brief" : "Copy Brief"}
          </button>
        </div>
      </div>

      {/* Deliverables & Requirements Checklist */}
      <div className="flex flex-col gap-2.5">
        {filteredItems.map((item) => {
          const meta = STATUS_META[item.status];
          const StatusIcon = meta.icon;
          const isSelected = item.id === activeItemId;

          return (
            <div
              key={item.id}
              onClick={() => onSelectItem(item.id)}
              className={`rounded-xl bg-white/85 border p-3 transition ${
                isSelected
                  ? "border-[#4bc7f4] ring-2 ring-[#4bc7f4]/30"
                  : "border-[rgba(28,55,73,0.12)] hover:border-[rgba(28,55,73,0.25)]"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5 flex-1 min-w-0">
                  <input
                    type="checkbox"
                    checked={item.checked}
                    onChange={(e) => updateItem(item.id, { checked: e.target.checked })}
                    aria-label={`Mark ${item.title} checked`}
                    className="mt-1 h-4 w-4 rounded border-slate-300 accent-[#091520] cursor-pointer"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 mb-1">
                      <span
                        className={`inline-flex items-center gap-1 text-[10.5px] font-semibold px-2 py-0.5 rounded-full border ${meta.badgeClass}`}
                      >
                        <StatusIcon className="w-3 h-3" />
                        {meta.label}
                      </span>
                      <span className="font-mono text-[10px] uppercase text-[#6b7c8c] px-1.5 py-0.5 rounded bg-slate-100">
                        {item.category}
                      </span>
                      {item.source === "dependency_graph" && (
                        <span className="font-mono text-[10px] text-[#091520] px-1.5 py-0.5 rounded bg-[#c8f1ff]/70 border border-[#4bc7f4]/35">
                          Implied Dependency
                        </span>
                      )}
                      {item.source === "reply_diff" && (
                        <span className="font-mono text-[10px] text-[#0f9a6e] px-1.5 py-0.5 rounded bg-[#0f9a6e]/10 border border-[#0f9a6e]/30">
                          Resolved via Reply
                        </span>
                      )}
                    </div>

                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) => updateItem(item.id, { title: e.target.value })}
                      className="w-full font-semibold text-sm text-[#091520] bg-transparent border-b border-transparent focus:border-[#4bc7f4] focus:outline-none py-0.5"
                    />
                    <input
                      type="text"
                      value={item.detail}
                      onChange={(e) => updateItem(item.id, { detail: e.target.value })}
                      className="w-full text-xs text-[#3d5163] bg-transparent border-b border-transparent focus:border-[#4bc7f4] focus:outline-none py-0.5"
                    />

                    {item.exactQuote && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectItem(item.id);
                        }}
                        className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-mono text-[#3d5163] bg-[#f1f6fb] hover:bg-[#c8f1ff]/50 border border-[rgba(28,55,73,0.12)] rounded px-2 py-0.5 cursor-pointer"
                      >
                        <Quote className="w-3 h-3 text-[#4bc7f4]" />
                        &ldquo;{item.exactQuote}&rdquo;
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <select
                    aria-label="Requirement status"
                    value={item.status}
                    onChange={(e) =>
                      updateItem(item.id, { status: e.target.value as RequirementStatus })
                    }
                    className="text-[11px] rounded-md border border-[rgba(28,55,73,0.15)] bg-white px-1.5 py-1 text-[#3d5163]"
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
                    className="p-1 text-[#6b7c8c] hover:text-[#e0464f] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {/* Add custom checklist item */}
        <div className="flex gap-2">
          <input
            type="text"
            value={newItemTitle}
            onChange={(e) => setNewItemTitle(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addCustomItem()}
            placeholder="Add custom deliverable or decision (marked To be confirmed)..."
            className="flex-1 rounded-xl bg-white/80 border border-[rgba(28,55,73,0.14)] px-3 py-2 text-xs text-[#091520] placeholder:text-[#8e9cab]"
          />
          <button
            type="button"
            onClick={addCustomItem}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold bg-white border border-[rgba(28,55,73,0.16)] text-[#091520] hover:bg-[#c8f1ff]/40 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
        </div>
      </div>

      {/* Prioritized Client Questions */}
      <div className="border-t border-[rgba(28,55,73,0.1)] pt-3.5">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div>
            <h3 className="text-sm font-semibold text-[#091520]">
              Prioritized Questions for Client
            </h3>
            <p className="text-[11.5px] text-[#6b7c8c]">
              Ranked by scope risk. Edit inline and copy directly into WhatsApp or email.
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleCopy("questions")}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#4bc7f4]/25 text-[#091520] border border-[#4bc7f4]/50 hover:bg-[#4bc7f4]/40 transition cursor-pointer"
          >
            {copiedType === "questions" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedType === "questions" ? "Copied Questions" : "Copy Questions"}
          </button>
        </div>

        <div className="flex flex-col gap-2">
          {audit.questions.map((q, idx) => (
            <div
              key={q.id}
              className="rounded-xl bg-white/80 border border-[rgba(28,55,73,0.11)] p-2.5 text-xs"
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="font-semibold text-[#091520]">
                  {idx + 1}. {q.topic}
                </span>
                <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-[#3d5163]">
                  Priority {q.priority}
                </span>
              </div>
              <input
                type="text"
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
            </div>
          ))}
        </div>
      </div>

      {/* Client Reply Diff Loop */}
      <div className="border-t border-[rgba(28,55,73,0.1)] pt-3.5">
        <div className="flex items-center gap-1.5 mb-1.5">
          <GitMerge className="w-4 h-4 text-[#0f9a6e]" />
          <h3 className="text-sm font-semibold text-[#091520]">
            Client Reply Merge (v1 &rarr; v2 Diff)
          </h3>
        </div>
        <p className="text-[11.5px] text-[#6b7c8c] mb-2">
          Paste the client&apos;s reply to resolve open &ldquo;To be confirmed&rdquo; items automatically.
        </p>
        <div className="flex gap-2">
          <textarea
            rows={2}
            value={replyInput}
            onChange={(e) => setReplyInput(e.target.value)}
            placeholder='e.g. "5 pages (Home, Menu, Order, About, Contact). We will send photos. Launch by Friday using Stripe."'
            className="flex-1 rounded-xl bg-white/85 border border-[rgba(28,55,73,0.15)] px-3 py-2 text-xs text-[#091520] placeholder:text-[#8e9cab]"
          />
          <button
            type="button"
            onClick={handleMergeReply}
            className="self-end px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#0f9a6e] text-white hover:bg-[#0c825c] transition cursor-pointer shrink-0"
          >
            Merge Reply
          </button>
        </div>
        {mergeBanner && (
          <p className="mt-1.5 text-xs font-medium text-[#0f9a6e]">{mergeBanner}</p>
        )}
      </div>
    </div>
  );
}
