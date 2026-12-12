"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check, Copy, ExternalLink } from "lucide-react";
import { LogoMark } from "@/components/LogoMark";
import { SkyBackdrop } from "@/components/SkyBackdrop";
import { decodeIntakePayload } from "@/lib/briefready/intakeCodec";
import { DISCIPLINE_LABELS } from "@/lib/briefready/types";

function ClientIntakeContent() {
  const searchParams = useSearchParams();
  const payload = useMemo(
    () => decodeIntakePayload(searchParams.get("d")),
    [searchParams]
  );

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);

  if (!payload) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 relative">
        <SkyBackdrop isDark={false} />
        <div className="workbench-surface rounded-xl p-6 max-w-md text-center space-y-3">
          <h1 className="text-lg font-bold text-[#091520]">Intake Link Invalid or Expired</h1>
          <p className="text-xs text-[#3d5163]">
            Ask your freelancer or agency to generate a fresh BriefReady client intake link.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#091520] text-white"
          >
            Open BriefReady
          </Link>
        </div>
      </div>
    );
  }

  const answeredCount = payload.questions.filter((q) => (answers[q.id] ?? "").trim().length > 0).length;
  const formattedReply = payload.questions
    .filter((q) => (answers[q.id] ?? "").trim().length > 0)
    .map((q) => `${q.topic}: ${answers[q.id].trim()}`)
    .join(". ");

  const handleCopy = async () => {
    if (!formattedReply) return;
    await navigator.clipboard.writeText(formattedReply);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen relative flex flex-col">
      <SkyBackdrop isDark={false} />

      <header className="sticky top-0 z-20 border-b border-[rgba(28,55,73,0.1)] bg-[#f7f9ff]/80 backdrop-blur-xl">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <LogoMark size={22} />
            <span className="font-display font-bold text-sm text-[#091520]">
              BriefReady Client Intake
            </span>
          </div>
          <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-white/80 border border-[rgba(28,55,73,0.14)] text-[#3d5163]">
            {answeredCount}/{payload.questions.length} answered
          </span>
        </div>
      </header>

      <main className="max-w-3xl w-full mx-auto px-4 py-6 flex flex-col gap-4 flex-1">
        <section className="workbench-surface rounded-xl p-5">
          <span className="inline-block text-[10.5px] font-semibold uppercase tracking-wider text-[#0f9a6e] mb-1">
            {DISCIPLINE_LABELS[payload.discipline]}
          </span>
          <h1 className="text-lg font-bold text-[#091520]">Quick Scope Clarifications</h1>
          <p className="text-xs text-[#3d5163] mt-1 leading-relaxed">{payload.goal}</p>
        </section>

        <div className="flex flex-col gap-3">
          {payload.questions.map((q, idx) => (
            <div key={q.id} className="workbench-surface rounded-xl p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-sm font-semibold text-[#091520]">
                  {idx + 1}. {q.topic}
                </h2>
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-[#c8f1ff]/60 text-[#091520]">
                  P{q.priority}
                </span>
              </div>
              <p className="text-xs text-[#3d5163]">{q.question}</p>

              {q.options.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {q.options.map((opt) => {
                    const cleanOpt = opt.replace(/^[A-Z]\)\s*/, "");
                    const active = answers[q.id] === cleanOpt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: cleanOpt }))}
                        className={`text-[11.5px] px-2.5 py-1 rounded-lg border text-left btn-ease cursor-pointer ${
                          active
                            ? "bg-[#091520] text-white border-[#091520]"
                            : "bg-white/80 text-[#091520] border-[rgba(28,55,73,0.16)] hover:bg-[#eef6fc]"
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              )}

              <input
                type="text"
                value={answers[q.id] ?? ""}
                onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                placeholder="Type your answer or pick an option above..."
                className="w-full rounded-lg bg-white border border-[rgba(28,55,73,0.16)] px-3 py-2 text-xs text-[#091520] placeholder:text-[#6b7c8c] focus:border-[#4bc7f4] focus:outline-none"
              />
            </div>
          ))}
        </div>

        <section className="workbench-surface rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-[#3d5163]">
            Done? Copy your verified answers or return them to BriefReady.
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={!formattedReply}
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#091520] text-white disabled:opacity-40 btn-ease cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "Copied Answers" : "Copy Answers"}
            </button>
            {formattedReply && (
              <Link
                href={`/?reply=${encodeURIComponent(formattedReply)}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#0f9a6e] text-white btn-ease"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Return to BriefReady
              </Link>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default function ClientIntakePage() {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <ClientIntakeContent />
    </Suspense>
  );
}
