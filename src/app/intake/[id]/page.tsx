"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Check, Copy, ExternalLink, Send, ShieldCheck } from "lucide-react";
import { SkyBackdrop } from "@/components/SkyBackdrop";
import { decodeIntakePayload, type IntakePayload } from "@/lib/briefready/intakeCodec";
import { DISCIPLINE_LABELS, type AuditResult, type CreativeDiscipline } from "@/lib/briefready/types";

function ClientIntakeContent() {
  const params = useParams<{ id: string }>();
  const roomSlug = params?.id;
  const searchParams = useSearchParams();

  const urlPayload = useMemo(
    () => decodeIntakePayload(searchParams.get("d")),
    [searchParams]
  );

  const [dbPayload, setDbPayload] = useState<IntakePayload | null>(null);
  const [dbLoading, setDbLoading] = useState(!urlPayload && Boolean(roomSlug));
  const [roomStatus, setRoomStatus] = useState<string>("draft");
  const [existingSignoff, setExistingSignoff] = useState<{
    client_name: string;
    signed_hash: string;
    signed_at: string;
  } | null>(null);

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitReceipt, setSubmitReceipt] = useState<string | null>(null);

  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [signing, setSigning] = useState(false);
  const [signError, setSignError] = useState<string | null>(null);
  const [pinInput, setPinInput] = useState("");
  const [pinUnlocked, setPinUnlocked] = useState(false);
  const [pinError, setPinError] = useState(false);

  useEffect(() => {
    if (urlPayload || !roomSlug) {
      setDbLoading(false);
      return;
    }
    let active = true;
    fetch(`/api/rooms/${encodeURIComponent(roomSlug)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active || !data?.room) return;
        const audit = data.room.audit_json as AuditResult;
        setRoomStatus(data.room.status);
        if (data.signoffs?.[0]) setExistingSignoff(data.signoffs[0]);
        setDbPayload({
          id: data.room.slug || roomSlug,
          discipline: (data.room.discipline as CreativeDiscipline) || audit.discipline,
          goal: audit.projectGoal || data.room.title,
          questions: (audit.questions || []).map((q) => ({
            id: q.id,
            topic: q.topic,
            question: q.question,
            options: q.options || [],
            priority: q.priority,
          })),
        });
      })
      .catch(() => {})
      .finally(() => {
        if (active) setDbLoading(false);
      });
    return () => {
      active = false;
    };
  }, [urlPayload, roomSlug]);

  const payload = urlPayload ?? dbPayload;
  const isDbRoom = !urlPayload && Boolean(dbPayload);

  if (dbLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 relative">
        <SkyBackdrop isDark={false} />
        <div className="workbench-surface rounded-xl p-6 text-xs text-[#3d5163]">
          Loading project room...
        </div>
      </div>
    );
  }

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
            href="/app"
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

  const handleRoomSubmit = async () => {
    if (!isDbRoom || !roomSlug || !formattedReply) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/rooms/${encodeURIComponent(roomSlug)}/intake`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          answersText: formattedReply,
          responderName: clientName || "Client",
        }),
      });
      if (res.ok) {
        setSubmitReceipt("Answers saved to Project Room and re-verified.");
        setRoomStatus("client_replied");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignOff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomSlug || !clientName.trim() || !clientEmail.trim()) return;
    setSigning(true);
    setSignError(null);
    try {
      const res = await fetch(`/api/rooms/${encodeURIComponent(roomSlug)}/signoff`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "client_sign",
          clientName: clientName.trim(),
          clientEmail: clientEmail.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Sign-off failed");
      setExistingSignoff({
        client_name: clientName.trim(),
        signed_hash: data.signedHash,
        signed_at: data.signedAt,
      });
      setRoomStatus("locked");
    } catch (err) {
      setSignError(err instanceof Error ? err.message : "Failed to record sign-off");
    } finally {
      setSigning(false);
    }
  };

  const isExpired = Boolean(
    urlPayload?.expiresAt && new Date(urlPayload.expiresAt).getTime() < Date.now()
  );
  const requiresPin = Boolean(urlPayload?.pin && !pinUnlocked);

  if (isExpired) {
    return (
      <div className="min-h-screen relative flex items-center justify-center p-6">
        <SkyBackdrop isDark={false} />
        <div className="relative z-10 max-w-md w-full rounded-2xl bg-white/90 border border-black/10 p-6 text-center shadow-lg">
          <h1 className="text-lg font-bold text-[#091520]">Intake Link Expired</h1>
          <p className="text-xs text-[#4a5d6e] mt-2">
            This confidential client intake link has expired. Ask your creator to generate a fresh link.
          </p>
        </div>
      </div>
    );
  }

  if (requiresPin) {
    return (
      <div className="min-h-screen relative flex items-center justify-center p-6">
        <SkyBackdrop isDark={false} />
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (pinInput.trim() === urlPayload?.pin) {
              setPinUnlocked(true);
              setPinError(false);
            } else {
              setPinError(true);
            }
          }}
          className="relative z-10 max-w-sm w-full rounded-2xl bg-white/90 border border-black/10 p-6 text-center shadow-lg space-y-3"
        >
          <h1 className="text-base font-bold text-[#091520]">Enter 4-Digit Access PIN</h1>
          <p className="text-xs text-[#4a5d6e]">This project brief is protected by a PIN.</p>
          <input
            type="password"
            maxLength={4}
            inputMode="numeric"
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            placeholder="••••"
            className="w-full text-center tracking-[0.5em] text-lg font-mono rounded-xl border border-black/15 px-3 py-2 outline-none focus:border-[#091520]"
          />
          {pinError && <p className="text-xs text-[#c92a35]">Incorrect PIN. Try again.</p>}
          <button
            type="submit"
            className="w-full py-2 rounded-xl bg-[#091520] text-white text-xs font-semibold cursor-pointer"
          >
            Unlock Brief
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative flex flex-col">
      <SkyBackdrop isDark={false} />

      <header className="sticky top-0 z-20 border-b border-[rgba(28,55,73,0.1)] bg-[#f7f9ff]/80 backdrop-blur-md">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-display font-bold text-sm text-[#091520]">
              BriefReady Client Intake
            </span>
          </div>
          <div className="flex items-center gap-2">
            {isDbRoom && (
              <span className="text-[10.5px] font-mono px-2 py-0.5 rounded-full bg-[#0f9a6e]/12 text-[#0f9a6e] border border-[#0f9a6e]/25">
                Room: {roomSlug} ({roomStatus})
              </span>
            )}
            <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-white/80 border border-[rgba(28,55,73,0.14)] text-[#3d5163]">
              {answeredCount}/{payload.questions.length} answered
            </span>
          </div>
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
            {submitReceipt ? (
              <span className="font-semibold text-[#0f9a6e]">{submitReceipt}</span>
            ) : (
              "Done? Submit directly to the Project Room or copy your answers."
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {isDbRoom && (
              <button
                type="button"
                disabled={!formattedReply || submitting}
                onClick={handleRoomSubmit}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#0f9a6e] text-white disabled:opacity-40 btn-ease cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                {submitting ? "Submitting..." : "Submit to Room"}
              </button>
            )}
            <button
              type="button"
              disabled={!formattedReply}
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#091520] text-white disabled:opacity-40 btn-ease cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "Copied Answers" : "Copy Answers"}
            </button>
            {formattedReply && !isDbRoom && (
              <Link
                href={`/app?reply=${encodeURIComponent(formattedReply)}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#0f9a6e] text-white btn-ease"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Return to BriefReady
              </Link>
            )}
          </div>
        </section>

        {isDbRoom && (
          <section className="workbench-surface rounded-xl p-5 space-y-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#0f9a6e]" />
              <h2 className="text-sm font-bold text-[#091520]">Client SOW Sign-Off &amp; Audit Trail</h2>
            </div>
            {existingSignoff ? (
              <div className="p-3 rounded-lg bg-[#0f9a6e]/10 border border-[#0f9a6e]/25 text-xs space-y-1">
                <div className="font-semibold text-[#0f9a6e]">
                  Signed by {existingSignoff.client_name} on {new Date(existingSignoff.signed_at).toLocaleString()}
                </div>
                <div className="font-mono text-[10.5px] text-[#3d5163] break-all">
                  SHA-256 Receipt: {existingSignoff.signed_hash}
                </div>
              </div>
            ) : (
              <form onSubmit={handleSignOff} className="grid sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Your full name"
                  className="rounded-lg bg-white border border-[rgba(28,55,73,0.16)] px-3 py-2 text-xs text-[#091520]"
                />
                <input
                  type="email"
                  required
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  placeholder="client@company.com"
                  className="rounded-lg bg-white border border-[rgba(28,55,73,0.16)] px-3 py-2 text-xs text-[#091520]"
                />
                <button
                  type="submit"
                  disabled={signing}
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#091520] text-white hover:opacity-90 disabled:opacity-50 cursor-pointer"
                >
                  {signing ? "Signing..." : "Approve & Sign SOW"}
                </button>
                {signError && <div className="sm:col-span-3 text-xs text-[#c92a35]">{signError}</div>}
              </form>
            )}
          </section>
        )}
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
