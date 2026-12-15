"use client";

import { useMemo, useState } from "react";
import { ArrowUpToLine, Check, Copy, FileDown, FileDiff, GitMerge, Link2, Lock } from "lucide-react";
import {
  downloadChangeOrderPdf,
  formatChangeOrderText,
  generateChangeOrder,
} from "@/lib/briefready/changeOrder";
import { downloadSowPdf } from "@/lib/briefready/exportSowPdf";
import { buildIntakeUrl } from "@/lib/briefready/intakeCodec";
import { mergeClientReply } from "@/lib/briefready/replyDiff";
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

  const visibleQuestions = showAllQuestions ? audit.questions : audit.questions.slice(0, 5);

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
    if (copyChannel === "email") {
      const lines = [
        `Subject: Quick clarifications before we finalize your ${audit.discipline} quote`,
        ``,
        `Hi there,`,
        ``,
        `Thanks for sharing your project request! Before we lock the final scope, timeline, and quote, could you confirm these quick details?`,
        ``,
      ];
      audit.questions.forEach((q, idx) => {
        lines.push(`${idx + 1}. ${q.topic} — ${q.question}`);
        if (q.options.length > 0) {
          lines.push(`   Options: ${q.options.join(" | ")}`);
        }
      });
      lines.push(``, `Once confirmed, I'll send over the locked scope & kickoff schedule.`, `Best regards,`);
      return lines.join("\n");
    }
    if (copyChannel === "whatsapp") {
      const lines = [
        `Hey! Quick questions before we lock the quote & timeline 👇`,
        ``,
      ];
      audit.questions.forEach((q, idx) => {
        lines.push(`*${idx + 1}. ${q.topic}*`);
        lines.push(q.question);
        if (q.options.length > 0) {
          q.options.forEach((opt) => lines.push(`• ${opt}`));
        }
        lines.push(``);
      });
      return lines.join("\n").trim();
    }
    // Slack format
    const lines = [
      `> *Scope Clarifications Needed (${audit.questions.length})*`,
      ``,
    ];
    audit.questions.forEach((q, idx) => {
      lines.push(`• *${idx + 1}. ${q.topic}:* ${q.question}`);
      if (q.options.length > 0) {
        lines.push(`  _${q.options.join("  /  ")}_`);
      }
    });
    return lines.join("\n");
  };

  const handleCopyQuestions = async () => {
    await navigator.clipboard.writeText(formatQuestionsText());
    setCopiedQuestions(true);
    setTimeout(() => setCopiedQuestions(false), 2000);
  };

  const handleShareIntake = async () => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const url = buildIntakeUrl(audit, origin);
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
        : "No open blockers matched automatically — use the inline Lock input on any item."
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
          <button
            type="button"
            onClick={handleShareIntake}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/85 text-[#091520] border border-[rgba(28,55,73,0.16)] hover:bg-[#eef6fc] btn-ease cursor-pointer"
          >
            {copiedIntake ? <Check className="w-3.5 h-3.5 text-[#0f9a6e]" /> : <Link2 className="w-3.5 h-3.5" />}
            {copiedIntake ? "Intake Link Copied" : "Share Client Intake Link"}
          </button>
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
            {copiedQuestions ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedQuestions ? "Copied Questions" : "Copy Questions"}
          </button>
        </div>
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
          </div>
          <pre className="whitespace-pre-wrap font-sans text-[12px] leading-relaxed text-[#091520] dark:text-[#f1f5f9] max-h-40 overflow-y-auto">
            {formatQuestionsText()}
          </pre>
        </div>
      </div>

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

      {/* Bottom Workbench Tabs: Reply Diff Simulator | Change Order Generator */}
      <div className="border-t border-[rgba(28,55,73,0.12)] px-4 py-4 bg-[#f7f9ff]/75 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex rounded-lg p-0.5 bg-white/70 border border-[rgba(28,55,73,0.14)]">
            <button
              type="button"
              onClick={() => setBottomTab("reply")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold btn-ease cursor-pointer ${
                bottomTab === "reply"
                  ? "bg-[#091520] text-white"
                  : "text-[#3d5163] hover:text-[#091520]"
              }`}
            >
              <GitMerge className="w-3.5 h-3.5" />
              Client Reply Simulator & Live Diff
            </button>
            <button
              type="button"
              onClick={() => setBottomTab("change_order")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold btn-ease cursor-pointer ${
                bottomTab === "change_order"
                  ? "bg-[#091520] text-white"
                  : "text-[#3d5163] hover:text-[#091520]"
              }`}
            >
              <FileDiff className="w-3.5 h-3.5" />
              Change Order Generator (Post-Lock Diff)
            </button>
          </div>

          <button
            type="button"
            onClick={() => downloadSowPdf(audit)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white border border-[rgba(28,55,73,0.15)] text-[#091520] hover:bg-[#eef6fc] btn-ease cursor-pointer"
          >
            <FileDown className="w-3.5 h-3.5" />
            Export Current SOW PDF
          </button>
        </div>

        {bottomTab === "reply" ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
            <div className="lg:col-span-6 space-y-2">
              <textarea
                rows={3}
                aria-label="Client follow-up reply"
                value={replyInput}
                onChange={(e) => setReplyInput(e.target.value)}
                placeholder='Paste client reply: e.g. "5 pages (Home, About, Menu, Contact, Order). Launch by Friday using Stripe. We will send photos."'
                className="w-full rounded-lg bg-white border border-[rgba(28,55,73,0.15)] px-3 py-2 text-xs text-[#091520] placeholder:text-[#6b7c8c]"
              />
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={!replyInput.trim()}
                  onClick={handleMergeReply}
                  className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-[#0f9a6e] text-white hover:bg-[#0c825c] disabled:opacity-50 btn-ease cursor-pointer"
                >
                  Apply & Merge into Brief
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setReplyInput(
                      "5 pages using a shared template. We will send copy and photos. Launch by Friday on Vercel with 2 revisions."
                    )
                  }
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white border border-[rgba(28,55,73,0.14)] text-[#3d5163] hover:text-[#091520] btn-ease cursor-pointer"
                >
                  Load Sample Reply
                </button>
              </div>
              {mergeBanner && (
                <p aria-live="polite" className="text-xs font-medium text-[#0f9a6e]">
                  {mergeBanner}
                </p>
              )}
            </div>

            {/* Live Side-by-Side Diff Preview */}
            <div className="lg:col-span-6 rounded-lg bg-white/80 border border-[rgba(28,55,73,0.12)] p-3 text-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#091520]">Live Diff Preview</span>
                <span className="font-mono text-[11px] text-[#5a6b7a]">
                  {livePreview
                    ? `${livePreview.resolvedIds.length} newly resolved`
                    : "Type a reply to preview"}
                </span>
              </div>

              {livePreview && livePreview.resolvedIds.length > 0 ? (
                <div className="space-y-1.5">
                  {livePreview.updated.items
                    .filter((i) => livePreview.resolvedIds.includes(i.id))
                    .map((item) => (
                      <div
                        key={item.id}
                        className="rounded-md px-2.5 py-1.5 bg-[#0f9a6e]/10 border border-[#0f9a6e]/25 text-[#091520] animate-panel-in"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-[#0f9a6e]">+ Resolved: {item.title}</span>
                          <span className="text-[10px] line-through text-[#c92a35]">Missing</span>
                        </div>
                        <div className="text-[11px] text-[#3d5163]">{item.detail}</div>
                      </div>
                    ))}
                  <div className="text-[11px] text-[#5a6b7a] pt-1">
                    Remaining open risks:{" "}
                    <span className="font-semibold text-[#c92a35]">
                      {livePreview.updated.summary.unclearCount +
                        livePreview.updated.summary.missingCount}
                    </span>
                  </div>
                </div>
              ) : (
                <p className="text-[11.5px] text-[#5a6b7a]">
                  Newly resolved blockers appear here in green before you commit them to the brief and SOW.
                </p>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
            <div className="lg:col-span-6 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setBaselineAudit(audit)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#091520] text-white btn-ease cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5" />
                  {baselineAudit ? "Re-Lock SOW v1 Baseline" : "Lock Current SOW as v1 Baseline"}
                </button>
                <span className="text-[11px] font-mono text-[#5a6b7a]">
                  {baselineAudit ? "v1 Baseline Locked" : "Using active brief as v1"}
                </span>
              </div>
              <textarea
                rows={3}
                aria-label="Follow-up client scope request"
                value={followupInput}
                onChange={(e) => setFollowupInput(e.target.value)}
                placeholder='Paste new post-lock client ask: e.g. "Also add user login, Stripe checkout, and 3D animations by Friday."'
                className="w-full rounded-lg bg-white border border-[rgba(28,55,73,0.15)] px-3 py-2 text-xs text-[#091520] placeholder:text-[#6b7c8c]"
              />
            </div>

            <div className="lg:col-span-6 rounded-lg bg-white/80 border border-[rgba(28,55,73,0.12)] p-3 text-xs space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-[#091520]">Change Order Addendum Diff</span>
                {changeOrder && (
                  <span className="font-mono text-[11px] font-semibold text-[#9a5b0c]">
                    Effort: {changeOrder.baselineEffort.totalMultiplier}x → {changeOrder.newEffort.totalMultiplier}x (
                    {changeOrder.effortDelta >= 0 ? "+" : ""}
                    {changeOrder.effortDelta}x)
                  </span>
                )}
              </div>

              {changeOrder ? (
                <div className="space-y-2 animate-panel-in">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono">
                    <span className="px-2 py-0.5 rounded-full bg-[#0f9a6e]/10 text-[#0f9a6e] border border-[#0f9a6e]/25">
                      +{changeOrder.addedItems.length} Deliverables
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#b7741a]/12 text-[#9a5b0c] border border-[#b7741a]/25">
                      {changeOrder.effortDelta >= 0 ? "+" : ""}
                      {changeOrder.effortDelta}x Effort
                    </span>
                  </div>
                  {changeOrder.addedItems.map((i) => (
                    <div
                      key={i.id}
                      className="rounded-md px-2.5 py-1 bg-[#0f9a6e]/10 border border-[#0f9a6e]/25 text-[#0f9a6e] font-medium"
                    >
                      + Added: {i.title}
                    </div>
                  ))}
                  {changeOrder.newRisks.slice(0, 3).map((i) => (
                    <div
                      key={i.id}
                      className="rounded-md px-2.5 py-1 bg-[#b7741a]/12 border border-[#b7741a]/25 text-[#9a5b0c]"
                    >
                      ? New Risk: {i.title}
                    </div>
                  ))}
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleCopyChangeOrder}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-md text-[11.5px] font-semibold bg-[#091520] text-white cursor-pointer"
                    >
                      {copiedCo ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      {copiedCo ? "Copied Change Order" : "Copy Change Order"}
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadChangeOrderPdf(changeOrder)}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-md text-[11.5px] font-semibold bg-white border border-[rgba(28,55,73,0.16)] text-[#091520] cursor-pointer"
                    >
                      <FileDown className="w-3 h-3" />
                      Download Change Order PDF
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-[11.5px] text-[#5a6b7a]">
                  Paste a follow-up request to diff against SOW v1 and generate a formal Change Order Addendum.
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
