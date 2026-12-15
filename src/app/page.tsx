'use client';

import { useState } from 'react';
import Link from 'next/link';
import { SkyBackdrop } from '@/components/SkyBackdrop';

type DisciplineKey = 'web' | 'brand' | 'video';

const SPECIMENS: Record<
  DisciplineKey,
  {
    label: string;
    quoteBefore: string;
    vagueSpan: string;
    quoteMiddle: string;
    confirmedSpan: string;
    quoteAfter: string;
    confirmedItem: string;
    missingItems: string;
    blockers: string;
  }
> = {
  web: {
    label: 'Web Brief',
    quoteBefore: '"Build a ',
    vagueSpan: 'modern website quickly',
    quoteMiddle: ' with a ',
    confirmedSpan: 'contact form',
    quoteAfter: '."',
    confirmedItem: 'Contact form (exact quote)',
    missingItems: 'Page count, tech stack, copy owner, target date',
    blockers: '4 blockers',
  },
  brand: {
    label: 'Branding Brief',
    quoteBefore: '"Need a ',
    vagueSpan: 'bold minimalist logo',
    quoteMiddle: ' and ',
    confirmedSpan: 'packaging design',
    quoteAfter: ' ASAP."',
    confirmedItem: 'Packaging design (exact quote)',
    missingItems: 'Deliverable formats, print specs, brand guidelines, deadline',
    blockers: '4 blockers',
  },
  video: {
    label: 'Video Brief',
    quoteBefore: '"Edit a ',
    vagueSpan: 'viral launch reel',
    quoteMiddle: ' in ',
    confirmedSpan: 'vertical 9:16',
    quoteAfter: ' with captions."',
    confirmedItem: 'Vertical 9:16 format (exact quote)',
    missingItems: 'Runtime, raw footage owner, music license, revision cap',
    blockers: '4 blockers',
  },
};

