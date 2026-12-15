'use client';

import Link from 'next/link';
import { SkyBackdrop } from '@/components/SkyBackdrop';

export default function HomePage() {
  return (
    <div className="relative min-h-screen lg:h-screen lg:overflow-hidden flex flex-col text-[var(--text-primary)]">
      <SkyBackdrop />

      {/* Full-width glassmorphic header */}
      <header className="relative z-20 shrink-0 border-b border-white/40 dark:border-white/15 bg-white/55 dark:bg-[#0b1120]/65 backdrop-blur-xl">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-12 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="h-7 w-7 rounded-lg bg-[#091520] dark:bg-white text-white dark:text-[#091520] flex items-center justify-center text-xs font-bold tracking-tight">
              L
            </span>
            <span className="text-[16px] font-semibold tracking-tight text-[var(--text-primary)]">
              Lockin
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
              className="px-4 py-1.5 rounded-lg bg-[#091520] dark:bg-white text-white dark:text-[#091520] text-[13px] font-semibold hover:opacity-90 transition-opacity"
            >
              Try Now &rsaquo;
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 flex flex-col justify-between mx-auto w-full max-w-[1440px] px-6 lg:px-12 py-5 lg:py-6">
        {/* Hero: 50/50 Split */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center my-auto">
          {/* Left Half: 80% covered with large, clear, non-tech copy */}
          <div className="w-full lg:w-[88%] space-y-5">
            <div className="flex items-center gap-3 text-[12px] font-semibold uppercase tracking-[0.16em] text-[var(--text-secondary)]">
              <span className="inline-block w-8 h-[1px] bg-[var(--text-secondary)]" />
              Before You Quote Or Start
            </div>

            <h1 className="text-5xl sm:text-6xl lg:text-[4.5rem] font-semibold tracking-tight leading-[1.02] text-[var(--text-primary)]">
              Got a vague
              <br />
              client brief?
            </h1>

            <p className="text-[17px] sm:text-[18px] leading-relaxed text-[var(--text-secondary)]">
              Clients send messy texts, voice notes, and half-baked ideas—then expect a fixed price. Lockin shows you what they actually agreed to, highlights every missing detail, and writes the exact questions to ask before you start work.
            </p>

            {/* Black & White CTA + Secondary */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href="/app"
                className="px-8 py-4 rounded-xl bg-[#091520] dark:bg-white text-white dark:text-[#091520] text-[16px] font-semibold shadow-[4px_4px_0px_0px_rgba(9,21,32,0.25)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,0.25)] hover:opacity-90 hover:translate-x-[1px] hover:translate-y-[1px] transition-all"
              >
                Try Now &rarr;
              </Link>
              <Link
                href="/login"
                className="px-7 py-4 rounded-xl bg-white/85 dark:bg-[#0f172a]/85 backdrop-blur-md text-[var(--text-primary)] text-[16px] font-semibold border border-black/15 dark:border-white/25 hover:bg-white dark:hover:bg-slate-900 transition-colors"
              >
                Sign in / Log in
              </Link>
            </div>
          </div>

          {/* Right Half: 1.5x bigger real stock image in unique shape */}
          <div className="flex justify-center items-center relative">
            <div className="relative w-full">
              {/* Geometric & glassmorphic elements behind */}
              <div className="hidden sm:block absolute -top-6 -right-6 w-40 h-40 rounded-full bg-white/40 dark:bg-white/10 blur-[1px] pointer-events-none" />
              <div className="hidden sm:block absolute -bottom-6 -left-6 w-32 h-32 rounded-full border-2 border-black/15 dark:border-white/20 pointer-events-none" />
              <div className="hidden sm:block absolute top-1/3 -left-6 w-14 h-14 rounded-2xl -rotate-12 bg-black/10 dark:bg-white/10 pointer-events-none" />

              {/* Unique asymmetric shape: large top-left & bottom-right curves */}
              <div className="relative overflow-hidden rounded-tl-[96px] rounded-br-[96px] rounded-tr-2xl rounded-bl-2xl border-2 border-white/85 dark:border-white/20 shadow-2xl bg-white/40 dark:bg-slate-900/40 aspect-[16/11.5]">
                <img
                  src="https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=1400&q=85"
                  alt="Designer planning project scope and deliverables"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Subtle floating glassmorphic status chip */}
              <div className="hidden sm:flex items-center gap-2.5 absolute -bottom-3.5 left-6 px-4 py-2.5 rounded-xl bg-white/85 dark:bg-[#0f172a]/90 backdrop-blur-xl border border-white/60 dark:border-white/15 shadow-lg text-[13px] font-medium">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                <span>Scope locked before work starts</span>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom Glassmorphism Section: Wider, clean, non-tech friendly */}
        <section className="mt-6 lg:mt-0 w-full rounded-2xl bg-white/65 dark:bg-[#0f172a]/65 backdrop-blur-xl border border-white/65 dark:border-white/15 shadow-xl overflow-hidden">
          <div className="border-b border-black/10 dark:border-white/10 py-2.5 px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text-secondary)]">
            <span>No more guessing what the client meant.</span>
            <span className="font-medium normal-case tracking-normal text-[12px]">
              Clear scope &nbsp;&#10023;&nbsp; Polite follow-up questions &nbsp;&#10023;&nbsp; Protected quotes
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-black/10 dark:divide-white/10">
            <div className="px-6 py-4">
              <div className="text-[11px] font-mono text-[var(--text-muted)] font-semibold mb-1">
                01 / DROP IT IN
              </div>
              <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
                Paste Anything Clients Send
              </h2>
              <p className="text-[13px] text-[var(--text-secondary)] mt-1 leading-relaxed">
                Drop in messy WhatsApp chats, long emails, PDFs, screenshots, or record a quick voice note. No formatting needed.
              </p>
            </div>

            <div className="px-6 py-4">
              <div className="text-[11px] font-mono text-[var(--text-muted)] font-semibold mb-1">
                02 / SPOT THE GAPS
              </div>
              <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
                Catch Missing Details Early
              </h2>
              <p className="text-[13px] text-[var(--text-secondary)] mt-1 leading-relaxed">
                See what the client actually confirmed in their own words, and what is still unclear—like deadlines, budget, or deliverables.
              </p>
            </div>

            <div className="px-6 py-4">
              <div className="text-[11px] font-mono text-[var(--text-muted)] font-semibold mb-1">
                03 / LOCK THE DEAL
              </div>
              <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
                Send Questions &amp; Lock Scope
              </h2>
              <p className="text-[13px] text-[var(--text-secondary)] mt-1 leading-relaxed">
                Copy polite follow-up questions in one click, build a clear price and milestone quote, and export a final agreement PDF.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
