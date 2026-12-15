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
  const [navigatingToApp, setNavigatingToApp] = useState(false);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      setIsLoggedIn(Boolean(data.session));
    });
  }, []);

  const goToApp = () => {
    setNavigatingToApp(true);
    setTimeout(() => {
      router.push('/app');
    }, 320);
  };

  const handleGetStarted = () => {
    if (isLoggedIn) {
      goToApp();
    } else {
      router.push('/login');
    }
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
    goToApp();
  };

  return (
    <div className="relative min-h-screen lg:h-screen lg:overflow-hidden flex flex-col text-[#091520] dark:text-white">
      <SkyBackdrop />

      {/* Smooth Skeleton Transition Overlay when entering Workbench */}
      {navigatingToApp && (
        <div className="fixed inset-0 z-50 bg-white/85 dark:bg-[#0b1120]/90 backdrop-blur-xl flex flex-col p-6 transition-opacity duration-300">
          <div className="h-12 w-full max-w-6xl mx-auto rounded-xl bg-black/5 dark:bg-white/10 animate-pulse mb-6" />
          <div className="flex-1 max-w-6xl w-full mx-auto grid grid-cols-12 gap-6">
            <div className="hidden md:block col-span-3 rounded-2xl bg-black/5 dark:bg-white/10 animate-pulse" />
            <div className="col-span-12 md:col-span-9 flex flex-col items-center justify-center gap-4">
              <div className="h-8 w-64 rounded-lg bg-black/5 dark:bg-white/10 animate-pulse" />
              <div className="h-32 w-full max-w-xl rounded-2xl bg-black/5 dark:bg-white/10 animate-pulse" />
            </div>
          </div>
        </div>
      )}

      {/* Centered Floating Pill Navigation (No duplicate Workbench, no Lockin title above) */}
      <header className="relative z-20 shrink-0 pt-4">
        <div className="mx-auto max-w-[1400px] px-6 flex items-center justify-center">
          <nav className="flex items-center gap-1 p-1.5 rounded-full bg-white/80 dark:bg-[#0f172a]/80 backdrop-blur-xl border border-black/10 dark:border-white/15 shadow-sm text-[13px] font-medium">
            <button
              type="button"
              onClick={goToApp}
              className="px-4 py-1.5 rounded-full text-[#091520]/80 dark:text-white/80 hover:text-[#091520] dark:hover:text-white transition-colors cursor-pointer"
            >
              Workbench
            </button>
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
        </div>
      </header>

      {/* Centered Hero with Creatie-inspired Decorative Doodles & Sticker Tags */}
      <main className="relative z-20 flex-1 flex flex-col items-center justify-center text-center px-6 -mt-6">
        <div className="relative max-w-4xl">
          {/* Decorative Hand-Drawn Squiggles & Geometric Accents */}
          <svg
            aria-hidden="true"
            className="hidden md:block absolute -top-14 -right-24 w-16 h-16 text-amber-400/90 pointer-events-none"
            viewBox="0 0 64 64"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          >
            <path d="M12 42 C18 22, 30 22, 26 36 C22 48, 36 46, 40 28 C44 14, 54 18, 52 34" />
          </svg>

          <svg
            aria-hidden="true"
            className="hidden md:block absolute -bottom-10 -left-24 w-16 h-12 text-lime-400/90 pointer-events-none"
            viewBox="0 0 64 48"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          >
            <path d="M8 24 C16 8, 48 8, 56 24 C48 40, 16 40, 8 24 Z" />
          </svg>

          <svg
            aria-hidden="true"
            className="hidden md:block absolute top-1/2 -right-28 w-14 h-8 text-pink-400/80 pointer-events-none"
            viewBox="0 0 56 32"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          >
            <path d="M4 20 L16 8 L28 24 L40 10 L52 20" />
          </svg>

          {/* Tilted Sticker Tags overlapping headline */}
          <span className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-sky-100/95 dark:bg-sky-950/90 text-[#091520] dark:text-sky-100 text-[12px] font-semibold shadow-md border border-sky-200 dark:border-sky-800 -rotate-6 absolute -top-6 -left-8">
            <span className="h-2 w-2 rounded-full bg-sky-500" />
            WhatsApp &amp; Emails
          </span>
          <span className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-pink-100/95 dark:bg-pink-950/90 text-[#091520] dark:text-pink-100 text-[12px] font-semibold shadow-md border border-pink-200 dark:border-pink-800 rotate-6 absolute -top-4 -right-10">
            <span className="h-2 w-2 rounded-full bg-pink-500" />
            Missing Details
          </span>
          <span className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-violet-100/95 dark:bg-violet-950/90 text-[#091520] dark:text-violet-100 text-[12px] font-semibold shadow-md border border-violet-200 dark:border-violet-800 rotate-3 absolute -bottom-4 -right-4">
            <span className="h-2 w-2 rounded-full bg-violet-500" />
            Locked SOW PDF
          </span>

          <h1 className="text-5xl sm:text-6xl lg:text-[4.8rem] font-bold tracking-tight leading-[1.03] text-[#091520] dark:text-white">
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
