'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { SkyBackdrop } from '@/components/SkyBackdrop';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';

export default function HomePage() {
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [heroBrief, setHeroBrief] = useState('');

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      setIsLoggedIn(Boolean(data.session));
    });
  }, []);

  const handleGetStarted = () => {
    router.push(isLoggedIn ? '/app' : '/login');
  };

  const handleTryBrief = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = heroBrief.trim();
    if (trimmed) {
      try {
        localStorage.setItem('lockin_prefill_brief', trimmed);
      } catch {
        // ignore storage errors
      }
    }
    router.push(isLoggedIn ? '/app' : '/app');
  };

  return (
    <div className="relative min-h-screen lg:h-screen lg:overflow-hidden flex flex-col text-[#091520] dark:text-white">
      <SkyBackdrop />

      {/* Top Navigation: BridgeAI-inspired clean header with centered pill */}
      <header className="relative z-20 shrink-0">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="h-7 w-7 rounded-lg bg-[#091520] dark:bg-white text-white dark:text-[#091520] flex items-center justify-center text-xs font-bold tracking-tight">
              L
            </span>
            <span className="text-[16px] font-semibold tracking-tight">Lockin</span>
          </Link>

          {/* Centered Floating Pill */}
          <nav className="hidden md:flex items-center gap-1 p-1 rounded-full bg-white/75 dark:bg-[#0f172a]/75 backdrop-blur-xl border border-black/10 dark:border-white/15 shadow-sm text-[13px] font-medium">
            <Link
              href="/app"
              className="px-4 py-1.5 rounded-full text-[#091520]/80 dark:text-white/80 hover:text-[#091520] dark:hover:text-white transition-colors"
            >
              Workbench
            </Link>
            <Link
              href="/login"
              className="px-4 py-1.5 rounded-full text-[#091520]/80 dark:text-white/80 hover:text-[#091520] dark:hover:text-white transition-colors"
            >
              Demo Account
            </Link>
            <button
              type="button"
              onClick={() => {
                const isDark = document.documentElement.classList.toggle('dark');
                localStorage.setItem('theme', isDark ? 'dark' : 'light');
              }}
              className="px-4 py-1.5 rounded-full text-[#091520]/80 dark:text-white/80 hover:text-[#091520] dark:hover:text-white transition-colors cursor-pointer"
            >
              Theme
            </button>
            <button
              type="button"
              onClick={handleGetStarted}
              className="ml-1 px-4 py-1.5 rounded-full bg-[#091520] dark:bg-white text-white dark:text-[#091520] font-semibold hover:opacity-90 transition-opacity cursor-pointer"
            >
              {isLoggedIn ? 'Open App' : 'Let’s get started'}
            </button>
          </nav>

          {/* Right Links */}
          <div className="flex items-center gap-4 text-[13px] font-medium">
            <button
              type="button"
              onClick={handleGetStarted}
              className="text-[#091520]/80 dark:text-white/80 hover:text-[#091520] dark:hover:text-white transition-colors cursor-pointer"
            >
              {isLoggedIn ? 'Workbench →' : 'Sign in →'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Viewport Content */}
      <main className="relative z-20 flex-1 flex flex-col justify-between mx-auto w-full max-w-[1400px] px-6 lg:px-10 pb-6 pt-2">
        {/* Top-Left Floating Glassmorphic Status Card (Creatie-inspired) */}
        <div className="hidden lg:flex items-center justify-between pt-2">
          <div className="max-w-[270px] p-3.5 rounded-2xl bg-white/55 dark:bg-[#0f172a]/55 backdrop-blur-xl border border-white/50 dark:border-white/15 shadow-sm">
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#091520]/70 dark:text-white/70">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Live Brief Auditor
            </div>
            <p className="mt-1.5 text-[12px] leading-snug text-[#091520]/85 dark:text-white/85">
              Catches vague words, missing deadlines, and hidden scope before you quote.
            </p>
          </div>
        </div>

        {/* Center Hero: Massive Two-Tone Headline + Tilted Tags + Interactive Input Pill */}
        <section className="flex flex-col items-center text-center my-auto px-2">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/75 dark:bg-[#0f172a]/75 backdrop-blur-md border border-black/10 dark:border-white/15 text-[12px] font-medium text-[#091520]/80 dark:text-white/85 mb-5">
            <span>&#10022;</span>
            <span>Built for freelancers, designers &amp; agencies</span>
          </div>

          <div className="relative max-w-4xl">
            {/* Tilted Floating Tags (Creatie-inspired) */}
            <span className="hidden md:inline-flex items-center px-3 py-1 rounded-lg bg-white/90 dark:bg-[#1e293b]/90 text-[#091520] dark:text-white text-[11px] font-semibold shadow-md border border-black/10 dark:border-white/15 -rotate-6 absolute -top-4 -left-10">
              WhatsApp &amp; Emails
            </span>
            <span className="hidden md:inline-flex items-center px-3 py-1 rounded-lg bg-[#091520] dark:bg-white text-white dark:text-[#091520] text-[11px] font-semibold shadow-md rotate-6 absolute -top-3 -right-12">
              Missing Details Flagged
            </span>
            <span className="hidden md:inline-flex items-center px-3 py-1 rounded-lg bg-white/90 dark:bg-[#1e293b]/90 text-[#091520] dark:text-white text-[11px] font-semibold shadow-md border border-black/10 dark:border-white/15 rotate-3 absolute -bottom-3 -right-6">
              Locked SOW PDF
            </span>

            <h1 className="text-5xl sm:text-6xl lg:text-[4.6rem] font-bold tracking-tight leading-[1.03] text-[#091520] dark:text-white">
              Turn vague briefs{' '}
              <span className="text-[#091520]/55 dark:text-white/60 block sm:inline">
                into locked scope.
              </span>
            </h1>
          </div>

          <p className="mt-4 text-[16px] sm:text-[17px] text-[#091520]/80 dark:text-white/80 max-w-xl leading-relaxed font-medium">
            Paste any messy client message. See what they confirmed, spot what&apos;s missing, and send clear follow-up questions in seconds.
          </p>

          {/* Interactive Try-Now Pill (Nexora-inspired) */}
          <form
            onSubmit={handleTryBrief}
            className="mt-7 w-full max-w-xl flex items-center gap-2 p-1.5 rounded-full bg-white/95 dark:bg-[#0f172a]/90 backdrop-blur-xl border border-black/15 dark:border-white/20 shadow-xl"
          >
            <input
              type="text"
              value={heroBrief}
              onChange={(e) => setHeroBrief(e.target.value)}
              placeholder='Paste a brief: e.g. "Need a modern website ASAP with a form"'
              className="flex-1 bg-transparent px-4 py-2.5 text-[14px] text-[#091520] dark:text-white placeholder:text-[#091520]/45 dark:placeholder:text-white/45 focus:outline-none"
            />
            <button
              type="submit"
              className="shrink-0 px-5 py-2.5 rounded-full bg-[#091520] dark:bg-white text-white dark:text-[#091520] text-[13px] font-semibold hover:opacity-90 transition-opacity cursor-pointer"
            >
              Check Brief &rarr;
            </button>
          </form>
        </section>

        {/* Bottom Corners: BridgeAI-left + Sanctuary-right Spec Sheet */}
        <section className="flex flex-col md:flex-row md:items-end justify-between gap-6 pt-4">
          {/* Bottom-Left: Summary + Smart Auth CTA */}
          <div className="max-w-sm space-y-3">
            <div className="text-[13px] font-semibold text-[#091520] dark:text-white">
              &mdash; Not just notes. A clear agreement.
            </div>
            <p className="text-[13px] leading-relaxed text-[#091520]/80 dark:text-white/80">
              Works with pasted chats, screenshots, PDFs, or voice notes—so you never quote blind or eat unpaid revisions.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleGetStarted}
                className="px-5 py-2.5 rounded-full bg-[#091520] dark:bg-white text-white dark:text-[#091520] text-[13px] font-semibold shadow-md hover:opacity-90 transition-opacity cursor-pointer"
              >
                Let&apos;s get started
              </button>
              <Link
                href="/app"
                className="px-4 py-2.5 rounded-full bg-white/75 dark:bg-[#0f172a]/75 backdrop-blur-md border border-black/15 dark:border-white/20 text-[13px] font-semibold hover:bg-white dark:hover:bg-[#0f172a] transition-colors"
              >
                Open Workbench
              </Link>
            </div>
          </div>

          {/* Bottom-Right: Sanctuary-inspired Translucent Brief Spec Card */}
          <div className="w-full md:w-[320px] rounded-2xl bg-white/55 dark:bg-[#0f172a]/60 backdrop-blur-xl border border-white/60 dark:border-white/15 shadow-lg p-4 text-[12px]">
            <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-black/10 dark:border-white/15 text-[10px] font-mono uppercase tracking-widest text-[#091520]/65 dark:text-white/65">
              <span>What Lockin Checks</span>
              <span>4 Steps</span>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[#091520]/70 dark:text-white/70">Confirmed Scope</span>
                <span className="font-semibold">Exact Client Words</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[#091520]/70 dark:text-white/70">Missing Details</span>
                <span className="font-semibold">Deadline &amp; Budget</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[#091520]/70 dark:text-white/70">Client Follow-Up</span>
                <span className="font-semibold">1-Click Questions</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[#091520]/70 dark:text-white/70">Final Agreement</span>
                <span className="font-semibold">Quote &amp; SOW PDF</span>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
