"use client";

import { useEffect, useState } from "react";
import { ArrowRight, RotateCcw } from "lucide-react";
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

      {/* Restrained Sticky Header */}
      <header className="sticky top-0 z-20 border-b border-[rgba(28,55,73,0.1)] bg-[#f7f9ff]/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-13 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <LogoMark size={24} />
            <span className="font-display font-bold text-base tracking-tight text-[#091520]">
              BriefReady
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs text-[#3d5163]">
            <span className="w-2 h-2 rounded-full bg-[#0f9a6e]" aria-hidden="true" />
            <span>
              {audit?.engineMode === "gemini+verifier"
                ? "Gemini + Verbatim Verifier"
                : "Deterministic Verifier Active"}
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-5 flex flex-col gap-5 flex-1">
        {/* Input Workbench */}
        <section className="workbench-surface rounded-xl p-4 sm:p-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-3">
            <div>
              <h1 className="text-xl font-bold text-[#091520]">
                Turn a vague client message into an evidence-grounded brief
              </h1>
              <p className="text-xs sm:text-sm text-[#3d5163] mt-0.5 max-w-[70ch]">
                Confirmed requirements cite the client&apos;s exact words. Unclear wording and missing
                decisions stay marked <span className="font-semibold text-[#c92a35]">To be confirmed</span>.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-[#5a6b7a] mr-1">Samples:</span>
              {SAMPLE_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setRawText(preset.text);
                    void runAudit(preset.text);
                  }}
                  className="text-xs font-medium px-2.5 py-1 rounded-md bg-[#eef6fc] hover:bg-[#c8f1ff] text-[#091520] border border-[rgba(28,55,73,0.12)] btn-ease cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <label htmlFor="client-request-input" className="sr-only">
              Client project request
            </label>
            <textarea
              id="client-request-input"
              rows={3}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Paste a client email, WhatsApp message, or Slack request here..."
              className="flex-1 rounded-lg bg-white border border-[rgba(28,55,73,0.16)] px-3.5 py-2.5 text-sm text-[#091520] placeholder:text-[#6b7c8c] focus:border-[#4bc7f4] focus:outline-none"
            />
            <div className="flex sm:flex-col gap-2 shrink-0">
              <button
                type="button"
                disabled={loading}
                onClick={() => void runAudit(rawText)}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#091520] text-white hover:bg-[#13293d] disabled:opacity-60 btn-ease cursor-pointer"
              >
                {loading ? "Reviewing..." : "Review Brief"}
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
                className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-white border border-[rgba(28,55,73,0.15)] text-[#3d5163] hover:bg-slate-50 btn-ease cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Clear
              </button>
            </div>
          </div>

          {error && (
            <p role="alert" className="mt-2 text-xs font-medium text-[#c92a35]">
              {error}
            </p>
          )}
        </section>

        {/* Empty State (Teaches the interface when cleared) */}
        {!audit && !loading && (
          <section className="workbench-surface rounded-xl p-8 text-center">
            <h2 className="text-base font-semibold text-[#091520] mb-1">
              Paste a client request above or pick a sample
            </h2>
            <p className="text-xs text-[#3d5163] max-w-md mx-auto">
              BriefReady will highlight exact quotes, flag vague words like &ldquo;modern&rdquo; or
              &ldquo;quickly&rdquo;, surface implied dependencies, and draft client questions you can copy.
            </p>
          </section>
        )}

        {/* Split-Pane Redline Workbench */}
        {audit && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-5 lg:sticky lg:top-16">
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
