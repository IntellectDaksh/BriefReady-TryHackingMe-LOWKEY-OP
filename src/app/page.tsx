"use client";

import { useEffect, useState } from "react";
import { ArrowRight, RotateCcw, ShieldCheck, Sparkles } from "lucide-react";
import { BriefEditorPane } from "@/components/BriefEditorPane";
import { LogoMark } from "@/components/LogoMark";
import { RedlineSourcePane } from "@/components/RedlineSourcePane";
import { SkyBackdrop } from "@/components/SkyBackdrop";
import type { AuditResult } from "@/lib/briefready/types";

const SAMPLE_PRESETS = [
  {
    label: "Bakery Website",
    text: "Hi, we need a modern bakery website quickly with online ordering, maybe a loyalty page too. Please make it clean and user-friendly.",
  },
  {
    label: "SaaS MVP Dashboard",
    text: "Looking to build a simple SaaS dashboard for our logistics team ASAP. Needs user login, booking calendar, and maybe email notifications. Budget is $3,500.",
  },
  {
    label: "Agency Redesign",
    text: "Can you redesign our landing page and blog by May 15? We want a premium look, fast performance, etc. We will send brand guidelines next week.",
  },
];

const STORAGE_KEY = "briefready_last_audit_v1";

export default function HomePage() {
  const [rawText, setRawText] = useState(SAMPLE_PRESETS[0].text);
  const [audit, setAudit] = useState<AuditResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeItemId, setActiveItemId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as AuditResult;
        if (parsed && parsed.rawText && Array.isArray(parsed.items)) {
          setRawText(parsed.rawText);
          setAudit(parsed);
          return;
        }
      }
    } catch {
      // Ignore corrupt localStorage
    }
    // Auto-run first sample on initial visit so judges see the live product immediately
    void runAudit(SAMPLE_PRESETS[0].text);
  }, []);

  useEffect(() => {
    if (audit) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(audit));
      } catch {
        // Ignore quota errors
      }
    }
  }, [audit]);

  const runAudit = async (inputText: string) => {
    const trimmed = inputText.trim();
    if (trimmed.length < 3) {
      setError("Paste a project request (at least 3 characters) to review.");
      return;
    }
    setLoading(true);
    setError(null);
    setActiveItemId(null);

    try {
      const res = await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rawText: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Audit failed.");
      } else {
        setAudit(data as AuditResult);
      }
    } catch {
      setError("Network error while auditing request.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col">
      <SkyBackdrop />

      {/* Top Glass Header */}
      <header className="sticky top-0 z-20 border-b border-[rgba(28,55,73,0.1)] bg-[#f7f9ff]/75 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <LogoMark size={26} />
            <div className="flex items-baseline gap-2">
              <span className="font-display font-bold text-lg tracking-tight text-[#091520]">
                BriefReady
              </span>
              <span className="hidden sm:inline font-mono text-[11px] text-[#3d5163]">
                Scope-Lock Redliner
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/80 border border-[rgba(28,55,73,0.13)] text-[#3d5163]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#0f9a6e]" />
              Zero-Hallucination Gate
            </span>
            {audit && (
              <span className="hidden md:inline font-mono text-[11px] px-2 py-1 rounded-full bg-[#c8f1ff]/60 text-[#091520]">
                {audit.engineMode === "gemini+verifier" ? "Gemini + Verifier" : "Deterministic Engine"}
              </span>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 flex flex-col gap-5 flex-1">
        {/* Compact Hero + Input Composer */}
        <section className="glass-panel-solid rounded-2xl p-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-3">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-[#091520]">
                Turn a vague client message into an evidence-grounded brief.
              </h1>
              <p className="text-xs sm:text-sm text-[#3d5163] mt-0.5">
                Confirmed facts are locked to exact quotes. Vague terms and missing decisions stay flagged as{" "}
                <span className="font-semibold text-[#e0464f]">To be confirmed</span>—never invented.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-mono text-[#6b7c8c] mr-1">Samples:</span>
              {SAMPLE_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setRawText(preset.text);
                    void runAudit(preset.text);
                  }}
                  className="text-[11.5px] font-medium px-2.5 py-1 rounded-full bg-[#eef6fc] hover:bg-[#c8f1ff] text-[#091520] border border-[rgba(28,55,73,0.12)] transition cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <textarea
              rows={3}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Paste a client email, WhatsApp message, or Slack request here..."
              className="flex-1 rounded-xl bg-white border border-[rgba(28,55,73,0.16)] px-3.5 py-2.5 text-sm text-[#091520] placeholder:text-[#8e9cab] focus:border-[#4bc7f4] focus:outline-none"
            />
            <div className="flex sm:flex-col gap-2 shrink-0">
              <button
                type="button"
                disabled={loading}
                onClick={() => void runAudit(rawText)}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#091520] text-white hover:bg-[#13293d] disabled:opacity-60 transition cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-[#7cddff]" />
                {loading ? "Auditing..." : "Review Brief"}
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setRawText("");
                  setAudit(null);
                  setError(null);
                  localStorage.removeItem(STORAGE_KEY);
                }}
                className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-xl text-xs font-medium bg-white border border-[rgba(28,55,73,0.15)] text-[#3d5163] hover:bg-slate-50 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Clear
              </button>
            </div>
          </div>

          {error && (
            <p className="mt-2 text-xs font-medium text-[#e0464f]">{error}</p>
          )}
        </section>

        {/* Side-by-Side Split-Pane Workspace */}
        {audit && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-5 lg:sticky lg:top-20">
              <RedlineSourcePane
                rawText={audit.rawText}
                items={audit.items}
                activeItemId={activeItemId}
                onSelectItem={setActiveItemId}
              />
            </div>
            <div className="lg:col-span-7">
              <BriefEditorPane
                audit={audit}
                onChangeAudit={setAudit}
                activeItemId={activeItemId}
                onSelectItem={setActiveItemId}
              />
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
