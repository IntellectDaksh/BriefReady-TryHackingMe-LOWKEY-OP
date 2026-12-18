'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Moon, Sun } from 'lucide-react';
import { SkyBackdrop } from '@/components/SkyBackdrop';

const STEPS = [
  {
    id: 'describe',
    label: '1. Describe',
    title: 'Drop any raw client brief',
    desc: 'Paste messy emails, WhatsApp threads (freelancer replies auto-filtered), Hindi/Hinglish voice notes, PDFs, screenshots (OCR), or record a live call right in the browser.',
  },
  {
    id: 'debate',
    label: '2. AI Council',
    title: '3 adversarial agents debate the brief',
    desc: 'Instead of trusting one LLM, Lockinn runs Extractor (gathers quote-anchored facts), Skeptic / ScopeRadar (attacks vague slang, missing dates, and hidden KYC/payment risks), and Judge / EvidenceGuard (drops unverified claims and issues the Safe-to-Quote verdict).',
  },
  {
    id: 'clarify',
    label: '3. Clarify',
    title: 'Ask ranked questions or send /intake',
    desc: 'Filter blockers by P1/P2/P3 severity, switch tone (Friendly, Formal, Firm), copy formatted for WhatsApp/Slack/Email, or send a PIN + 7-day expiry /intake link.',
  },
  {
    id: 'quote',
    label: '4. Estimate',
    title: 'Multi-currency quotes & scope creep guard',
    desc: 'Toggle USD, INR, EUR, GBP, or AUD, inspect the Discovery/Build/Revisions/Buffer breakdown bar, apply studio-calibrated multipliers, and catch mid-project scope creep instantly.',
  },
  {
    id: 'lock',
    label: '5. Lock & Export',
    title: 'SHA-256 signed SOW & PM bridges',
    desc: 'Lock final scope with a SHA-256 hash, include studio logo + IP/late-fee/kill-fee clauses, and export SOW PDF, Linear JSON, Jira CSV, Notion Markdown, or Contract Packets.',
  },
];

const FORMATS = [
  { label: 'Text & Threads', value: 'Emails, Slack/WhatsApp threads (with timestamp speaker filter), up to 50,000 chars UTF-8.' },
  { label: 'Voice & Call Capture', value: 'Live browser Voice Mic, Discord/Meet tab audio capture, and uploaded PDF/DOCX/TXT/OCR screenshots.' },
  { label: 'Multi-Language', value: 'English, Hinglish, and Devanagari Hindi normalization with zero-invention AI Improve.' },
  { label: 'Exports & Lock', value: 'Branded SOW PDF, SHA-256 sign-off receipt, Linear JSON, Jira CSV, Notion MD, Contract Packet MD.' },
];

