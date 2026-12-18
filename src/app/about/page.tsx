'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { CheckCircle2, FileDown, Lock, Moon, ShieldCheck, Sun } from 'lucide-react';
import { SkyBackdrop } from '@/components/SkyBackdrop';

function Reveal({
  children,
  className = '',
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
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
      { threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out will-change-transform ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
      } ${className}`}
    >
      {children}
    </div>
  );
}

const STEPS = [
  {
    id: 'input',
    num: '01',
    title: 'Paste, dictate, or record',
    summary:
      'Drop messy WhatsApp threads, emails, PDFs, OCR screenshots, Hindi or Hinglish voice notes, or record a live call right inside the browser.',
    sampleLabel: 'Raw client message',
    sample: (
      <p className="text-[15px] leading-relaxed text-[#091520] dark:text-[#f1f5f9]">
        Build a{' '}
        <mark className="bg-amber-200/90 dark:bg-amber-400/25 text-[#091520] dark:text-amber-100 px-1.5 py-0.5 rounded-md">
          modern
        </mark>{' '}
        website{' '}
        <mark className="bg-rose-200/90 dark:bg-rose-400/25 text-[#091520] dark:text-rose-100 px-1.5 py-0.5 rounded-md">
          quickly
        </mark>
        . Needs a{' '}
        <mark className="bg-emerald-200/90 dark:bg-emerald-400/25 text-[#091520] dark:text-emerald-100 px-1.5 py-0.5 rounded-md font-medium">
          contact form
        </mark>
        .
      </p>
    ),
    badges: [
      { label: 'Contact form: Confirmed', tone: 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300' },
      { label: 'modern: Unclear', tone: 'bg-amber-500/15 text-amber-800 dark:text-amber-300' },
      { label: 'Page count: Missing', tone: 'bg-rose-500/15 text-rose-800 dark:text-rose-300' },
    ],
  },
  {
    id: 'council',
    num: '02',
    title: 'Three AI agents debate the brief',
    summary:
      'Instead of trusting a single prompt, Lockinn runs Extractor, Skeptic, and Judge in sequence so invented promises get challenged before you quote.',
    sampleLabel: 'Council debate summary',
    sample: (
      <div className="space-y-2.5 text-[13px]">
        <div className="flex items-start gap-3 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
          <span className="font-semibold text-emerald-800 dark:text-emerald-300 w-20 shrink-0">Extractor</span>
          <span className="text-[#2c3f50] dark:text-[#e2e8f0]">Verified exact span &ldquo;contact form&rdquo; as a deliverable.</span>
        </div>
        <div className="flex items-start gap-3 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
          <span className="font-semibold text-amber-800 dark:text-amber-300 w-20 shrink-0">Skeptic</span>
          <span className="text-[#2c3f50] dark:text-[#e2e8f0]">Flagged &ldquo;modern&rdquo; and &ldquo;quickly&rdquo; plus missing budget cap and page count.</span>
        </div>
        <div className="flex items-start gap-3 p-3 rounded-xl bg-sky-500/10 border border-sky-500/20">
          <span className="font-semibold text-sky-800 dark:text-sky-300 w-20 shrink-0">Judge</span>
          <span className="text-[#2c3f50] dark:text-[#e2e8f0]">Blocked final quote until the client answers the 3 critical blockers.</span>
        </div>
      </div>
    ),
    badges: [
      { label: 'Zero silent invention', tone: 'bg-sky-500/15 text-sky-800 dark:text-sky-300' },
      { label: 'Conflict Hold enabled', tone: 'bg-amber-500/15 text-amber-800 dark:text-amber-300' },
    ],
  },
  {
    id: 'lock',
    num: '03',
    title: 'Clarify, price, and lock the SOW',
    summary:
      'Send ranked questions via WhatsApp, Slack, or Gmail, or share a PIN-protected intake link. Convert quotes across 5 currencies and lock the final SOW with SHA-256.',
    sampleLabel: 'Ready to export',
    sample: (
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
        <div className="flex items-center gap-2.5 text-sm font-semibold text-emerald-800 dark:text-emerald-300">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>Signed and hashed with SHA-256</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {['PDF', 'Word', 'JSON', 'Linear', 'Jira', 'Notion'].map((fmt) => (
            <span
              key={fmt}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/80 dark:bg-[#0f172a]/80 border border-black/10 dark:border-white/15 font-mono text-[11px]"
            >
              <FileDown className="w-3 h-3" />
              {fmt}
            </span>
          ))}
        </div>
      </div>
    ),
    badges: [
      { label: '5 currencies supported', tone: 'bg-black/5 dark:bg-white/10 text-[#091520] dark:text-[#e2e8f0]' },
      { label: 'IP & kill-fee clauses included', tone: 'bg-black/5 dark:bg-white/10 text-[#091520] dark:text-[#e2e8f0]' },
    ],
  },
];

const PIPELINE = [
  { step: '01', name: 'Ingest & Clean', detail: 'Removes voice fillers, normalizes Hindi and Hinglish, filters freelancer replies, and detects superseded edits.' },
  { step: '02', name: 'Hybrid Audit', detail: 'Combines Gemini 2.5 Flash with a 100+ term deterministic lexicon covering vague adjectives and modern slang.' },
  { step: '03', name: 'Span Verifier', detail: 'Every Confirmed item must match exact characters in the raw message. Unsupported claims downgrade to Unclear.' },
  { step: '04', name: '3-Agent Council', detail: 'Extractor gathers facts, Skeptic flags risks, Judge decides whether the brief is safe to quote.' },
  { step: '05', name: 'Conflict Hold', detail: 'Stops intake sharing whenever contradictory budgets or deadlines appear in the same client thread.' },
  { step: '06', name: 'Lock & Persist', detail: 'Supabase PostgreSQL with Row Level Security stores rooms, PIN-protected links, and SHA-256 sign-offs.' },
];

const FORMATS = [
  { label: 'Text & Threads', value: 'Emails, Slack or WhatsApp threads with timestamp speaker filtering, up to 50,000 characters UTF-8.' },
  { label: 'Voice & Live Calls', value: 'Browser Voice Mic plus Discord, Meet, or Zoom tab recording transcribed server-side by Gemini 2.5 Flash.' },
  { label: 'Files & OCR', value: 'PDF, DOCX, and TXT extraction plus Tesseract OCR for screenshots and photos of handwritten notes.' },
  { label: 'Multi-Language', value: 'English, Hinglish, and Devanagari Hindi normalization with one-click AI clarity rewrite.' },
  { label: 'Exports & Locks', value: 'Studio-branded SOW PDF, validated JSON, Word document, Linear JSON, Jira CSV, Notion Markdown, and contract packet.' },
];

export default function AboutPage() {
  const [isDark, setIsDark] = useState(false);
  const [activeStep, setActiveStep] = useState(0);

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

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle('dark', next);
    try {
      localStorage.setItem('lockin_theme', next ? 'dark' : 'light');
    } catch {}
  };

  const current = STEPS[activeStep];

  return (
    <div className="relative min-h-screen flex flex-col text-[#091520] dark:text-[#f8fafc] overflow-x-clip">
      <SkyBackdrop isDark={isDark} />

      {/* Fixed Floating Pill Navigation */}
      <div className="fixed top-4 left-0 right-0 z-40 px-4 flex justify-center pointer-events-none">
        <nav className="pointer-events-auto flex items-center gap-1 p-1.5 rounded-full bg-white/85 dark:bg-[#0f172a]/85 backdrop-blur-xl border border-black/10 dark:border-white/15 shadow-lg text-[13px] font-medium">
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

      <main className="relative z-20 max-w-5xl w-full mx-auto px-4 sm:px-6 pt-28 pb-24 space-y-16">
        {/* Hero */}
        <section className="text-center space-y-5 max-w-3xl mx-auto">
          <h1 className="text-4xl sm:text-6xl font-bold tracking-tight leading-[1.05] text-[#091520] dark:text-white">
            Know what you are agreeing to before you quote.
          </h1>
          <p className="text-base sm:text-lg text-[#1e3246] dark:text-slate-200 leading-relaxed max-w-2xl mx-auto">
            Paste a messy email, WhatsApp thread, screenshot, Hindi voice note, or call recording. Lockinn extracts exact client quotes, flags missing decisions, and locks the final scope before work begins.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/login"
              className="px-6 py-3 rounded-full bg-[#091520] dark:bg-white text-white dark:text-[#091520] text-sm font-semibold shadow-lg hover:opacity-90 transition-opacity"
            >
              Open Workbench
            </Link>
            <a
              href="#walkthrough"
              className="px-6 py-3 rounded-full bg-white/85 dark:bg-[#0f172a]/85 backdrop-blur-md border border-black/15 dark:border-white/20 text-sm font-semibold hover:bg-white dark:hover:bg-[#0f172a] transition-colors"
            >
              See how it works
            </a>
          </div>
        </section>

        {/* Annotated Problem Example */}
        <Reveal>
          <section className="rounded-3xl bg-white/88 dark:bg-[#0f172a]/88 backdrop-blur-xl border border-black/10 dark:border-white/15 p-7 sm:p-10 shadow-xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-2xl sm:text-4xl font-bold tracking-tight leading-[1.25] text-[#091520] dark:text-white">
                &ldquo;Build a{' '}
                <mark className="bg-amber-200/95 dark:bg-amber-400/25 text-[#091520] dark:text-amber-100 px-2 py-0.5 rounded-lg underline decoration-amber-500/80 decoration-2 underline-offset-4">
                  modern
                </mark>{' '}
                website{' '}
                <mark className="bg-rose-200/95 dark:bg-rose-400/25 text-[#091520] dark:text-rose-100 px-2 py-0.5 rounded-lg underline decoration-rose-500/80 decoration-2 underline-offset-4">
                  quickly
                </mark>
                &rdquo;
              </p>
              <p className="text-sm sm:text-[15px] text-[#3d5163] dark:text-slate-300 leading-relaxed max-w-xl">
                A client sends one line. You say yes. Two weeks later they expected ten pages, Stripe checkout, an admin KYC panel, and unlimited revisions.
              </p>
            </div>
            <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-black/10 dark:border-white/12 pt-5 lg:pt-0 lg:pl-7 space-y-2.5 text-sm text-[#2c3f50] dark:text-slate-200">
              <div className="font-semibold text-[#091520] dark:text-white pb-1">Questions hidden inside that line</div>
              <div>How many pages and screens are included?</div>
              <div>What exact features must ship in phase one?</div>
              <div>Who writes the copy and supplies assets?</div>
              <div>What calendar date counts as &ldquo;quickly&rdquo;?</div>
              <div>What is the total budget cap?</div>
            </div>
          </section>
        </Reveal>

        {/* Interactive Walkthrough */}
        <Reveal>
          <section
            id="walkthrough"
            className="scroll-mt-24 rounded-3xl bg-white/88 dark:bg-[#0f172a]/88 backdrop-blur-xl border border-black/10 dark:border-white/15 p-6 sm:p-9 shadow-xl space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">How Lockinn works</h2>
                <p className="text-sm text-[#3d5163] dark:text-slate-300 mt-1">
                  Click through the three stages from raw client message to signed scope.
                </p>
              </div>
              <div className="inline-flex p-1 rounded-full bg-black/5 dark:bg-white/10 border border-black/10 dark:border-white/10 self-start">
                {STEPS.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setActiveStep(idx)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                      activeStep === idx
                        ? 'bg-[#091520] dark:bg-white text-white dark:text-[#091520] shadow-sm'
                        : 'text-[#3d5163] dark:text-slate-300 hover:text-[#091520] dark:hover:text-white'
                    }`}
                  >
                    {s.num} {s.id === 'input' ? 'Input' : s.id === 'council' ? 'AI Council' : 'Lock'}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center pt-2">
              <div className="md:col-span-5 space-y-3">
                <div className="font-mono text-sm font-bold text-[#0284c7] dark:text-sky-400">
                  Step {current.num}
                </div>
                <h3 className="text-xl sm:text-2xl font-bold tracking-tight">{current.title}</h3>
                <p className="text-sm text-[#3d5163] dark:text-slate-300 leading-relaxed">{current.summary}</p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {current.badges.map((b) => (
                    <span key={b.label} className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${b.tone}`}>
                      {b.label}
                    </span>
                  ))}
                </div>
              </div>

              <div className="md:col-span-7 rounded-2xl bg-[#f8fafc] dark:bg-[#0b1324] border border-black/10 dark:border-white/12 p-5 sm:p-6 space-y-3">
                <div className="text-[11px] font-mono uppercase tracking-wider text-[#5a6b7a] dark:text-slate-400">
                  {current.sampleLabel}
                </div>
                {current.sample}
              </div>
            </div>
          </section>
        </Reveal>

        {/* Trust & Verification */}
        <Reveal>
          <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="rounded-3xl bg-white/88 dark:bg-[#0f172a]/88 backdrop-blur-xl border border-black/10 dark:border-white/15 p-7 shadow-xl space-y-4">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <h3 className="text-lg font-bold">Verified quotes only</h3>
              </div>
              <p className="text-sm text-[#3d5163] dark:text-slate-300 leading-relaxed">
                Every confirmed requirement must match exact words inside the client message. Anything assumed or unsupported is automatically downgraded to Unclear.
              </p>
              <div className="rounded-xl p-3.5 bg-black/[0.03] dark:bg-white/[0.04] border border-black/8 dark:border-white/10 space-y-2.5 text-xs">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono">&ldquo;contact form&rdquo;</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 font-semibold">
                    Confirmed
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono">&ldquo;Includes 8 custom pages&rdquo;</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-300 font-semibold">
                    Unclear
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-3xl bg-white/88 dark:bg-[#0f172a]/88 backdrop-blur-xl border border-black/10 dark:border-white/15 p-7 shadow-xl space-y-4">
              <div className="flex items-center gap-2.5">
                <Lock className="w-5 h-5 text-[#0284c7] dark:text-sky-400" />
                <h3 className="text-lg font-bold">Privacy and human control</h3>
              </div>
              <div className="space-y-3 text-sm text-[#3d5163] dark:text-slate-300 leading-relaxed">
                <p>
                  <strong className="text-[#091520] dark:text-white">Private project rooms:</strong> Supabase JWT authentication and Row Level Security isolate each user&apos;s data.
                </p>
                <p>
                  <strong className="text-[#091520] dark:text-white">Multi-turn conflict hold:</strong> Contradictory budgets or timelines stop client intake links from being shared until resolved.
                </p>
                <p>
                  <strong className="text-[#091520] dark:text-white">Nothing sent automatically:</strong> You review and approve every question, link, and SOW PDF before sharing.
                </p>
              </div>
            </div>
          </section>
        </Reveal>

        {/* Pipeline & Formats */}
        <Reveal>
          <section className="space-y-5">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-center">
              Under the hood
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {PIPELINE.map((p) => (
                <div
                  key={p.step}
                  className="rounded-2xl bg-white/88 dark:bg-[#0f172a]/88 backdrop-blur-xl border border-black/10 dark:border-white/15 p-5 shadow-md"
                >
                  <div className="text-xs font-mono font-bold text-[#0284c7] dark:text-sky-400">{p.step}</div>
                  <div className="text-sm font-bold mt-1">{p.name}</div>
                  <p className="text-xs text-[#3d5163] dark:text-slate-300 mt-1.5 leading-relaxed">{p.detail}</p>
                </div>
              ))}
            </div>

            <div className="rounded-3xl bg-white/88 dark:bg-[#0f172a]/88 backdrop-blur-xl border border-black/10 dark:border-white/15 overflow-hidden shadow-xl">
              <div className="px-6 py-4 border-b border-black/10 dark:border-white/10 text-sm font-bold">
                Supported input and export formats
              </div>
              <div className="divide-y divide-black/10 dark:divide-white/10">
                {FORMATS.map((f) => (
                  <div key={f.label} className="grid grid-cols-1 sm:grid-cols-12 gap-2 px-6 py-3.5">
                    <div className="sm:col-span-3 font-mono text-xs font-semibold text-[#0284c7] dark:text-sky-400">
                      {f.label}
                    </div>
                    <div className="sm:col-span-9 text-xs sm:text-[13px] text-[#3d5163] dark:text-slate-300">
                      {f.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </Reveal>

        {/* Closing CTA */}
        <Reveal>
          <section className="text-center rounded-3xl bg-white/88 dark:bg-[#0f172a]/88 backdrop-blur-xl border border-black/10 dark:border-white/15 p-9 shadow-xl space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Stop guessing what the client meant.
            </h2>
            <p className="text-sm text-[#3d5163] dark:text-slate-300 max-w-md mx-auto">
              Audit your next client brief in seconds with exact quote verification and ready-to-send questions.
            </p>
            <div className="pt-1">
              <Link
                href="/login"
                className="inline-flex items-center px-7 py-3 rounded-full bg-[#091520] dark:bg-white text-white dark:text-[#091520] text-sm font-semibold shadow-lg hover:opacity-90 transition-opacity"
              >
                Open Workbench
              </Link>
            </div>
          </section>
        </Reveal>
      </main>
    </div>
  );
}
