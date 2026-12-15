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
    router.push('/app');
  };

  return (
    <div className="relative min-h-screen lg:h-screen lg:overflow-hidden flex flex-col text-[#091520] dark:text-white">
      <SkyBackdrop />

      {/* Top Navigation */}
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

          {/* Right Link */}
          <div className="flex items-center gap-4 text-[13px] font-medium">
            <button
              type="button"
              onClick={handleGetStarted}
              className="text-[#091520]/80 dark:text-white/80 hover:text-[#091520] dark:hover:text-white transition-colors cursor-pointer"
            >
              {isLoggedIn ? 'Workbench' : 'Sign in'}
            </button>
          </div>
        </div>
      </header>

      {/* Centered Hero */}
      <main className="relative z-20 flex-1 flex flex-col items-center justify-center text-center px-6 -mt-8">
        <div className="relative max-w-4xl">
          {/* Tilted Floating Tags */}
          <span className="hidden md:inline-flex items-center px-3 py-1 rounded-lg bg-white/90 dark:bg-[#1e293b]/90 text-[#091520] dark:text-white text-[11px] font-semibold shadow-md border border-black/10 dark:border-white/15 -rotate-6 absolute -top-5 -left-10">
            WhatsApp &amp; Emails
          </span>
          <span className="hidden md:inline-flex items-center px-3 py-1 rounded-lg bg-[#091520] dark:bg-white text-white dark:text-[#091520] text-[11px] font-semibold shadow-md rotate-6 absolute -top-4 -right-12">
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

        <p className="mt-5 text-[16px] sm:text-[17px] text-[#091520]/80 dark:text-white/80 max-w-xl leading-relaxed font-medium">
          Paste any messy client message. See what they confirmed, spot what&apos;s missing, and send clear follow-up questions in seconds.
        </p>

        {/* Interactive Try-Now Pill */}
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
            Check Brief
          </button>
        </form>
      </main>
    </div>
  );
}
