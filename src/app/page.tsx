'use client';

import Link from 'next/link';
import { SkyBackdrop } from '@/components/SkyBackdrop';

export default function HomePage() {
  return (
    <div className="relative min-h-screen lg:h-screen lg:overflow-hidden flex flex-col text-[var(--text-primary)]">
      <SkyBackdrop />

      {/* Full-width glassmorphic header */}
      <header className="relative z-20 shrink-0 border-b border-white/40 dark:border-white/15 bg-white/55 dark:bg-[#0b1120]/65 backdrop-blur-xl">
        <div className="mx-auto max-w-6xl px-6 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="h-7 w-7 rounded-lg bg-[#0284c7] text-white flex items-center justify-center text-xs font-bold tracking-tight">
              L
            </span>
            <span className="text-[16px] font-semibold tracking-tight text-[var(--text-primary)]">
              Lock<span className="text-[#0284c7] dark:text-sky-400">in</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-[13px] font-medium text-[var(--text-secondary)]">
            <Link href="/" className="text-[var(--text-primary)] underline underline-offset-4">
              Home
            </Link>
            <Link href="/app" className="hover:text-[var(--text-primary)] transition-colors">
              Workbench
            </Link>
            <Link href="/login" className="hover:text-[var(--text-primary)] transition-colors">
              Demo Account
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Toggle theme"
              onClick={() => {
                const isDark = document.documentElement.classList.toggle('dark');
                localStorage.setItem('theme', isDark ? 'dark' : 'light');
              }}
              className="px-2.5 py-1.5 rounded-lg border border-black/10 dark:border-white/20 bg-white/70 dark:bg-[#0f172a]/70 text-[12px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            >
              Theme
            </button>
            <Link
              href="/login"
              className="hidden sm:inline-block text-[13px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] px-2 py-1 transition-colors"
            >
              Log in
            </Link>
            <Link
              href="/app"
              className="px-4 py-1.5 rounded-lg bg-[#0284c7] text-white text-[13px] font-semibold hover:bg-[#0369a1] transition-colors"
            >
              Try Now &rsaquo;
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 flex flex-col justify-between mx-auto w-full max-w-6xl px-6 py-5 lg:py-7">
        {/* Hero: 2-Column Asymmetric Split */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center my-auto">
          {/* Left Column: Larger Editorial Copy & Sky-Blue CTAs */}
          <div className="lg:col-span-6 space-y-5">
            <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--text-secondary)]">
              <span className="inline-block w-7 h-[1px] bg-[var(--text-secondary)]" />
              Client Brief Auditor
            </div>

            <h1 className="text-5xl sm:text-6xl lg:text-[4rem] font-semibold tracking-tight leading-[1.03] text-[var(--text-primary)]">
              Got a vague
              <br />
              <span className="text-[#0284c7] dark:text-sky-400">client brief?</span>
            </h1>

            <p className="text-[16px] leading-relaxed text-[var(--text-secondary)] max-w-lg">
              Turn messy emails, WhatsApp threads, PDFs, or voice notes into a span-verified scope. Lockin flags missing decisions before you quote, writes client-ready follow-ups, and locks your final SOW.
            </p>

            {/* Highlighted Sky-Blue CTA + Secondary */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href="/app"
                className="px-7 py-3.5 rounded-xl bg-[#0284c7] text-white text-[15px] font-semibold shadow-[4px_4px_0px_0px_#7dd3fc] dark:shadow-[4px_4px_0px_0px_#075985] hover:bg-[#0369a1] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_0px_#7dd3fc] transition-all"
              >
                Try Now &rarr;
              </Link>
              <Link
                href="/login"
                className="px-6 py-3.5 rounded-xl bg-white/85 dark:bg-[#0f172a]/85 backdrop-blur-md text-[var(--text-primary)] text-[15px] font-semibold border border-black/15 dark:border-white/25 hover:bg-white dark:hover:bg-slate-900 transition-colors"
              >
                Sign in / Log in
              </Link>
            </div>
          </div>

          {/* Right Column: Wider Centered Photo with Elements Behind */}
          <div className="lg:col-span-6 flex justify-center relative">
            <div className="relative w-full max-w-[490px]">
              {/* Geometric & glassmorphic elements behind */}
              <div className="hidden sm:block absolute -top-6 -right-6 w-32 h-32 rounded-full bg-sky-300/45 dark:bg-sky-500/20 blur-[1px] pointer-events-none" />
              <div className="hidden sm:block absolute -bottom-5 -left-5 w-24 h-24 rounded-full border-2 border-sky-400/50 dark:border-sky-400/30 pointer-events-none" />
              <div className="hidden sm:block absolute top-1/2 -right-8 w-16 h-16 rounded-2xl rotate-12 bg-amber-200/50 dark:bg-amber-400/15 pointer-events-none" />

              {/* Wider, larger rounded-3xl photo frame */}
              <div className="relative overflow-hidden rounded-3xl border-2 border-white/80 dark:border-white/20 shadow-2xl bg-white/40 dark:bg-slate-900/40 aspect-[16/10.5]">
                <img
                  src="/hero-freelancer.jpg"
                  alt="Freelancer reviewing a vague client brief"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Subtle floating glassmorphic status chips */}
              <div className="hidden sm:flex items-center gap-2 absolute -bottom-3 left-5 px-3.5 py-2 rounded-xl bg-white/80 dark:bg-[#0f172a]/85 backdrop-blur-xl border border-white/60 dark:border-white/15 shadow-lg text-[12px] font-medium">
                <span className="h-2 w-2 rounded-full bg-amber-500" />
                <span>4 missing details flagged before quoting</span>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom Glassmorphism Section (Larger + More Context) */}
        <section className="mt-6 lg:mt-0 rounded-2xl bg-white/60 dark:bg-[#0f172a]/60 backdrop-blur-xl border border-white/60 dark:border-white/15 shadow-xl overflow-hidden">
          {/* Editorial Strip */}
          <div className="border-b border-black/10 dark:border-white/10 py-3 px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text-secondary)]">
            <span>Every brief, locked before work.</span>
            <span className="font-medium normal-case tracking-normal text-[12px]">
              Scope clarity &nbsp;&#10023;&nbsp; Client-ready questions &nbsp;&#10023;&nbsp; Locked SOWs
            </span>
          </div>

          {/* 3-Column Glassmorphic Pillars */}
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-black/10 dark:divide-white/10">
            <div className="p-5">
              <div className="text-[11px] font-mono text-[#0284c7] dark:text-sky-400 font-semibold mb-1.5">
                01 / INGEST
              </div>
              <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
                Multi-Modal Input
              </h2>
              <p className="text-[13px] text-[var(--text-secondary)] mt-1.5 leading-relaxed">
                Paste messy WhatsApp chats, emails, PDFs, screenshots (OCR), or dictate live with Voice Mic and Hinglish cleanup.
              </p>
            </div>

            <div className="p-5">
              <div className="text-[11px] font-mono text-[#0284c7] dark:text-sky-400 font-semibold mb-1.5">
                02 / AUDIT
              </div>
              <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
                Zero Silent Invention
              </h2>
              <p className="text-[13px] text-[var(--text-secondary)] mt-1.5 leading-relaxed">
                Every confirmed requirement links to an exact client quote. Vague buzzwords and missing deadlines stay flagged until resolved.
              </p>
            </div>

            <div className="p-5">
              <div className="text-[11px] font-mono text-[#0284c7] dark:text-sky-400 font-semibold mb-1.5">
                03 / HANDOFF
              </div>
              <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
                Quote &amp; SOW Lock
              </h2>
              <p className="text-[13px] text-[var(--text-secondary)] mt-1.5 leading-relaxed">
                Generate copy-ready client questions, calibrated 40/30/30 milestone quotes, and export locked SOW PDFs, Linear, or Jira.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