export default function HomePage() {
  const [activeSpecimen, setActiveSpecimen] = useState<DisciplineKey>('web');
  const spec = SPECIMENS[activeSpecimen];

  return (
    <div className="relative min-h-screen lg:h-screen lg:overflow-hidden flex flex-col text-[var(--text-primary)]">
      <SkyBackdrop />

      {/* Full-width architectural header with 1px hairline */}
      <header className="relative z-20 shrink-0 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-6 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="h-7 w-7 border border-[var(--border-strong)] bg-[var(--accent-primary)] text-[var(--bg-canvas)] flex items-center justify-center text-xs font-bold tracking-tight">
              L
            </span>
            <span className="text-[16px] font-semibold tracking-tight text-[var(--text-primary)]">
              Lock<span className="text-[var(--accent-primary)]">in</span>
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
              className="px-2.5 py-1.5 border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[12px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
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
              className="px-4 py-1.5 bg-[var(--accent-primary)] text-[var(--bg-canvas)] text-[13px] font-semibold border border-[var(--accent-primary)] hover:opacity-90 transition-opacity"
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
          {/* Left Column: Editorial Copy & Sharp CTAs */}
          <div className="lg:col-span-6 space-y-5">
            <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--text-secondary)]">
              <span className="inline-block w-7 h-[1px] bg-[var(--text-secondary)]" />
              Client Brief Auditor
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-semibold tracking-tight leading-[1.06] text-[var(--text-primary)]">
              Got a vague
              <br />
              <span className="text-[var(--accent-primary)]">client brief?</span>
            </h1>

            <p className="text-[15px] leading-relaxed text-[var(--text-secondary)] max-w-md">
              Lockin separates confirmed scope from missing details before you quote or start work.
            </p>

            {/* Sharp rectangular CTAs with tactile offset shadow */}
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                href="/app"
                className="px-6 py-2.5 bg-[var(--accent-primary)] text-[var(--bg-canvas)] text-[14px] font-semibold border border-[var(--accent-primary)] shadow-[4px_4px_0px_0px_var(--border-strong)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_0px_var(--border-strong)] transition-all"
              >
                Try Now &rarr;
              </Link>
              <Link
                href="/login"
                className="px-5 py-2.5 bg-[var(--bg-surface)]/85 text-[var(--text-primary)] text-[14px] font-semibold border border-[var(--border-strong)] hover:bg-[var(--bg-surface)] transition-colors"
              >
                Sign in / Sign up
              </Link>
            </div>
          </div>

          {/* Right Column: Editorial Framed Specimen */}
          <div className="lg:col-span-6 relative">
            {/* Subtle geometric backdrop accents */}
            <div className="hidden sm:block absolute -top-4 -right-4 w-24 h-24 rounded-full border border-[var(--border-strong)]/40 pointer-events-none" />
            <div className="hidden sm:block absolute -bottom-3 -left-3 w-16 h-16 border border-[var(--border-strong)]/30 pointer-events-none" />

            <div className="relative bg-[var(--bg-surface)]/95 border border-[var(--border-strong)] shadow-[6px_6px_0px_0px_var(--border-subtle)] p-5 sm:p-6">
              {/* Discipline Tabs */}
              <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-[var(--border-subtle)]">
                <div className="flex items-center gap-1">
                  {(['web', 'brand', 'video'] as DisciplineKey[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setActiveSpecimen(key)}
                      className={`px-2.5 py-1 text-[12px] font-semibold transition-colors border ${
                        activeSpecimen === key
                          ? 'bg-[var(--accent-primary)] text-[var(--bg-canvas)] border-[var(--accent-primary)]'
                          : 'bg-transparent text-[var(--text-secondary)] border-transparent hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {SPECIMENS[key].label}
                    </button>
                  ))}
                </div>
                <span className="text-[11px] font-mono font-semibold text-amber-600 dark:text-amber-400">
                  {spec.blockers}
                </span>
              </div>

              {/* Client Quote */}
              <div className="py-4 text-[14px] leading-relaxed text-[var(--text-primary)] border-b border-[var(--border-subtle)]">
                {spec.quoteBefore}
                <span className="underline decoration-wavy decoration-rose-500/80 underline-offset-4 font-medium">
                  {spec.vagueSpan}
                </span>
                {spec.quoteMiddle}
                <span className="bg-emerald-500/15 border-b border-emerald-500/60 px-1 py-0.5 font-medium">
                  {spec.confirmedSpan}
                </span>
                {spec.quoteAfter}
              </div>

              {/* Audit Output */}
              <div className="pt-3.5 space-y-2 text-[12px]">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
                    Confirmed
                  </span>
                  <span className="text-[var(--text-secondary)] text-right">
                    {spec.confirmedItem}
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <span className="font-semibold text-rose-600 dark:text-rose-400 shrink-0">
                    Missing
                  </span>
                  <span className="text-[var(--text-secondary)] text-right">
                    {spec.missingItems}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom Architectural Strip + 3-Column Hairline Grid */}
        <section className="mt-6 lg:mt-0">
          {/* Mid-Page Editorial Strip */}
          <div className="border-t border-b border-[var(--border-subtle)] py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text-secondary)] bg-[var(--bg-surface)]/75 backdrop-blur-sm px-4">
            <span>Every brief, locked before work.</span>
            <span className="font-medium normal-case tracking-normal text-[12px]">
              221/221 Verified Cases &nbsp;&#10023;&nbsp; 5 Creative Disciplines &nbsp;&#10023;&nbsp; SHA-256 SOW Lock
            </span>
          </div>

          {/* 3-Column Hairline-Divided Pillars */}
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[var(--border-subtle)] border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 backdrop-blur-sm">
            <div className="p-4 flex items-start justify-between gap-3">
              <div>
                <div className="text-[11px] font-mono text-[var(--text-muted)] mb-1">01 / INGEST</div>
                <h2 className="text-[13px] font-semibold text-[var(--text-primary)]">
                  Multi-Modal Input
                </h2>
                <p className="text-[12px] text-[var(--text-secondary)] mt-1 leading-relaxed">
                  Paste chats, WhatsApp, PDFs, screenshots (OCR), or dictate via Voice Mic.
                </p>
              </div>
            </div>

            <div className="p-4 flex items-start justify-between gap-3">
              <div>
                <div className="text-[11px] font-mono text-[var(--text-muted)] mb-1">02 / AUDIT</div>
                <h2 className="text-[13px] font-semibold text-[var(--text-primary)]">
                  Zero Silent Invention
                </h2>
                <p className="text-[12px] text-[var(--text-secondary)] mt-1 leading-relaxed">
                  Every confirmed item links to an exact quote span. Vague terms stay flagged.
                </p>
              </div>
            </div>

            <div className="p-4 flex items-start justify-between gap-3">
              <div>
                <div className="text-[11px] font-mono text-[var(--text-muted)] mb-1">03 / HANDOFF</div>
                <h2 className="text-[13px] font-semibold text-[var(--text-primary)]">
                  Quote &amp; SOW Lock
                </h2>
                <p className="text-[12px] text-[var(--text-secondary)] mt-1 leading-relaxed">
                  Export calibrated quotes, 40/30/30 milestones, SHA-256 SOW PDF, Linear &amp; Jira.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
