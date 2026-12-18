'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  FileDown,
  Lock,
  MessageSquare,
  Moon,
  ShieldCheck,
  Sun,
  Target,
} from 'lucide-react';
import { SkyBackdrop } from '@/components/SkyBackdrop';

function Reveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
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
      { threshold: 0.12 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out will-change-transform ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
      } ${className}`}
    >
      {children}
    </div>
  );
}

const FORMATS = [
  { label: 'Text & Threads', value: 'Emails, Slack/WhatsApp threads with timestamp speaker filter (auto-removes freelancer lines) up to 50,000 chars UTF-8.' },
  { label: 'Voice & Live Calls', value: 'Browser Voice Mic (Web Speech API) + Discord/Meet/Zoom tab recording transcribed server-side via Gemini 2.5 Flash.' },
  { label: 'Files & OCR', value: 'PDF, DOCX, TXT extraction plus Tesseract OCR on screenshots and photos of handwritten or chat briefs.' },
  { label: 'Multi-Language', value: 'English, Hinglish, and Devanagari Hindi normalization with 1-click zero-invention AI Improve.' },
  { label: 'Exports & Locks', value: 'Studio-branded SOW PDF (with IP/late-fee/kill-fee clauses), Validated JSON (.json), Word (.doc), Linear JSON, Jira CSV, Notion MD, Contract Packet MD.' },
];

const PIPELINE = [
  { step: '01', name: 'Ingest & Clean', detail: 'Removes voice fillers, normalizes Hindi/Hinglish, strips freelancer replies, and detects superseded mid-thread edits.' },
  { step: '02', name: 'Hybrid Audit', detail: 'Runs Gemini 2.5 Flash + 100+ term deterministic lexicon (including modern Gen-Z/slang terms like pookified, brainrot, comic timing).' },
  { step: '03', name: 'Span Verifier', detail: 'Every Confirmed item must match an exact character span in the raw request. Unsupported claims downgrade automatically.' },
  { step: '04', name: '3-Agent Council', detail: 'Extractor gathers facts, Skeptic attacks risks, Judge issues the Safe-to-Quote verdict.' },
  { step: '05', name: 'Conflict Hold', detail: 'Blocks /intake link sharing whenever contradictory budgets ($500 vs $300) or timelines appear in the same thread.' },
  { step: '06', name: 'Lock & Persist', detail: 'Supabase PostgreSQL + RLS saves project rooms, PIN/expiry intake links, and immutable SHA-256 SOW sign-offs.' },
];

export default function AboutPage() {
  const [isDark, setIsDark] = useState(false);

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

  return (
    <div className="relative min-h-screen flex flex-col text-[#091520] dark:text-white overflow-x-hidden">
      <SkyBackdrop isDark={isDark} />

      {/* Sticky Floating Pill Navigation */}
      <div className="sticky top-3 z-40 px-4 flex justify-center pointer-events-none">
        <nav className="pointer-events-auto flex items-center gap-1 p-1.5 rounded-full bg-white/85 dark:bg-[#0f172a]/85 backdrop-blur-md border border-black/10 dark:border-white/15 shadow-sm text-[13px] font-medium">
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

      <main className="relative z-20 max-w-5xl w-full mx-auto px-4 sm:px-6 pt-12 pb-24 space-y-20">
        {/* Section 00: Hero */}
        <section className="text-center space-y-5 pt-4">
          <div className="inline-block text-[11px] font-mono uppercase tracking-[0.18em] text-[#091520]/65 dark:text-white/65">
            About Lockinn
          </div>
          <h1 className="text-4xl sm:text-6xl font-bold tracking-tight leading-[1.05]">
            A vague request is not a brief.
          </h1>
          <p className="text-base sm:text-lg text-[#091520]/80 dark:text-white/80 max-w-2xl mx-auto leading-relaxed">
            Paste a messy email, WhatsApp thread, screenshot, Hindi voice note, or live call recording. Lockinn separates verbatim client facts from missing decisions before you quote or write a single line of work.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/login"
              className="px-6 py-3 rounded-full bg-[#091520] dark:bg-white text-white dark:text-[#091520] text-sm font-semibold shadow-lg hover:opacity-90 transition-opacity"
            >
              Open Workbench
            </Link>
            <a
              href="#how-it-works"
              className="px-6 py-3 rounded-full bg-white/80 dark:bg-[#0f172a]/80 backdrop-blur-md border border-black/15 dark:border-white/20 text-sm font-semibold hover:bg-white dark:hover:bg-[#0f172a] transition-colors"
            >
              Scroll Walkthrough
            </a>
          </div>
        </section>

        {/* Section 01: The Problem (Annotated Quote) */}
        <Reveal>
          <section className="rounded-3xl bg-white/85 dark:bg-[#0f172a]/85 backdrop-blur-md border border-black/10 dark:border-white/15 p-7 sm:p-10 shadow-xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-4">
              <div className="text-xs font-mono uppercase tracking-widest text-[#b7741a] font-semibold">
                01 / The Problem
              </div>
              <p className="text-3xl sm:text-5xl font-bold tracking-tight leading-tight">
                &ldquo;Build a{' '}
                <span className="relative inline-block px-1">
                  modern
                  <span className="absolute -inset-x-1 -inset-y-0.5 rounded-full border-2 border-[#b7741a]/80 -rotate-1 pointer-events-none" />
                </span>{' '}
                website{' '}
                <span className="relative inline-block px-1">
                  quickly
                  <span className="absolute -inset-x-1 -inset-y-0.5 rounded-full border-2 border-[#c92a35]/80 rotate-1 pointer-events-none" />
                </span>
                &rdquo;
              </p>
              <p className="text-sm sm:text-base text-[#3d5163] dark:text-[#cbd5e1] max-w-xl">
                A client sends one line. You say yes. Two weeks later they expected ten pages, Stripe checkout, an admin KYC panel, and unlimited revisions.
              </p>
            </div>
            <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-black/10 dark:border-white/15 pt-5 lg:pt-0 lg:pl-7 space-y-2.5 text-sm italic text-[#3d5163] dark:text-[#cbd5e1]">
              <div>How many pages?</div>
              <div>What should it actually do?</div>
              <div>Who writes the copy &amp; assets?</div>
              <div>What calendar date is &ldquo;quickly&rdquo;?</div>
              <div>What is the exact budget cap?</div>
            </div>
          </section>
        </Reveal>

        {/* Section 02: Three Core Modules */}
        <Reveal>
          <section className="space-y-6">
            <div className="text-center space-y-2">
              <div className="text-xs font-mono uppercase tracking-[0.18em] text-[#091520]/65 dark:text-white/65">
                02 / Three Core Modules
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
                Clarity at every step.
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="rounded-2xl bg-white/85 dark:bg-[#0f172a]/85 backdrop-blur-md border border-black/10 dark:border-white/15 p-6 shadow-md space-y-2.5">
                <div className="h-9 w-9 rounded-xl bg-[#0f9a6e]/12 text-[#0f9a6e] flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold">EvidenceGuard</h3>
                <div className="text-xs font-semibold text-[#0f9a6e]">Trust the evidence</div>
                <p className="text-xs sm:text-sm text-[#3d5163] dark:text-[#cbd5e1] leading-relaxed">
                  Traces every confirmed requirement back to an exact character span in the client&apos;s own words. No quote, no confirmation.
                </p>
              </div>

              <div className="rounded-2xl bg-white/85 dark:bg-[#0f172a]/85 backdrop-blur-md border border-black/10 dark:border-white/15 p-6 shadow-md space-y-2.5">
                <div className="h-9 w-9 rounded-xl bg-[#b7741a]/12 text-[#b7741a] flex items-center justify-center">
                  <Target className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold">ScopeRadar</h3>
                <div className="text-xs font-semibold text-[#b7741a]">Discover what is missing</div>
                <p className="text-xs sm:text-sm text-[#3d5163] dark:text-[#cbd5e1] leading-relaxed">
                  Catches vague adjectives, Gen-Z slang, missing deadlines, conflicting budgets, and unpriced compliance or KYC scope.
                </p>
              </div>

              <div className="rounded-2xl bg-white/85 dark:bg-[#0f172a]/85 backdrop-blur-md border border-black/10 dark:border-white/15 p-6 shadow-md space-y-2.5">
                <div className="h-9 w-9 rounded-xl bg-[#0284c7]/12 text-[#0284c7] dark:text-sky-400 flex items-center justify-center">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold">ClarifyLoop</h3>
                <div className="text-xs font-semibold text-[#0284c7] dark:text-sky-400">Resolve uncertainty</div>
                <p className="text-xs sm:text-sm text-[#3d5163] dark:text-[#cbd5e1] leading-relaxed">
                  Ranks questions P1/P2/P3, adapts tone (Friendly/Formal/Firm), and turns client answers from <code>/intake/[id]</code> into locked requirements.
                </p>
              </div>
            </div>
          </section>
        </Reveal>

        {/* Section 03: Alternating Scroll Walkthrough */}
        <section id="how-it-works" className="space-y-10 scroll-mt-20">
          <Reveal>
            <div className="text-center space-y-2">
              <div className="text-xs font-mono uppercase tracking-[0.18em] text-[#091520]/65 dark:text-white/65">
                03 / How It Works
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
                From messy chat to locked SOW.
              </h2>
            </div>
          </Reveal>

          <Reveal delay={50}>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-5 space-y-2">
                <div className="text-4xl font-mono font-bold text-[#091520]/25 dark:text-white/25">01</div>
                <h3 className="text-xl font-bold">Paste, dictate, or record</h3>
                <p className="text-sm text-[#3d5163] dark:text-[#cbd5e1] leading-relaxed">
                  Drop raw WhatsApp threads, emails, PDFs, OCR screenshots, Hindi/Hinglish voice notes, or hit <strong>Record Call</strong> to transcribe a Discord/Meet call directly via Gemini.
                </p>
              </div>
              <div className="md:col-span-7 rounded-2xl bg-white/90 dark:bg-[#0f172a]/90 border border-black/10 dark:border-white/15 p-5 shadow-lg text-xs space-y-2.5">
                <div className="font-mono text-[10.5px] uppercase text-[#5a6b7a]">Sample Client Input</div>
                <p className="text-sm leading-relaxed">
                  Build a{' '}
                  <span className="bg-amber-200/70 dark:bg-amber-500/25 px-1 rounded">modern</span>{' '}
                  website{' '}
                  <span className="bg-amber-200/70 dark:bg-amber-500/25 px-1 rounded">quickly</span>. Needs a{' '}
                  <span className="bg-emerald-200/70 dark:bg-emerald-500/25 px-1 rounded font-medium">contact form</span>.
                </p>
                <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-semibold">
                  <span className="px-2 py-0.5 rounded-full bg-[#0f9a6e]/15 text-[#0f9a6e]">Contact form • Confirmed</span>
                  <span className="px-2 py-0.5 rounded-full bg-[#b7741a]/15 text-[#9a5b0c] dark:text-amber-300">modern • Unclear</span>
                  <span className="px-2 py-0.5 rounded-full bg-[#c92a35]/15 text-[#c92a35]">Page count • Missing</span>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={80}>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-7 md:order-1 order-2 rounded-2xl bg-white/90 dark:bg-[#0f172a]/90 border border-black/10 dark:border-white/15 p-5 shadow-lg grid grid-cols-3 gap-2.5 text-xs">
                <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                  <div className="font-bold text-[#0f9a6e]">Extractor</div>
                  <div className="text-[11px] mt-1 text-[#3d5163] dark:text-[#cbd5e1]">Anchored &ldquo;contact form&rdquo;</div>
                </div>
                <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20">
                  <div className="font-bold text-[#b7741a]">Skeptic</div>
                  <div className="text-[11px] mt-1 text-[#3d5163] dark:text-[#cbd5e1]">Flags &ldquo;modern&rdquo; &amp; &ldquo;quickly&rdquo;</div>
                </div>
                <div className="p-2.5 rounded-xl bg-sky-500/10 border border-sky-500/20">
                  <div className="font-bold text-[#0284c7] dark:text-sky-400">Judge</div>
                  <div className="text-[11px] mt-1 text-[#3d5163] dark:text-[#cbd5e1]">Hold quote until resolved</div>
                </div>
              </div>
              <div className="md:col-span-5 md:order-2 order-1 space-y-2">
                <div className="text-4xl font-mono font-bold text-[#091520]/25 dark:text-white/25">02</div>
                <h3 className="text-xl font-bold">Three AI agents debate the brief</h3>
                <p className="text-sm text-[#3d5163] dark:text-[#cbd5e1] leading-relaxed">
                  Instead of blindly trusting one model, Lockinn runs Extractor, Skeptic, and Judge in sequence so unverified guesses get challenged before you ever price the job.
                </p>
              </div>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-5 space-y-2">
                <div className="text-4xl font-mono font-bold text-[#091520]/25 dark:text-white/25">03</div>
                <h3 className="text-xl font-bold">Align, quote &amp; lock with SHA-256</h3>
                <p className="text-sm text-[#3d5163] dark:text-[#cbd5e1] leading-relaxed">
                  Send copy-ready questions via Gmail, Mail, WhatsApp, or Slack—or share a PIN-protected <code>/intake/[id]</code> link. Then convert quotes across 5 currencies, catch live scope creep, and lock a signed SOW PDF.
                </p>
              </div>
              <div className="md:col-span-7 rounded-2xl bg-white/90 dark:bg-[#0f172a]/90 border border-black/10 dark:border-white/15 p-5 shadow-lg flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2 font-semibold text-[#0f9a6e]">
                  <CheckCircle2 className="w-4 h-4" />
                  SHA-256 SOW Locked
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {['PDF', 'JSON', 'Word', 'Linear', 'Jira', 'Notion'].map((fmt) => (
                    <span key={fmt} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/5 dark:bg-white/10 font-mono text-[11px]">
                      <FileDown className="w-3 h-3" /> {fmt}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </section>

        {/* Section 04: Trust & Verification */}
        <Reveal>
          <section className="space-y-5">
            <div className="text-xs font-mono uppercase tracking-[0.18em] text-[#091520]/65 dark:text-white/65">
              04 / Trust &amp; Verification
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="rounded-2xl bg-white/85 dark:bg-[#0f172a]/85 backdrop-blur-md border border-black/10 dark:border-white/15 p-6 shadow-lg space-y-3 text-xs sm:text-sm">
                <div className="flex items-center gap-2 font-bold text-base">
                  <CheckCircle2 className="w-5 h-5 text-[#0f9a6e]" />
                  Quote Verification Only
                </div>
                <p className="text-[#3d5163] dark:text-[#cbd5e1]">
                  Every confirmed requirement must match exact words inside the client message. Anything invented or unsupported is automatically downgraded to <strong>Unclear</strong>.
                </p>
                <div className="rounded-xl p-3 bg-black/[0.03] dark:bg-white/[0.04] space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-mono">&ldquo;contact form&rdquo;</span>
                    <span className="px-2 py-0.5 rounded-full bg-[#0f9a6e]/15 text-[#0f9a6e] font-semibold">Confirmed</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono">&ldquo;Includes 8 custom pages&rdquo;</span>
                    <span className="px-2 py-0.5 rounded-full bg-[#b7741a]/15 text-[#9a5b0c] dark:text-amber-300 font-semibold">Unclear</span>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-white/85 dark:bg-[#0f172a]/85 backdrop-blur-md border border-black/10 dark:border-white/15 p-6 shadow-lg space-y-3 text-xs sm:text-sm">
                <div className="flex items-center gap-2 font-bold text-base">
                  <Lock className="w-5 h-5 text-[#0284c7] dark:text-sky-400" />
                  Security &amp; Human Sign-Off
                </div>
                <ul className="space-y-2 text-[#3d5163] dark:text-[#cbd5e1]">
                  <li>&bull; <strong>Supabase JWT + RLS</strong>: Private rooms isolate data per user.</li>
                  <li>&bull; <strong>Multi-Turn Conflict Hold</strong>: Contradictory budgets block sharing.</li>
                  <li>&bull; <strong>Nothing auto-sent</strong>: You review and click before any email or link leaves Lockinn.</li>
                </ul>
              </div>
            </div>
          </section>
        </Reveal>

        {/* Section 05: Pipeline & Supported Formats */}
        <Reveal>
          <section className="space-y-5">
            <div className="text-xs font-mono uppercase tracking-[0.18em] text-[#091520]/65 dark:text-white/65">
              05 / Under The Hood
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {PIPELINE.map((p) => (
                <div key={p.step} className="rounded-xl bg-white/85 dark:bg-[#0f172a]/85 backdrop-blur-md border border-black/10 dark:border-white/15 p-4">
                  <div className="text-[10.5px] font-mono font-bold text-[#0284c7] dark:text-sky-400">{p.step}</div>
                  <div className="text-sm font-bold mt-0.5">{p.name}</div>
                  <p className="text-xs text-[#3d5163] dark:text-[#cbd5e1] mt-1 leading-relaxed">{p.detail}</p>
                </div>
              ))}
            </div>

            <div className="rounded-2xl bg-white/85 dark:bg-[#0f172a]/85 backdrop-blur-md border border-black/10 dark:border-white/15 overflow-hidden shadow-lg">
              <div className="px-5 py-3 border-b border-black/10 dark:border-white/10 text-sm font-semibold">
                Supported Input &amp; Export Formats
              </div>
              <div className="divide-y divide-black/10 dark:divide-white/10">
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
            </div>
          </section>
        </Reveal>

        {/* Closing CTA */}
        <Reveal>
          <section className="text-center rounded-3xl bg-white/85 dark:bg-[#0f172a]/85 backdrop-blur-md border border-black/10 dark:border-white/15 p-8 shadow-xl space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Stop guessing what the client meant.
            </h2>
            <p className="text-sm text-[#3d5163] dark:text-[#cbd5e1] max-w-md mx-auto">
              Open the Workbench with the Judge Demo or sign in to save rooms, custom rules, and locked SOWs.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                href="/login"
                className="px-7 py-3 rounded-full bg-[#091520] dark:bg-white text-white dark:text-[#091520] text-sm font-semibold shadow-lg hover:opacity-90 transition-opacity"
              >
                Try Lockinn Now
              </Link>
              <Link
                href="/"
                className="px-6 py-3 rounded-full border border-black/15 dark:border-white/20 text-sm font-semibold hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
              >
                Back to Home
              </Link>
            </div>
          </section>
        </Reveal>
      </main>
    </div>
  );
}