export default function AboutPage() {
  const [isDark, setIsDark] = useState(false);
  const [activeStep, setActiveStep] = useState(STEPS[0].id);

  useEffect(() => {
    try {
      const saved =
        localStorage.getItem('lockin_theme') ??
        localStorage.getItem('briefready_theme') ??
        localStorage.getItem('theme');
      const dark = saved === 'dark';
      setIsDark(dark);
      document.documentElement.classList.toggle('dark', dark);
    } catch {}
  }, []);

  const current = STEPS.find((s) => s.id === activeStep) ?? STEPS[0];

  return (
    <div className="relative min-h-screen flex flex-col text-[#091520] dark:text-white">
      <SkyBackdrop isDark={isDark} />

      <div className="sticky top-3 z-40 px-4 flex justify-center">
        <nav className="flex items-center gap-1 p-1.5 rounded-full bg-white/85 dark:bg-[#0f172a]/85 backdrop-blur-md border border-black/10 dark:border-white/15 shadow-sm text-[13px] font-medium">
          <Link href="/" className="px-4 py-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors">
            Home
          </Link>
          <span className="px-4 py-1.5 rounded-full bg-[#091520] dark:bg-white text-white dark:text-[#091520] font-semibold">
            About
          </span>
          <Link href="/login" className="px-4 py-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors">
            Sign in
          </Link>
          <button
            type="button"
            onClick={() => {
              const next = !isDark;
              setIsDark(next);
              document.documentElement.classList.toggle('dark', next);
              localStorage.setItem('lockin_theme', next ? 'dark' : 'light');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            <span>Theme</span>
          </button>
        </nav>
      </div>

      <main className="relative z-20 max-w-5xl w-full mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight">
            How Lockinn Works
          </h1>
          <p className="text-sm sm:text-base text-[#091520]/75 dark:text-white/75 max-w-2xl mx-auto">
            A span-verified brief auditor that pits three AI perspectives against each other so vague client promises never become unpaid scope creep.
          </p>
        </div>

        {/* Interactive Step Explorer */}
        <section className="rounded-2xl bg-white/85 dark:bg-[#0f172a]/85 backdrop-blur-md border border-black/10 dark:border-white/15 p-5 shadow-lg space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {STEPS.map((step) => (
              <button
                key={step.id}
                type="button"
                onClick={() => setActiveStep(step.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  activeStep === step.id
                    ? 'bg-[#091520] dark:bg-white text-white dark:text-[#091520]'
                    : 'bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15'
                }`}
              >
                {step.label}
              </button>
            ))}
          </div>
          <div className="p-4 rounded-xl bg-black/[0.03] dark:bg-white/[0.04] border border-black/8 dark:border-white/10">
            <h2 className="text-base font-bold">{current.title}</h2>
            <p className="text-sm text-[#3d5163] dark:text-[#cbd5e1] mt-1 leading-relaxed">{current.desc}</p>
          </div>
        </section>

        {/* Supported Formats Table */}
        <section className="rounded-2xl bg-white/85 dark:bg-[#0f172a]/85 backdrop-blur-md border border-black/10 dark:border-white/15 overflow-hidden shadow-lg">
          <div className="px-5 py-3 border-b border-black/10 dark:border-white/10 text-sm font-semibold">
            Supported Input &amp; Export Formats
          </div>
          <div className="divide-y divide-black/10 dark:divide-white/10 text-sm">
            {FORMATS.map((f) => (
              <div key={f.label} className="grid grid-cols-1 sm:grid-cols-12 gap-2 px-5 py-3">
                <div className="sm:col-span-3 font-mono text-xs font-semibold text-[#0284c7] dark:text-sky-400">
                  {f.label}
                </div>
                <div className="sm:col-span-9 text-xs sm:text-[13px] text-[#3d5163] dark:text-[#cbd5e1]">
                  {f.value}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3-Agent Council Overview */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl bg-white/85 dark:bg-[#0f172a]/85 backdrop-blur-md border border-black/10 dark:border-white/15 p-4">
            <div className="text-xs font-mono font-semibold text-[#0f9a6e]">AGENT 01</div>
            <h3 className="text-sm font-bold mt-1">Extractor</h3>
            <p className="text-xs text-[#3d5163] dark:text-[#cbd5e1] mt-1">
              Collects concrete deliverables, dates, and budgets that appear verbatim in the client request.
            </p>
          </div>
          <div className="rounded-2xl bg-white/85 dark:bg-[#0f172a]/85 backdrop-blur-md border border-black/10 dark:border-white/15 p-4">
            <div className="text-xs font-mono font-semibold text-[#b7741a]">AGENT 02</div>
            <h3 className="text-sm font-bold mt-1">Skeptic (ScopeRadar)</h3>
            <p className="text-xs text-[#3d5163] dark:text-[#cbd5e1] mt-1">
              Challenges vague buzzwords, slang, missing deadlines, and hidden KYC/payment compliance scope.
            </p>
          </div>
          <div className="rounded-2xl bg-white/85 dark:bg-[#0f172a]/85 backdrop-blur-md border border-black/10 dark:border-white/15 p-4">
            <div className="text-xs font-mono font-semibold text-[#0284c7] dark:text-sky-400">AGENT 03</div>
            <h3 className="text-sm font-bold mt-1">Judge (EvidenceGuard)</h3>
            <p className="text-xs text-[#3d5163] dark:text-[#cbd5e1] mt-1">
              Enforces zero silent invention, verifies exact quote spans, and outputs the Safe-to-Quote verdict.
            </p>
          </div>
        </section>

        <div className="flex justify-center pt-2">
          <Link
            href="/login"
            className="px-7 py-3 rounded-full bg-[#091520] dark:bg-white text-white dark:text-[#091520] text-sm font-semibold shadow-lg hover:opacity-90 transition-opacity"
          >
            Try Lockinn Now
          </Link>
        </div>
      </main>
    </div>
  );
}
