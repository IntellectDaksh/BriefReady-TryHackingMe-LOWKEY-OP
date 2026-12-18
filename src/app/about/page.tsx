'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  FileDown,
  Lock,
  Moon,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { SkyBackdrop } from '@/components/SkyBackdrop';

function Reveal({
  children,
  className = '',
  delay = 0,
  direction = 'up',
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  direction?: 'up' | 'left' | 'right';
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.08 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const hiddenTransform =
    direction === 'left'
      ? '-translate-x-6'
      : direction === 'right'
        ? 'translate-x-6'
        : 'translate-y-6';

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`motion-safe:transition-all motion-safe:duration-700 motion-safe:ease-out will-change-transform ${
        visible ? 'opacity-100 translate-x-0 translate-y-0' : `opacity-0 ${hiddenTransform}`
      } ${className}`}
    >
      {children}
    </div>
  );
}

const METRICS = [
  { value: '146', label: 'Lexicon trigger entries' },
  { value: '221', label: 'Benchmark briefs tested' },
  { value: '22', label: 'Engine modules in TypeScript' },
  { value: '8', label: 'Server-side API routes' },
  { value: '544', label: 'Verified test assertions' },
];

const COMPARISON = [
  {
    area: 'Initial message',
    before: 'Skim a vague one-liner and quote off assumptions.',
    after: 'Every Confirmed item maps to an exact verbatim quote.',
  },
  {
    area: 'Slang & ambiguity',
    before: 'Miss words like ASAP, modern, pookified, or brainrot.',
    after: '146 deterministic rules catch vague phrasing immediately.',
  },
  {
    area: 'Calls & Hindi voice',
    before: 'Manual note-taking across Hinglish audio and chats.',
    after: 'Speaker filter + browser mic + Gemini 2.5 Flash call transcription.',
  },
  {
    area: 'Budget conflicts',
    before: 'Quote $500 from turn 1 and miss $300 in turn 3.',
    after: 'Multi-Turn Conflict Hold blocks client link sharing.',
  },
  {
    area: 'Pricing & creep',
    before: 'Flat guess with unlimited unpaid revision rounds.',
    after: 'Calibrated hours, revision cap, 5 currencies, live creep detector.',
  },
  {
    area: 'Sign-off proof',
    before: 'Approval buried inside random WhatsApp replies.',
    after: 'PIN-protected /intake link, studio SOW PDF, SHA-256 hash.',
  },
];

