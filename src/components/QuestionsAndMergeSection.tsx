"use client";

import { useState } from "react";
import { Check, Copy, GitMerge } from "lucide-react";
import { mergeClientReply } from "@/lib/briefready/replyDiff";
import type { AuditResult, ClientQuestion } from "@/lib/briefready/types";

interface Props {
  audit: AuditResult;
  onChangeAudit: (next: AuditResult) => void;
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

export function QuestionsAndMergeSection({ audit, onChangeAudit }: Props) {
  const [copiedQuestions, setCopiedQuestions] = useState(false);
  const [showAllQuestions, setShowAllQuestions] = useState(false);
  const [replyInput, setReplyInput] = useState("");
  const [mergeBanner, setMergeBanner] = useState<string | null>(null);

  const visibleQuestions = showAllQuestions ? audit.questions : audit.questions.slice(0, 5);

  const updateQuestion = (id: string, questionText: string) => {
    const nextQ: ClientQuestion[] = audit.questions.map((q) =>
      q.id === id ? { ...q, question: questionText } : q
    );
    onChangeAudit({ ...audit, questions: nextQ });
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

  const handleCopyQuestions = async () => {
    await navigator.clipboard.writeText(formatQuestionsText());
    setCopiedQuestions(true);
    setTimeout(() => setCopiedQuestions(false), 2000);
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

  return (
    <section className="workbench-surface rounded-xl overflow-hidden">
      {/* Header + Copy */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 border-b border-[rgba(28,55,73,0.11)] bg-white/55">
        <div>
          <h2 className="text-sm font-semibold text-[#091520]">
            3. Short, Prioritised Questions for Client
          </h2>
          <p className="text-[11.5px] text-[#5a6b7a]">
            Top {visibleQuestions.length} of {audit.questions.length} scope-risk questions. Edit inline and copy to send to the client.
          </p>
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

      {/* Horizontal Multi-Column Questions Grid */}
      <div className="p-4 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 bg-white/45">
        {visibleQuestions.map((q, idx) => (
          <div
            key={q.id}
            className="rounded-lg bg-white/85 border border-[rgba(28,55,73,0.12)] p-3 text-xs flex flex-col justify-between gap-2"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-1.5">
                <span className="font-semibold text-[#091520] leading-snug">
                  {idx + 1}. {q.topic}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 text-[10.5px] font-semibold px-2 py-0.5 rounded-full border shrink-0 ${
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
              <textarea
                rows={2}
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

      {/* Horizontal Client Reply Merge Bar */}
      <div className="border-t border-[rgba(28,55,73,0.12)] px-4 py-3.5 bg-[#f7f9ff]/75">
        <div className="flex flex-col md:flex-row md:items-center gap-3">
          <div className="md:w-72 shrink-0">
            <div className="flex items-center gap-1.5 mb-0.5">
              <GitMerge className="w-4 h-4 text-[#0f9a6e]" />
              <h3 className="text-sm font-semibold text-[#091520]">Client Reply Merge</h3>
            </div>
            <p className="text-[11.5px] text-[#5a6b7a]">
              Paste the client&apos;s follow-up reply to resolve open &ldquo;Missing&rdquo; items.
            </p>
          </div>

          <div className="flex-1 flex flex-col sm:flex-row gap-2">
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
              className="sm:self-end px-4 py-2 rounded-lg text-xs font-semibold bg-[#0f9a6e] text-white hover:bg-[#0c825c] btn-ease cursor-pointer shrink-0"
            >
              Merge Reply
            </button>
          </div>
        </div>
        {mergeBanner && (
          <p aria-live="polite" className="mt-1.5 text-xs font-medium text-[#0f9a6e]">
            {mergeBanner}
          </p>
        )}
      </div>
    </section>
  );
}
