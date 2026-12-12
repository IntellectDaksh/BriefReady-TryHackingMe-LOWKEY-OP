"use client";

import { useState } from "react";
import {
  Check,
  Copy,
  FileDown,
  GitMerge,
  Lock,
  Plus,
  Quote,
  Trash2,
  AlertTriangle,
  HelpCircle,
  CheckCircle2,
} from "lucide-react";
import { downloadSowPdf } from "@/lib/briefready/exportSowPdf";
import { mergeClientReply } from "@/lib/briefready/replyDiff";
import { validateInlineAnswer } from "@/lib/briefready/spanVerifier";
import {
  DISCIPLINE_LABELS,
  type AuditResult,
  type BriefItem,
  type ClientQuestion,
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
}: Props) {
  const [filter, setFilter] = useState<"all" | RequirementStatus>("all");
  const [copiedType, setCopiedType] = useState<"brief" | "questions" | null>(null);
  const [replyInput, setReplyInput] = useState("");
  const [mergeBanner, setMergeBanner] = useState<string | null>(null);
  const [newItemTitle, setNewItemTitle] = useState("");
  const [inlineAnswers, setInlineAnswers] = useState<Record<string, string>>({});
  const [inlineErrors, setInlineErrors] = useState<Record<string, string>>({});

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

    const addendumPrefix = `\n[Confirmed — ${item.title}]: `;
    const nextRawText = `${audit.rawText.trimEnd()}${addendumPrefix}${answer}`;
    const start = nextRawText.length - answer.length;
    const end = nextRawText.length;

    const nextItems = audit.items.map((it) =>
      it.id === item.id
        ? {
            ...it,
            status: "confirmed" as const,
            detail: `Confirmed specification: ${answer}`,
            exactQuote: answer,
            span: [start, end] as [number, number],
            riskReason: undefined,
            needToKnow: undefined,
            source: "user_filled" as const,
            checked: true,
          }
        : it
    );

    const nextQuestions = audit.questions.filter((q) => q.linkedItemId !== item.id);

    onSyncRawText(nextRawText);
    onChangeAudit({
      ...audit,
      rawText: nextRawText,
      items: nextItems,
      questions: nextQuestions,
      summary: recalcSummary(nextItems),
    });

    setInlineAnswers((prev) => {
      const copy = { ...prev };
      delete copy[item.id];
      return copy;
    });
    onSelectItem(item.id);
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
        : "No open blockers matched automatically — use the Lock input on any item above."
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
      `# BriefReady — Draft Brief & Scope of Work (${DISCIPLINE_LABELS[audit.discipline]})`,
      `**Project Goal:** ${audit.projectGoal}`,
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

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => downloadSowPdf(audit)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white border border-[rgba(28,55,73,0.18)] text-[#091520] hover:bg-[#eef6fc] btn-ease cursor-pointer"
            >
              <FileDown className="w-3.5 h-3.5" />
              Download SOW PDF
            </button>
            <button
              type="button"
              onClick={() => handleCopy("brief")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#091520] text-white hover:bg-[#13293d] btn-ease cursor-pointer"
            >
              {copiedType === "brief" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedType === "brief" ? "Copied Brief" : "Copy Brief"}
            </button>
          </div>
        </div>

        <label htmlFor="project-goal-input" className="sr-only">
          Editable project goal summary
        </label>
        <input
          id="project-goal-input"
          type="text"
          value={audit.projectGoal}
          onChange={(e) => onChangeAudit({ ...audit, projectGoal: e.target.value })}
          className="w-full text-xs text-[#091520] bg-white/80 border border-[rgba(28,55,73,0.12)] rounded-lg px-2.5 py-1.5 focus:border-[#4bc7f4] focus:outline-none"
        />
      </div>

      {/* BLOCK 2: Deliverables & Scope Checklist */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-[rgba(28,55,73,0.1)] bg-white/45">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-[#3d5163]">
          2. Deliverables &amp; Decisions Checklist
        </h3>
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
              { key: "missing", label: `To be confirmed (${audit.summary.missingCount})` },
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
                      <input
                        type="text"
                        aria-label="Requirement detail"
                        value={item.detail}
                        onChange={(e) => updateItem(item.id, { detail: e.target.value })}
                        className="w-full text-xs text-[#3d5163] bg-transparent border-b border-transparent focus:border-[#4bc7f4] focus:outline-none py-0.5"
                      />
                    )}

                    {item.status !== "confirmed" && (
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

      {/* BLOCK 3: Prioritized Client Questions */}
      <div className="border-t border-[rgba(28,55,73,0.12)] px-4 py-3.5 bg-white/50">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div>
            <h3 className="text-sm font-semibold text-[#091520]">3. Questions for Client</h3>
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
                <span
                  className={`inline-flex items-center gap-1.5 text-[10.5px] font-semibold px-2 py-0.5 rounded-full border ${
                    PRIORITY_META[q.priority].textClass
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${PRIORITY_META[q.priority].dotClass}`}
                    aria-hidden="true"
                  />
                  {PRIORITY_META[q.priority].label}
                </span>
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
            placeholder='e.g. "5 pages. Launch by Friday using Stripe." or "9:16 vertical, 45 seconds, raw clips ready."'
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