const STAGES = [
  {
    id: 'intake',
    code: '01',
    label: 'Intake & Audio',
    title: 'Capture briefs from any messy channel',
    summary:
      'Paste raw emails, Slack or WhatsApp threads, upload PDF/DOCX/TXT files, run Tesseract OCR on screenshots, dictate in English or Hindi/Hinglish, or click Record Call to transcribe a Discord, Meet, or Zoom tab directly via Gemini 2.5 Flash.',
    points: [
      'WhatsApp/email timestamp parser strips freelancer replies automatically.',
      'Mid-thread edit detector catches superseded budgets and changed dates.',
      'One-click AI Improve tightens clarity without inventing scope.',
      'Includes built-in Web, Branding, Video, Copy, and Payment App + KYC examples.',
    ],
    previewLabel: 'Raw thread parsed',
    preview: (
      <div className="space-y-3 text-xs sm:text-sm">
        <div className="p-3.5 rounded-xl bg-black/[0.04] dark:bg-white/[0.05] border border-black/10 dark:border-white/10 font-mono text-xs leading-relaxed">
          <div className="opacity-45 line-through">
            [10:12 AM, You]: I can send a rough quote tonight.
          </div>
          <div className="mt-1.5">
            [10:14 AM, Client]: Need a{' '}
            <mark className="bg-amber-200/90 dark:bg-amber-400/25 text-[#091520] dark:text-amber-100 px-1 rounded">
              modern
            </mark>{' '}
            site{' '}
            <mark className="bg-rose-200/90 dark:bg-rose-400/25 text-[#091520] dark:text-rose-100 px-1 rounded">
              ASAP
            </mark>
            . Contact form and maybe KYC payments later.
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 text-xs">
          <div className="p-2.5 rounded-xl bg-emerald-500/12 border border-emerald-500/25">
            <div className="font-semibold text-emerald-800 dark:text-emerald-300">Confirmed</div>
            <div className="mt-0.5 text-[#2c3f50] dark:text-slate-200">Contact form</div>
          </div>
          <div className="p-2.5 rounded-xl bg-amber-500/12 border border-amber-500/25">
            <div className="font-semibold text-amber-800 dark:text-amber-300">Unclear</div>
            <div className="mt-0.5 text-[#2c3f50] dark:text-slate-200">modern, ASAP</div>
          </div>
          <div className="p-2.5 rounded-xl bg-rose-500/12 border border-rose-500/25">
            <div className="font-semibold text-rose-800 dark:text-rose-300">Missing</div>
            <div className="mt-0.5 text-[#2c3f50] dark:text-slate-200">Budget, date, pages</div>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 'council',
    code: '02',
    label: '3-Agent Council',
    title: 'Three AI perspectives debate before you quote',
    summary:
      'Instead of trusting one agreeable prompt, Lockinn runs Extractor, Skeptic, and Judge in sequence alongside deterministic character-span verification. Anything unsupported by exact client text downgrades to Unclear automatically.',
    points: [
      'Extractor isolates verbatim deliverables, budgets, and timelines.',
      'Skeptic flags subjective terms, slang, unpriced integrations, and KYC gaps.',
      'Judge calculates readiness and issues the Safe-to-Quote verdict.',
      'Rule-based engine guarantees output even if external AI quotas fail.',
    ],
    previewLabel: 'Sequential council verdict',
    preview: (
      <div className="space-y-2.5 text-xs sm:text-[13px]">
        <div className="p-3 rounded-xl bg-emerald-500/12 border border-emerald-500/25 flex gap-3">
          <span className="font-mono font-bold text-emerald-800 dark:text-emerald-300 w-20 shrink-0">
            Extractor
          </span>
          <span className="text-[#2c3f50] dark:text-slate-200">
            Anchored &ldquo;Contact form&rdquo; (exact span verified). Zero budget figure found.
          </span>
        </div>
        <div className="p-3 rounded-xl bg-amber-500/12 border border-amber-500/25 flex gap-3">
          <span className="font-mono font-bold text-amber-800 dark:text-amber-300 w-20 shrink-0">
            Skeptic
          </span>
          <span className="text-[#2c3f50] dark:text-slate-200">
            &ldquo;KYC payments later&rdquo; hides compliance scope. &ldquo;modern&rdquo; lacks visual refs.
          </span>
        </div>
        <div className="p-3 rounded-xl bg-sky-500/12 border border-sky-500/25 flex gap-3">
          <span className="font-mono font-bold text-sky-800 dark:text-sky-300 w-20 shrink-0">
            Judge
          </span>
          <span className="text-[#2c3f50] dark:text-slate-200">
            Hold fixed quote (38% ready). Send 3 P1 blocker questions first.
          </span>
        </div>
      </div>
    ),
  },
  {
    id: 'lock',
    code: '03',
    label: 'Clarify & Lock',
    title: 'Align questions, price across currencies, and lock SOW',
    summary:
      'Group questions by severity (P1 Blocker, P2 Scope, P3 Nice-to-Have), toggle tone (Friendly, Formal, Firm), send via Gmail/WhatsApp/Slack or PIN-protected /intake/[id] link, convert quotes across 5 currencies, and export studio-branded SOW PDFs locked with SHA-256.',
    points: [
      'Editable popup composer formats copy-ready questions with proper paragraphs.',
      'Studio Settings stores hourly rate, effort accuracy, custom words, exclusions, and logo.',
      'IP ownership, late-fee, and kill-fee clauses merge into every SOW PDF.',
      'Export to PDF, Word (.doc), Brief JSON, Linear JSON, Jira CSV, Notion MD, Contract Packet.',
    ],
    previewLabel: 'Locked output & exports',
    preview: (
      <div className="space-y-3 text-xs">
        <div className="p-3 rounded-xl bg-emerald-500/12 border border-emerald-500/25 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 font-semibold text-emerald-800 dark:text-emerald-300">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            SHA-256 SOW Sign-Off Locked
          </span>
          <span className="font-mono opacity-75">e94f...2a81</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {['SOW PDF', 'Word (.doc)', 'Brief JSON', 'Linear JSON', 'Jira CSV', 'Notion MD'].map(
            (fmt) => (
              <span
                key={fmt}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/[0.05] dark:bg-white/[0.08] border border-black/10 dark:border-white/12 font-mono text-[11px]"
              >
                <FileDown className="w-3 h-3 text-[#0284c7] dark:text-sky-400" />
                {fmt}
              </span>
            )
          )}
        </div>
        <div className="font-mono text-[11px] text-[#3d5163] dark:text-slate-300">
          Live currencies: USD / INR / EUR / GBP / AUD
        </div>
      </div>
    ),
  },
];

const API_ROUTES = [
  { route: 'POST /api/audit', purpose: 'Runs hybrid Gemini + 146-term deterministic audit, span verification, and council debate.' },
  { route: 'POST /api/improve', purpose: 'Tightens grammar and structure of raw client briefs without inventing scope.' },
  { route: 'POST /api/transcribe', purpose: 'Server-side Gemini audio transcription for recorded WebM call blobs.' },
  { route: 'GET/POST /api/studio', purpose: 'Persists hourly rate, effort accuracy, custom lexicon, exclusions, and studio logo.' },
  { route: 'GET/POST /api/rooms', purpose: 'Creates and lists JWT-authenticated, RLS-isolated project rooms.' },
  { route: 'GET/PATCH/DELETE /api/rooms/[id]', purpose: 'Loads, updates, or deletes an owner-verified project room.' },
  { route: 'GET/POST /api/rooms/[id]/intake', purpose: 'Serves PIN/expiry-gated client intake links and merges answers back.' },
  { route: 'POST /api/rooms/[id]/signoff', purpose: 'Writes immutable SHA-256 SOW sign-off receipt for approved scope.' },
];

const DATASET_BARS = [
  { name: 'Benchmark brief suite (tests/benchmark_library.ts)', count: 221, pct: 100, note: 'Web, Branding, Video, Copy, Payment App & KYC' },
  { name: 'Vagueness & slang lexicon (src/lib/briefready/lexicon.ts)', count: 146, pct: 66, note: 'Ambiguous adjectives, deadlines, Gen-Z slang, Hinglish' },
  { name: 'Verified test assertions (tests/round3.test.ts + briefready.test.ts)', count: 544, pct: 100, note: 'Span checks, conflict holds, exclusions, edge cases' },
];

const FEATURE_GROUPS = [
  {
    title: 'Capture & Input',
    items: [
      'Paste raw emails, Slack, and WhatsApp exports (50,000 chars)',
      'Timestamp speaker splitter strips freelancer replies',
      'Live browser Voice Mic with 5-bar waveform visualizer',
      'Record Call tab audio + Gemini server-side transcription',
      'PDF, DOCX, TXT parsing + Tesseract OCR screenshots',
      'English, Hinglish, and Devanagari Hindi normalization',
    ],
  },
  {
    title: 'Audit & Verification',
    items: [
      'Hybrid Gemini 2.5 Flash + 146-term deterministic lexicon',
      'Exact character-span verification (no quote, no confirmation)',
      '3-Agent AI Council Debate (Extractor, Skeptic, Judge)',
      'Multi-Turn Conflict Hold blocks contradictory threads',
      'Mid-thread edit detection for superseded numbers/dates',
      'Zero-invention AI Improve button on raw briefs',
    ],
  },
  {
    title: 'Collaboration & Pricing',
    items: [
      'P1/P2/P3 ranked questions with severity filters',
      'Friendly, Formal, and Firm outreach tone switcher',
      'Direct WhatsApp, Slack, Gmail, and mailto copy actions',
      'PIN-protected /intake/[id] client links with 7-day expiry',
      'Live USD, INR, EUR, GBP, AUD currency conversion',
      'Revision Cap Calculator + Live Scope Creep Detector',
    ],
  },
  {
    title: 'Exports & Security',
    items: [
      'Studio-branded SOW PDF with custom logo upload',
      '1-click IP ownership, late-fee, and kill-fee clauses',
      'Word (.doc), Brief JSON, Linear JSON, Jira CSV, Notion MD',
      'Immutable SHA-256 sign-off hash receipt',
      'Supabase JWT verification + Row Level Security (RLS)',
      'Sliding-window IP rate limiting + security headers',
    ],
  },
];

export default function AboutPage() {
  const [isDark, setIsDark] = useState(false);
  const [activeStage, setActiveStage] = useState(0);
  const [scrollPct, setScrollPct] = useState(0);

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

  useEffect(() => {
    const onScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      setScrollPct(total > 0 ? Math.min(100, Math.round((window.scrollY / total) * 100)) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const toggleTheme = () => {
    const apply = () => {
      const next = !isDark;
      setIsDark(next);
      document.documentElement.classList.toggle('dark', next);
      try {
        localStorage.setItem('lockin_theme', next ? 'dark' : 'light');
      } catch {}
    };
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => { ready: Promise<void> };
    };
    if (!doc.startViewTransition) {
      apply();
      return;
    }
    doc.startViewTransition(apply);
  };

  const stage = STAGES[activeStage];

  return (
    <div className="relative min-h-screen w-full text-[#091520] dark:text-[#f8fafc] overflow-x-clip">
      <SkyBackdrop isDark={isDark} />

      {/* Top Scroll Progress Bar */}
      <div className="fixed top-0 left-0 right-0 z-50 h-0.5 bg-transparent pointer-events-none">
        <div
          className="h-full bg-[#091520] dark:bg-[#38bdf8] transition-all duration-150"
          style={{ width: `${scrollPct}%` }}
        />
      </div>

      {/* Fixed Floating Pill Navigation (Matches Home & Workbench) */}
      <div className="fixed top-4 left-0 right-0 z-40 px-4 flex justify-center pointer-events-none">
        <nav className="pointer-events-auto flex items-center gap-1 p-1.5 rounded-full bg-white/85 dark:bg-[#0d172a]/85 backdrop-blur-xl border border-black/10 dark:border-white/15 shadow-lg text-[13px] font-medium">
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
            onClick={toggleTheme}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            <span>Theme</span>
          </button>
        </nav>
      </div>

      {/* Full-Width Glass Container Flow */}
      <main className="relative z-20 w-full max-w-[1400px] mx-auto px-4 sm:px-8 lg:px-12 pt-24 pb-20 space-y-8">
        {/* 1. What It Is (Hero) */}
        <section className="rounded-3xl bg-white/82 dark:bg-[#0d172a]/82 backdrop-blur-xl border border-white/65 dark:border-white/12 shadow-xl p-7 sm:p-10 lg:p-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.06]">
              What Lockinn is and why it exists.
            </h1>
            <p className="text-base sm:text-lg text-[#2c3f50] dark:text-slate-200 leading-relaxed max-w-2xl">
              Lockinn is a quote-verified scope auditor for freelancers, agencies, and builders. Paste any raw client email, WhatsApp thread, screenshot, Hindi or Hinglish voice note, or live call recording. Lockinn pins every confirmed deliverable to exact client words, flags missing decisions, and locks an exportable Statement of Work before work begins.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/login"
                className="px-6 py-3 rounded-full bg-[#091520] dark:bg-white text-white dark:text-[#091520] text-sm font-semibold shadow-md hover:opacity-90 transition-opacity"
              >
                Open Workbench
              </Link>
              <a
                href="#architecture"
                className="px-6 py-3 rounded-full bg-white/75 dark:bg-white/10 border border-black/12 dark:border-white/20 text-sm font-semibold hover:bg-white dark:hover:bg-white/15 transition-colors"
              >
                Explore Architecture
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl bg-[#f8fafc]/95 dark:bg-[#081020]/90 border border-black/10 dark:border-white/12 overflow-hidden shadow-inner">
            <div className="px-4 py-2.5 border-b border-black/8 dark:border-white/10 flex items-center justify-between text-xs font-mono text-[#5a6b7a] dark:text-slate-400">
              <span>Live audit specimen</span>
              <span className="text-amber-700 dark:text-amber-300 font-semibold">38% ready</span>
            </div>
            <div className="p-5 space-y-4">
              <p className="text-[15px] leading-relaxed">
                &ldquo;Build a{' '}
                <mark className="bg-amber-200/90 dark:bg-amber-400/25 text-[#091520] dark:text-amber-100 px-1.5 py-0.5 rounded">
                  modern
                </mark>{' '}
                website{' '}
                <mark className="bg-rose-200/90 dark:bg-rose-400/25 text-[#091520] dark:text-rose-100 px-1.5 py-0.5 rounded">
                  quickly
                </mark>
                . Needs a{' '}
                <mark className="bg-emerald-200/90 dark:bg-emerald-400/25 text-[#091520] dark:text-emerald-100 px-1.5 py-0.5 rounded font-medium">
                  contact form
                </mark>
                .&rdquo;
              </p>
              <div className="divide-y divide-black/8 dark:divide-white/10 border-t border-black/8 dark:border-white/10 text-xs">
                <div className="py-2.5 flex justify-between gap-2">
                  <span>Contact form</span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 font-semibold">
                    Confirmed
                  </span>
                </div>
                <div className="py-2.5 flex justify-between gap-2">
                  <span>Visual reference (&ldquo;modern&rdquo;)</span>
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-300 font-semibold">
                    Unclear
                  </span>
                </div>
                <div className="py-2.5 flex justify-between gap-2">
                  <span>Exact deadline &amp; budget cap</span>
                  <span className="px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-800 dark:text-rose-300 font-semibold">
                    Missing
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Verified Numbers Bar */}
          <div className="lg:col-span-12 pt-6 border-t border-black/10 dark:border-white/12 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6">
            {METRICS.map((m) => (
              <div key={m.label}>
                <div className="text-3xl font-bold font-mono tracking-tight">{m.value}</div>
                <div className="text-xs text-[#3d5163] dark:text-slate-300 mt-0.5">{m.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* 2. The Problem */}
        <Reveal>
          <section className="rounded-3xl bg-white/82 dark:bg-[#0d172a]/82 backdrop-blur-xl border border-white/65 dark:border-white/12 shadow-xl p-7 sm:p-10 space-y-6">
            <div className="max-w-3xl space-y-2">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">The problem</h2>
              <p className="text-sm sm:text-base text-[#2c3f50] dark:text-slate-200 leading-relaxed">
                Most freelance and agency disputes happen before a single line of code or design is created. Clients send fragmented WhatsApp threads, Hinglish voice notes, or one-line requests. Teams fill the blanks with silent assumptions, quote a fixed price too early, and absorb unpaid scope creep weeks later.
              </p>
            </div>
            <div className="overflow-x-auto border-t border-black/10 dark:border-white/12">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-black/10 dark:border-white/12 text-xs font-mono uppercase tracking-wider text-[#5a6b7a] dark:text-slate-400">
                    <th className="py-3 pr-6 w-44">Stage</th>
                    <th className="py-3 pr-6">Without Lockinn</th>
                    <th className="py-3">With Lockinn</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/8 dark:divide-white/8">
                  {COMPARISON.map((row) => (
                    <tr key={row.area}>
                      <td className="py-3 pr-6 font-semibold">{row.area}</td>
                      <td className="py-3 pr-6 text-[#5a6b7a] dark:text-slate-400">{row.before}</td>
                      <td className="py-3 font-medium">{row.after}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </Reveal>

        {/* 3. The Solution (Interactive 3-Stage Walkthrough) */}
        <Reveal>
          <section className="rounded-3xl bg-white/82 dark:bg-[#0d172a]/82 backdrop-blur-xl border border-white/65 dark:border-white/12 shadow-xl p-7 sm:p-10 space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div className="max-w-2xl space-y-1.5">
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">The solution</h2>
                <p className="text-sm sm:text-base text-[#2c3f50] dark:text-slate-200">
                  A structured three-stage workflow that refuses to guess what the client meant.
                </p>
              </div>
              <div className="inline-flex flex-wrap gap-1.5 p-1 rounded-full bg-black/[0.05] dark:bg-white/[0.08] border border-black/10 dark:border-white/12 self-start">
                {STAGES.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setActiveStage(idx)}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                      activeStage === idx
                        ? 'bg-[#091520] dark:bg-white text-white dark:text-[#091520] shadow-sm'
                        : 'text-[#3d5163] dark:text-slate-300 hover:text-[#091520] dark:hover:text-white'
                    }`}
                  >
                    {s.code} {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-4 border-t border-black/10 dark:border-white/12">
              <div className="lg:col-span-6 space-y-4">
                <h3 className="text-xl sm:text-2xl font-bold tracking-tight">{stage.title}</h3>
                <p className="text-sm text-[#2c3f50] dark:text-slate-200 leading-relaxed">
                  {stage.summary}
                </p>
                <ul className="space-y-2 text-sm text-[#1e3246] dark:text-slate-200">
                  {stage.points.map((p) => (
                    <li key={p} className="flex items-start gap-2.5">
                      <ShieldCheck className="w-4 h-4 text-[#0284c7] dark:text-sky-400 shrink-0 mt-0.5" />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="lg:col-span-6 rounded-2xl bg-[#f8fafc]/95 dark:bg-[#081020]/90 border border-black/10 dark:border-white/12 p-5 space-y-3">
                <div className="font-mono text-[11px] uppercase tracking-wider text-[#5a6b7a] dark:text-slate-400">
                  {stage.previewLabel}
                </div>
                {stage.preview}
              </div>
            </div>
          </section>
        </Reveal>

        {/* 4. Architecture (Visual SVG Diagram + API Routes) */}
        <Reveal>
          <section
            id="architecture"
            className="scroll-mt-24 rounded-3xl bg-white/82 dark:bg-[#0d172a]/82 backdrop-blur-xl border border-white/65 dark:border-white/12 shadow-xl p-7 sm:p-10 space-y-7"
          >
            <div className="max-w-3xl space-y-2">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">System architecture</h2>
              <p className="text-sm sm:text-base text-[#2c3f50] dark:text-slate-200">
                Built with Next.js 15 App Router, React 19, TypeScript, Gemini 2.5 Flash, Supabase PostgreSQL with Row Level Security, Tesseract OCR, and Vercel serverless functions.
              </p>
            </div>

            {/* Clean Responsive Architecture Flow Diagram */}
            <div className="overflow-x-auto pb-2">
              <svg
                viewBox="0 0 1120 156"
                className="w-full min-w-[780px] h-auto"
                role="img"
                aria-label="Lockinn system architecture pipeline"
              >
                <defs>
                  <marker id="arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                    <path d="M0,0 L8,4 L0,8 Z" fill="currentColor" opacity="0.55" />
                  </marker>
                </defs>
                {[
                  { x: 10, title: 'Client Input', sub: 'Chat, Voice, Call, PDF, OCR' },
                  { x: 198, title: 'Next.js API', sub: '8 routes, JWT, Rate Limit' },
                  { x: 386, title: 'Hybrid Engine', sub: 'Gemini 2.5 + 146 Rules' },
                  { x: 574, title: 'Span Verifier', sub: 'Exact Quote + 3 Agents' },
                  { x: 762, title: 'Conflict Hold', sub: 'Multi-turn Safety Gate' },
                  { x: 950, title: 'Supabase & SOW', sub: 'RLS, SHA-256, 7 Exports' },
                ].map((node, i, arr) => (
                  <g key={node.title}>
                    <rect
                      x={node.x}
                      y={24}
                      width={160}
                      height={104}
                      rx={16}
                      fill={isDark ? '#0f172a' : '#f8fafc'}
                      stroke={isDark ? 'rgba(255,255,255,0.22)' : 'rgba(9,21,32,0.16)'}
                      strokeWidth="1.5"
                    />
                    <text
                      x={node.x + 80}
                      y={58}
                      textAnchor="middle"
                      fontSize="11"
                      fontFamily="monospace"
                      fontWeight="700"
                      fill={isDark ? '#38bdf8' : '#0284c7'}
                    >
                      0{i + 1}
                    </text>
                    <text
                      x={node.x + 80}
                      y={82}
                      textAnchor="middle"
                      fontSize="14"
                      fontWeight="700"
                      fill={isDark ? '#f8fafc' : '#091520'}
                    >
                      {node.title}
                    </text>
                    <text
                      x={node.x + 80}
                      y={104}
                      textAnchor="middle"
                      fontSize="11"
                      fill={isDark ? '#cbd5e1' : '#3d5163'}
                    >
                      {node.sub}
                    </text>
                    {i < arr.length - 1 && (
                      <line
                        x1={node.x + 162}
                        y1={76}
                        x2={node.x + 186}
                        y2={76}
                        stroke={isDark ? '#94a3b8' : '#334155'}
                        strokeWidth="1.5"
                        markerEnd="url(#arrow)"
                      />
                    )}
                  </g>
                ))}
              </svg>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
              {API_ROUTES.map((r) => (
                <div
                  key={r.route}
                  className="p-3.5 rounded-xl bg-black/[0.03] dark:bg-white/[0.04] border border-black/8 dark:border-white/10"
                >
                  <div className="font-mono text-xs font-bold text-[#0284c7] dark:text-sky-400">
                    {r.route}
                  </div>
                  <div className="text-xs text-[#2c3f50] dark:text-slate-200 mt-1">{r.purpose}</div>
                </div>
              ))}
            </div>
          </section>
        </Reveal>

        {/* 5. Verification & Dataset Side-by-Side */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <Reveal direction="left" className="lg:col-span-6">
            <section className="h-full rounded-3xl bg-white/82 dark:bg-[#0d172a]/82 backdrop-blur-xl border border-white/65 dark:border-white/12 shadow-xl p-7 sm:p-9 space-y-5">
              <div className="flex items-center gap-2.5">
                <Lock className="w-5 h-5 text-[#0284c7] dark:text-sky-400" />
                <h2 className="text-2xl font-bold tracking-tight">Verification &amp; security</h2>
              </div>
              <p className="text-sm text-[#2c3f50] dark:text-slate-200 leading-relaxed">
                Every Confirmed claim must match an exact character span in the raw request. Unsupported guesses downgrade to Unclear automatically. All backend routes enforce Supabase JWT verification, room-ownership checks, Row Level Security, and sliding-window rate limiting.
              </p>
              <div className="rounded-xl p-4 bg-black/[0.03] dark:bg-white/[0.04] border border-black/8 dark:border-white/10 space-y-2.5 text-xs">
                <div className="flex justify-between items-center gap-2">
                  <span className="font-mono">&ldquo;contact form&rdquo;</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 font-semibold">
                    Exact match: Confirmed
                  </span>
                </div>
                <div className="flex justify-between items-center gap-2">
                  <span className="font-mono">&ldquo;Includes 8 custom pages&rdquo;</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-300 font-semibold">
                    No span: Unclear
                  </span>
                </div>
                <div className="flex justify-between items-center gap-2">
                  <span className="font-mono">$500 (turn 1) vs $300 (turn 3)</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-rose-500/15 text-rose-800 dark:text-rose-300 font-semibold">
                    Conflict Hold active
                  </span>
                </div>
              </div>
              <p className="text-xs font-mono text-[#3d5163] dark:text-slate-300">
                Test suites: tests/briefready.test.ts + tests/round3.test.ts (544 passing assertions)
              </p>
            </section>
          </Reveal>

          <Reveal direction="right" className="lg:col-span-6">
            <section className="h-full rounded-3xl bg-white/82 dark:bg-[#0d172a]/82 backdrop-blur-xl border border-white/65 dark:border-white/12 shadow-xl p-7 sm:p-9 space-y-5">
              <h2 className="text-2xl font-bold tracking-tight">Dataset &amp; lexicon</h2>
              <p className="text-sm text-[#2c3f50] dark:text-slate-200 leading-relaxed">
                Lockinn combines Gemini 2.5 Flash with curated, repo-tracked datasets covering real client briefs, vague adjectives, Hinglish phrases, Gen-Z slang (such as pookified, brainrot, and comic timing), and Payment App + KYC compliance scenarios.
              </p>
              <div className="space-y-4">
                {DATASET_BARS.map((d) => (
                  <div key={d.name} className="space-y-1.5">
                    <div className="flex justify-between items-baseline gap-2 text-xs">
                      <span className="font-mono font-semibold truncate">{d.name}</span>
                      <span className="font-mono font-bold text-[#0284c7] dark:text-sky-400 shrink-0">
                        {d.count}
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-black/[0.07] dark:bg-white/[0.1] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#091520] dark:bg-[#38bdf8]"
                        style={{ width: `${d.pct}%` }}
                      />
                    </div>
                    <div className="text-[11px] text-[#5a6b7a] dark:text-slate-400">{d.note}</div>
                  </div>
                ))}
              </div>
            </section>
          </Reveal>
        </div>

        {/* 6. Complete Feature List */}
        <Reveal>
          <section className="rounded-3xl bg-white/82 dark:bg-[#0d172a]/82 backdrop-blur-xl border border-white/65 dark:border-white/12 shadow-xl p-7 sm:p-10 space-y-6">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Shipped features</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {FEATURE_GROUPS.map((group) => (
                <div key={group.title} className="space-y-3">
                  <h3 className="text-sm font-bold pb-2 border-b border-black/10 dark:border-white/12">
                    {group.title}
                  </h3>
                  <ul className="space-y-2 text-xs sm:text-[13px] text-[#2c3f50] dark:text-slate-200 leading-relaxed">
                    {group.items.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        </Reveal>

        {/* 7. Closing CTA */}
        <Reveal>
          <section className="rounded-3xl bg-white/82 dark:bg-[#0d172a]/82 backdrop-blur-xl border border-white/65 dark:border-white/12 shadow-xl p-8 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-1.5 max-w-xl">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Lock the scope before the first invoice.
              </h2>
              <p className="text-sm text-[#2c3f50] dark:text-slate-200">
                Open the Workbench directly or inspect the source repository on GitHub.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href="/login"
                className="px-6 py-3 rounded-full bg-[#091520] dark:bg-white text-white dark:text-[#091520] text-sm font-semibold shadow-md hover:opacity-90 transition-opacity"
              >
                Open Workbench
              </Link>
              <a
                href="https://github.com/IntellectDaksh/lockinn-TryHackingMe-2026"
                target="_blank"
                rel="noreferrer"
                className="px-6 py-3 rounded-full bg-white/75 dark:bg-white/10 border border-black/12 dark:border-white/20 text-sm font-semibold hover:bg-white dark:hover:bg-white/15 transition-colors"
              >
                GitHub Repository
              </a>
            </div>
          </section>
        </Reveal>
      </main>
    </div>
  );
}
