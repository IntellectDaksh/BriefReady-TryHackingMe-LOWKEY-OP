"use client";

import { useMemo, useState } from "react";
import { ArrowUpToLine, Check, Copy, FileDown, Link2, Maximize2, X } from "lucide-react";
import {
  downloadChangeOrderPdf,
  formatChangeOrderText,
  generateChangeOrder,
} from "@/lib/briefready/changeOrder";
import { downloadBriefJson, downloadBriefWord, downloadSowPdf } from "@/lib/briefready/exportSowPdf";
import { buildIntakeUrl } from "@/lib/briefready/intakeCodec";
import { mergeClientReply } from "@/lib/briefready/replyDiff";
import { detectMultiTurnConflicts } from "@/lib/briefready/threadParser";
import type { AuditResult, ClientQuestion } from "@/lib/briefready/types";

interface Props {
  audit: AuditResult;
  onChangeAudit: (next: AuditResult) => void;
  onSelectItem?: (id: string) => void;
}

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

export function QuestionsAndMergeSection({ audit, onChangeAudit, onSelectItem }: Props) {
  const [copiedQuestions, setCopiedQuestions] = useState(false);
  const [copyChannel, setCopyChannel] = useState<"email" | "whatsapp" | "slack">("email");
  const [tone, setTone] = useState<"friendly" | "formal" | "firm">("friendly");
  const [severityFilter, setSeverityFilter] = useState<"all" | 1 | 2 | 3>("all");
  const [intakeExpiry, setIntakeExpiry] = useState(false);
  const [intakePin, setIntakePin] = useState("");
  const [copiedIntake, setCopiedIntake] = useState(false);
  const [showAllQuestions, setShowAllQuestions] = useState(false);
  const [bottomTab, setBottomTab] = useState<"reply" | "change_order">("reply");

  // Reply Simulator state
  const [replyInput, setReplyInput] = useState("");
  const [mergeBanner, setMergeBanner] = useState<string | null>(null);

  // Change Order state
  const [baselineAudit, setBaselineAudit] = useState<AuditResult | null>(null);
  const [followupInput, setFollowupInput] = useState("");
  const [copiedCo, setCopiedCo] = useState(false);
  const [copiedSingleId, setCopiedSingleId] = useState<string | null>(null);
  const [customMessage, setCustomMessage] = useState<string | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [modalDraft, setModalDraft] = useState("");

  const moveQuestionToTop = (id: string) => {
    const target = audit.questions.find((q) => q.id === id);
    if (!target) return;
    onChangeAudit({
      ...audit,
      questions: [target, ...audit.questions.filter((q) => q.id !== id)],
    });
  };

  const copySingleQuestion = async (q: ClientQuestion) => {
    const text = `${q.topic}: ${q.question}${q.options.length ? "\n" + q.options.join("\n") : ""}`;
    await navigator.clipboard.writeText(text);
    setCopiedSingleId(q.id);
    setTimeout(() => setCopiedSingleId(null), 1500);
  };

  const filteredQuestions =
    severityFilter === "all"
      ? audit.questions
      : audit.questions.filter((q) => q.priority === severityFilter);
  const visibleQuestions = showAllQuestions ? filteredQuestions : filteredQuestions.slice(0, 5);
  const conflicts = useMemo(() => detectMultiTurnConflicts(audit.rawText), [audit.rawText]);
  const [overrideConflictHold, setOverrideConflictHold] = useState(false);

  const livePreview = useMemo(() => {
    if (!replyInput.trim()) return null;
    return mergeClientReply(audit, replyInput);
  }, [audit, replyInput]);

  const activeBaseline = baselineAudit ?? audit;
  const changeOrder = useMemo(() => {
    if (!followupInput.trim()) return null;
    return generateChangeOrder(activeBaseline, followupInput);
  }, [activeBaseline, followupInput]);

  const updateQuestion = (id: string, questionText: string) => {
    const nextQ: ClientQuestion[] = audit.questions.map((q) =>
      q.id === id ? { ...q, question: questionText } : q
    );
    onChangeAudit({ ...audit, questions: nextQ });
  };

  const formatQuestionsText = () => {
    const toneIntro =
      tone === "formal"
        ? "Thank you for sharing the project details. Prior to issuing a formal quotation and timeline, please confirm the following items:"
        : tone === "firm"
        ? "To prevent scope delays or extra charges later, we need these exact details locked before work or quoting begins:"
        : "Thanks for sharing your project request! Before we lock the final scope, timeline, and quote, could you confirm these quick details?";

    if (copyChannel === "email") {
      const lines = [
        `Subject: Quick clarifications before we finalize your ${audit.discipline} quote`,
        ``,
        `Hi there,`,
        ``,
        toneIntro,
        ``,
      ];
      filteredQuestions.forEach((q, idx) => {
        lines.push(`${idx + 1}. ${q.topic}`);
        lines.push(`   ${q.question}`);
        if (q.options.length > 0) {
          lines.push(`   Options: ${q.options.join("  |  ")}`);
        }
        lines.push(``);
      });
      lines.push(`Once confirmed, I'll send over the locked scope & kickoff schedule.`, ``, `Best regards,`);
      return lines.join("\n");
    }
    if (copyChannel === "whatsapp") {
      const lines = [
        tone === "firm"
          ? `Hey! Please confirm these before we lock the quote & start:`
          : `Hey! Quick questions before we lock the quote & timeline:`,
        ``,
      ];
      filteredQuestions.forEach((q, idx) => {
        lines.push(`*${idx + 1}. ${q.topic}*`);
        lines.push(q.question);
        if (q.options.length > 0) {
          q.options.forEach((opt) => lines.push(`• ${opt}`));
        }
        lines.push(``);
      });
      return lines.join("\n").trim();
    }
    const lines = [
      `> *Scope Clarifications Needed (${filteredQuestions.length})*`,
      ``,
    ];
    filteredQuestions.forEach((q, idx) => {
      lines.push(`• *${idx + 1}. ${q.topic}*`);
      lines.push(`  ${q.question}`);
      if (q.options.length > 0) {
        lines.push(`  _${q.options.join("  /  ")}_`);
      }
      lines.push(``);
    });
    return lines.join("\n").trim();
  };

  const activeMessageText = customMessage ?? formatQuestionsText();

  const handleCopyQuestions = async () => {
    await navigator.clipboard.writeText(activeMessageText);
    setCopiedQuestions(true);
    setTimeout(() => setCopiedQuestions(false), 2000);
  };

  const handleShareIntake = async () => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const url = buildIntakeUrl(audit, origin, {
      expiresInDays: intakeExpiry ? 7 : undefined,
      pin: /^\d{4}$/.test(intakePin) ? intakePin : undefined,
    });
    await navigator.clipboard.writeText(url);
    setCopiedIntake(true);
    setTimeout(() => setCopiedIntake(false), 2200);
  };

  const handleMergeReply = () => {
    if (!replyInput.trim()) return;
    const { updated, resolvedIds } = mergeClientReply(audit, replyInput);
    onChangeAudit(updated);
    setMergeBanner(
      resolvedIds.length > 0
        ? `Merged reply: ${resolvedIds.length} blocker(s) flipped to Confirmed.`
        : "No open blockers matched automatically â€” use the inline Lock input on any item."
    );
    setReplyInput("");
  };

  const handleCopyChangeOrder = async () => {
    if (!changeOrder) return;
    await navigator.clipboard.writeText(formatChangeOrderText(changeOrder));
    setCopiedCo(true);
    setTimeout(() => setCopiedCo(false), 2000);
  };

  return (
    <section className="workbench-surface rounded-xl overflow-hidden">
      {/* Header + Copy + Share Intake */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 border-b border-[rgba(28,55,73,0.11)] bg-white/55">
        <div>
          <h2 className="text-sm font-semibold text-[#091520]">
            3. Short, Prioritised Questions for Client
          </h2>
          <p className="text-[11.5px] text-[#5a6b7a]">
            Top {visibleQuestions.length} of {audit.questions.length} scope-risk questions. Edit inline, copy, or send a client intake link.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-1 text-[11px] text-[#3d5163] cursor-pointer">
            <input
              type="checkbox"
              checked={intakeExpiry}
              onChange={(e) => setIntakeExpiry(e.target.checked)}
              className="rounded"
            />
            7d expiry
          </label>
          <input
            type="text"
            maxLength={4}
            inputMode="numeric"
            value={intakePin}
            onChange={(e) => setIntakePin(e.target.value.replace(/\D/g, "").slice(0, 4))}
            placeholder="PIN"
            title="Optional 4-digit PIN for intake link"
            className="w-12 rounded-md px-1.5 py-1 text-[11px] font-mono bg-white/80 border border-[rgba(28,55,73,0.16)] text-[#091520] outline-none"
          />
          <button
            type="button"
            disabled={conflicts.length > 0 && !overrideConflictHold}
            onClick={handleShareIntake}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/85 text-[#091520] border border-[rgba(28,55,73,0.16)] hover:bg-[#eef6fc] disabled:opacity-45 disabled:cursor-not-allowed btn-ease cursor-pointer"
          >
            {copiedIntake ? <Check className="w-3.5 h-3.5 text-[#0f9a6e]" /> : <Link2 className="w-3.5 h-3.5" />}
            {copiedIntake ? "Intake Link Copied" : conflicts.length > 0 && !overrideConflictHold ? "Hold: Conflict" : "Share Client Intake Link"}
          </button>
          <div className="inline-flex rounded-lg p-0.5 bg-white/75 border border-[rgba(28,55,73,0.14)] text-[11px]">
            {(["friendly", "formal", "firm"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTone(t)}
                className={`px-2 py-1 rounded-md font-medium capitalize btn-ease cursor-pointer ${
                  tone === t ? "bg-[#091520] text-white" : "text-[#3d5163] hover:text-[#091520]"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="inline-flex rounded-lg p-0.5 bg-white/75 border border-[rgba(28,55,73,0.14)] text-[11px]">
            {(["email", "whatsapp", "slack"] as const).map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => setCopyChannel(ch)}
                className={`px-2 py-1 rounded-md font-medium capitalize btn-ease cursor-pointer ${
                  copyChannel === ch ? "bg-[#091520] text-white" : "text-[#3d5163] hover:text-[#091520]"
                }`}
              >
                {ch === "whatsapp" ? "WhatsApp" : ch === "slack" ? "Slack" : "Email"}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={handleCopyQuestions}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#c8f1ff]/65 text-[#091520] border border-[#4bc7f4]/50 hover:bg-[#c8f1ff] btn-ease cursor-pointer"
          >
            {copiedQuestions ? <Check className="w-3.5 h-3.5 text-[#0f9a6e]" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedQuestions
              ? `Copied for ${copyChannel === "whatsapp" ? "WhatsApp" : copyChannel === "slack" ? "Slack" : "Email"}`
              : "Copy Questions"}
          </button>
          <a
            href={`https://mail.google.com/mail/?view=cm&su=${encodeURIComponent(`Quick clarifications before we finalize your ${audit.discipline} quote`)}&body=${encodeURIComponent(activeMessageText)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white/85 text-[#091520] border border-[rgba(28,55,73,0.16)] hover:bg-[#eef6fc] transition-colors"
          >
            Gmail
          </a>
          <a
            href={`mailto:?subject=${encodeURIComponent(`Quick clarifications before we finalize your ${audit.discipline} quote`)}&body=${encodeURIComponent(activeMessageText)}`}
            className="inline-flex items-center px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white/85 text-[#091520] border border-[rgba(28,55,73,0.16)] hover:bg-[#eef6fc] transition-colors"
          >
            Mail
          </a>
          <button
            type="button"
            onClick={() => downloadBriefJson(audit)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white/85 text-[#091520] border border-[rgba(28,55,73,0.16)] hover:bg-[#eef6fc] cursor-pointer"
          >
            <FileDown className="w-3.5 h-3.5" /> JSON
          </button>
          <button
            type="button"
            onClick={() => downloadBriefWord(audit)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white/85 text-[#091520] border border-[rgba(28,55,73,0.16)] hover:bg-[#eef6fc] cursor-pointer"
          >
            <FileDown className="w-3.5 h-3.5" /> Word
          </button>
        </div>
      </div>

      {conflicts.length > 0 && (
        <div className="mx-4 mt-3 rounded-lg bg-[#b7741a]/12 border border-[#b7741a]/30 px-3.5 py-2.5 text-xs text-[#9a5b0c] dark:text-[#fbcf7d] flex flex-wrap items-center justify-between gap-2">
          <div>
            <strong>Conflict Hold:</strong> {conflicts.map((c) => c.message).join(" ")}
          </div>
          <button
            type="button"
            onClick={() => setOverrideConflictHold((v) => !v)}
            className="underline font-semibold cursor-pointer shrink-0"
          >
            {overrideConflictHold ? "Re-lock Share" : "Override & Unlock Share"}
          </button>
        </div>
      )}

      {/* Severity Filter Bar */}
      <div className="flex flex-wrap items-center gap-1.5 px-4 pt-2.5 text-[11px]">
        <span className="text-[#5a6b7a] font-medium mr-1">Severity:</span>
        {(
          [
            { id: "all", label: "All" },
            { id: 1, label: "P1 Blocker" },
            { id: 2, label: "P2 Scope" },
            { id: 3, label: "P3 Nice-to-Have" },
          ] as const
        ).map((sev) => (
          <button
            key={String(sev.id)}
            type="button"
            onClick={() => setSeverityFilter(sev.id)}
            className={`px-2.5 py-0.5 rounded-full font-semibold border cursor-pointer transition-colors ${
              severityFilter === sev.id
                ? "bg-[#091520] text-white border-[#091520]"
                : "bg-white/70 text-[#3d5163] border-black/10 hover:bg-white"
            }`}
          >
            {sev.label}
          </button>
        ))}
      </div>

      {/* Live Formatted Channel Preview (Updates Immediately on Email / WhatsApp / Slack Switch) */}
      <div className="px-4 pt-3 pb-1 bg-white/45 dark:bg-transparent">
        <div
          className={`rounded-xl border p-3.5 text-xs transition-colors ${
            copyChannel === "whatsapp"
              ? "bg-[#e7f8ed]/85 dark:bg-[#0f291e]/70 border-[#0f9a6e]/25"
              : copyChannel === "slack"
                ? "bg-[#f4f1fa]/85 dark:bg-[#1a1528]/70 border-[#7c3aed]/20"
                : "bg-white/90 dark:bg-[#0d172a]/85 border-[rgba(28,55,73,0.14)] dark:border-white/12"
          }`}
        >
          <div className="flex items-center justify-between mb-1.5">
            <span className="font-mono text-[10.5px] uppercase tracking-wider font-semibold text-[#3d5163] dark:text-[#cbd5e1]">
              {copyChannel === "email"
                ? "Email Preview"
                : copyChannel === "whatsapp"
                  ? "WhatsApp Message Preview"
                  : "Slack Thread Preview"}
            </span>
            <span className="text-[10.5px] text-[#5a6b7a] dark:text-[#94a3b8]">
              Ready to copy &amp; send
            </span>
            <button
              type="button"
              onClick={() => {
                setModalDraft(activeMessageText);
                setShowEditModal(true);
              }}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-black/5 dark:bg-white/10 text-[#091520] dark:text-[#f1f5f9] hover:bg-black/10 dark:hover:bg-white/20 cursor-pointer"
            >
              <Maximize2 className="w-3 h-3" />
              Edit
            </button>
          </div>
          <pre className="whitespace-pre-wrap font-sans text-[12px] leading-relaxed text-[#091520] dark:text-[#f1f5f9] max-h-44 overflow-y-auto">
            {activeMessageText}
          </pre>
        </div>
      </div>

      {showEditModal && (
        <div
          onClick={() => setShowEditModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-md p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-2xl border border-black/10 dark:border-white/15 bg-white dark:bg-[#0d172a] p-5 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-base text-[#091520] dark:text-[#f1f5f9]">
                Edit Client Questions ({copyChannel.toUpperCase()})
              </h3>
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                aria-label="Close editor"
                className="p-1.5 rounded-lg text-[#3d5163] dark:text-[#cbd5e1] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <textarea
              rows={14}
              value={modalDraft}
              onChange={(e) => setModalDraft(e.target.value)}
              className="w-full rounded-xl border border-black/15 dark:border-white/15 bg-white dark:bg-[#132038] p-3.5 text-xs leading-relaxed text-[#091520] dark:text-[#f1f5f9] focus:border-[#4bc7f4] focus:outline-none"
            />
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setCustomMessage(null);
                  setModalDraft(formatQuestionsText());
                }}
                className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#5a6b7a] hover:text-[#091520] dark:hover:text-white cursor-pointer"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => {
                  setCustomMessage(modalDraft);
                  setShowEditModal(false);
                }}
                className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-[#091520] dark:bg-[#38bdf8] text-white dark:text-[#091520] cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Horizontal Multi-Column Questions Grid */}
      <div className="p-4 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 bg-white/45">
        {visibleQuestions.map((q, idx) => (
          <div
            key={q.id}
            onClick={() => q.linkedItemId && onSelectItem?.(q.linkedItemId)}
            className="rounded-lg bg-white/85 border border-[rgba(28,55,73,0.12)] p-3 text-xs flex flex-col justify-between gap-2 hover:border-[#4bc7f4] transition-colors cursor-pointer"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-1.5">
                <span className="font-semibold text-[#091520] leading-snug">
                  {idx + 1}. {q.topic}
                </span>
                <div className="flex items-center gap-1 shrink-0">
                  {idx > 0 && (
                    <button
                      type="button"
                      onClick={() => moveQuestionToTop(q.id)}
                      title="Pin question to top"
                      aria-label={`Pin ${q.topic} to top`}
                      className="p-1 rounded text-[#5a6b7a] hover:text-[#091520] hover:bg-[#eef6fc] cursor-pointer"
                    >
                      <ArrowUpToLine className="w-3 h-3" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void copySingleQuestion(q)}
                    title="Copy single question"
                    aria-label={`Copy ${q.topic}`}
                    className="p-1 rounded text-[#5a6b7a] hover:text-[#091520] hover:bg-[#eef6fc] cursor-pointer"
                  >
                    {copiedSingleId === q.id ? (
                      <Check className="w-3 h-3 text-[#0f9a6e]" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                  </button>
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
              </div>

              <textarea
                rows={q.question.length > 85 ? 3 : 2}
                aria-label={`Question ${idx + 1}`}
                value={q.question}
                onChange={(e) => updateQuestion(q.id, e.target.value)}
                className="w-full resize-none text-[#091520] leading-relaxed bg-transparent border-b border-transparent focus:border-[#4bc7f4] focus:outline-none py-0.5"
              />
            </div>

            {q.options.length > 0 && (
              <div className="pt-1.5 border-t border-[rgba(28,55,73,0.08)] text-[11px] text-[#3d5163] space-y-0.5">
                {q.options.map((opt, i) => (
                  <div key={i}>{opt}</div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {audit.questions.length > 5 && (
        <div className="px-4 pb-3 bg-white/45 flex justify-end">
          <button
            type="button"
            onClick={() => setShowAllQuestions((v) => !v)}
            className="text-xs font-medium text-[#3d5163] hover:text-[#091520] underline underline-offset-2 cursor-pointer"
          >
            {showAllQuestions
              ? "Show top 5 priority questions"
              : `Show all ${audit.questions.length} questions`}
          </button>
        </div>
      )}

      <div className="border-t border-[rgba(28,55,73,0.12)] px-4 py-3 bg-[#f7f9ff]/75 flex items-center justify-between gap-2">
        <span className="text-[11.5px] text-[#5a6b7a]">Ready to share? Export your current scope of work as a formatted PDF.</span>
        <button type="button" onClick={() => downloadSowPdf(audit)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white text-[#091520] border border-[rgba(28,55,73,0.18)] hover:bg-[#eef6fc] btn-ease cursor-pointer">
          <FileDown className="w-3.5 h-3.5" />
          Export Current SOW PDF
        </button>
      </div>
    </section>
  );
}
