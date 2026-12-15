'use client';

import Link from 'next/link';
import { SkyBackdrop } from '@/components/SkyBackdrop';

export default function HomePage() {
  return (
    <div className="relative min-h-screen lg:h-screen lg:overflow-hidden flex flex-col text-[var(--text-primary)]">
      <SkyBackdrop />

      {/* Full-width architectural header with 1px hairline */}
      <header className="relative z-20 shrink-0 border-b border-slate-900/10 dark:border-white/15 bg-white/85 dark:bg-[#0b1120]/85 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-6 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="h-7 w-7 bg-[#4F46E5] text-white flex items-center justify-center text-xs font-bold tracking-tight">
              L
            </span>
            <span className="text-[16px] font-semibold tracking-tight text-[var(--text-primary)]">
              Lock<span className="text-[#4F46E5] dark:text-indigo-400">in</span>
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
              className="px-2.5 py-1.5 border border-slate-900/15 dark:border-white/20 bg-white dark:bg-[#0f172a] text-[12px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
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
              className="px-4 py-1.5 bg-[#4F46E5] text-white text-[13px] font-semibold border border-[#4F46E5] hover:bg-[#4338CA] transition-colors"
            >
              Try Now &rsaquo;
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 flex flex-col justify-between mx-auto w-full max-w-6xl px-6 py-6 lg:py-8">
        {/* Hero: 2-Column Asymmetric Split */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center my-auto">
          {/* Left Column: Editorial Copy & Highlighted CTAs */}
          <div className="lg:col-span-6 space-y-5">
            <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--text-secondary)]">
              <span className="inline-block w-7 h-[1px] bg-[var(--text-secondary)]" />
              Client Brief Auditor
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold tracking-tight leading-[1.06] text-[var(--text-primary)]">
              Got a vague
              <br />
              <span className="text-[#4F46E5] dark:text-indigo-400">client brief?</span>
            </h1>

            <p className="text-[15px] leading-relaxed text-[var(--text-secondary)] max-w-md">
              Lockin separates confirmed scope from missing details before you quote or start work.
            </p>

            {/* Sharp rectangular CTAs with purple highlight & tactile offset shadow */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href="/app"
                className="px-6 py-3 bg-[#4F46E5] text-white text-[14px] font-semibold border border-[#4F46E5] shadow-[4px_4px_0px_0px_#A5B4FC] dark:shadow-[4px_4px_0px_0px_#312E81] hover:bg-[#4338CA] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_0px_#A5B4FC] transition-all"
              >
                Try Now &rarr;
              </Link>
              <Link
                href="/login"
                className="px-5 py-3 bg-white dark:bg-[#0f172a] text-[var(--text-primary)] text-[14px] font-semibold border border-slate-900/20 dark:border-white/25 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
              >
                Sign in / Log in
              </Link>
            </div>
          </div>

          {/* Right Column: Arch-Topped Editorial Photo */}
          <div className="lg:col-span-6 flex justify-center lg:justify-end relative">
            <div className="relative w-full max-w-[380px] sm:max-w-[410px]">
              {/* Subtle flat geometric accents behind the arch */}
              <div className="hidden sm:block absolute -top-5 -right-5 w-24 h-24 rounded-full bg-indigo-200/60 dark:bg-indigo-500/20 pointer-events-none" />
              <div className="hidden sm:block absolute -bottom-4 -left-4 w-16 h-16 rounded-full border-2 border-indigo-300/70 dark:border-indigo-400/30 pointer-events-none" />

              {/* Arch-topped photograph */}
              <div className="relative overflow-hidden rounded-t-[200px] border-2 border-white dark:border-slate-800 shadow-xl bg-white dark:bg-slate-900 aspect-[4/4.3]">
                <img
                  src="/hero-freelancer.jpg"
                  alt="Freelancer reviewing a vague client brief"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Bottom Architectural Strip + 3-Column Hairline Grid */}
        <section className="mt-6 lg:mt-0">
          {/* Mid-Page Editorial Strip */}
          <div className="border-t border-b border-slate-900/15 dark:border-white/15 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text-secondary)] bg-white/90 dark:bg-[#0b1120]/90 backdrop-blur-sm px-4">
            <span>Every brief, locked before work.</span>
            <span className="font-medium normal-case tracking-normal text-[12px]">
              Scope clarity &nbsp;&#10023;&nbsp; Client-ready questions &nbsp;&#10023;&nbsp; Locked SOWs
            </span>
          </div>

          {/* 3-Column Hairline-Divided Pillars */}
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-900/15 dark:divide-white/15 border-b border-slate-900/15 dark:border-white/15 bg-white/90 dark:bg-[#0b1120]/90 backdrop-blur-sm">
            <div className="p-4">
              <div className="text-[11px] font-mono text-[var(--text-muted)] mb-1">01 / INGEST</div>
              <h2 className="text-[13px] font-semibold text-[var(--text-primary)]">
                Multi-Modal Input
              </h2>
              <p className="text-[12px] text-[var(--text-secondary)] mt-1 leading-relaxed">
                Paste chats, WhatsApp, PDFs, screenshots (OCR), or dictate via Voice Mic.
              </p>
            </div>

            <div className="p-4">
              <div className="text-[11px] font-mono text-[var(--text-muted)] mb-1">02 / AUDIT</div>
              <h2 className="text-[13px] font-semibold text-[var(--text-primary)]">
                Zero Silent Invention
              </h2>
              <p className="text-[12px] text-[var(--text-secondary)] mt-1 leading-relaxed">
                Every confirmed item links to an exact quote span. Vague terms stay flagged.
              </p>
            </div>

            <div className="p-4">
              <div className="text-[11px] font-mono text-[var(--text-muted)] mb-1">03 / HANDOFF</div>
              <h2 className="text-[13px] font-semibold text-[var(--text-primary)]">
                Quote &amp; SOW Lock
              </h2>
              <p className="text-[12px] text-[var(--text-secondary)] mt-1 leading-relaxed">
                Export calibrated quotes, 40/30/30 milestones, SOW PDF, Linear &amp; Jira.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
