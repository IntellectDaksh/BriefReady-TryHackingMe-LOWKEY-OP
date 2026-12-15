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
  const [enteringApp, setEnteringApp] = useState(false);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      setIsLoggedIn(Boolean(data.session));
    });
  }, []);

  const goToApp = () => {
    setEnteringApp(true);
    setTimeout(() => {
      window.location.href = '/app';
    }, 900);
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

      {enteringApp && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white/75 dark:bg-[#0b1120]/85 backdrop-blur-xl transition-opacity duration-300">
          <div className="flex items-center gap-3">
            <span className="h-9 w-9 rounded-xl bg-[#091520] dark:bg-white text-white dark:text-[#091520] flex items-center justify-center text-sm font-bold tracking-tight">
              L
            </span>
            <span className="text-lg font-semibold tracking-tight">Opening Workbench...</span>
          </div>
          <div className="mt-4 h-1 w-40 overflow-hidden rounded-full bg-black/10 dark:bg-white/15">
            <div className="h-full w-1/2 rounded-full bg-[#091520] dark:bg-white animate-[pulse_0.9s_ease-in-out_infinite]" />
          </div>
        </div>
      )}

      {/* Centered Floating Pill Navigation (div avoids globals.css html.dark header bar) */}
      <div className="fixed top-4 inset-x-0 z-40 pointer-events-none">
        <div className="mx-auto max-w-[1400px] px-6 flex items-center justify-center">
          <nav className="pointer-events-auto flex items-center gap-1 p-1.5 rounded-full bg-white/80 dark:bg-[#0f172a]/80 backdrop-blur-xl border border-black/10 dark:border-white/15 shadow-sm text-[13px] font-medium">
            <button
              type="button"
              onClick={() =>
                setHeroBrief(
                  'Hey! Looking for a bold minimalist logo and packaging design for our cold-brew coffee brand. Needs to pop on shelves, maybe a few social media templates too. Need it ASAP.'
                )
              }
              className="px-4 py-1.5 rounded-full text-[#091520]/80 dark:text-white/80 hover:text-[#091520] dark:hover:text-white transition-colors cursor-pointer"
            >
              Try Sample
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
      </div>

      {/* Centered Hero with Creatie-inspired Decorative Doodles & Sticker Tags */}
      <main className="relative z-20 flex-1 flex flex-col items-center justify-center text-center px-6 -mt-32 lg:-mt-36">
        <div className="relative max-w-4xl">
          {/* Larger, Irregular Decorative Hand-Drawn Doodles */}
          <svg
            aria-hidden="true"
            className="hidden md:block absolute -top-20 -right-28 w-24 h-24 text-amber-400/90 rotate-12 pointer-events-none"
            viewBox="0 0 64 64"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.2"
            strokeLinecap="round"
          >
            <path d="M10 46 C18 20, 32 20, 26 38 C20 52, 38 48, 44 26 C48 10, 58 16, 54 36" />
          </svg>

          <svg
            aria-hidden="true"
            className="hidden md:block absolute -bottom-14 -left-28 w-24 h-16 text-lime-400/90 -rotate-12 pointer-events-none"
            viewBox="0 0 64 48"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.2"
            strokeLinecap="round"
          >
            <path d="M6 24 C16 6, 48 6, 58 24 C48 42, 16 42, 6 24 Z" />
          </svg>

          <svg
            aria-hidden="true"
            className="hidden md:block absolute top-1/2 -right-32 w-20 h-12 text-pink-400/85 rotate-6 pointer-events-none"
            viewBox="0 0 56 32"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.2"
            strokeLinecap="round"
          >
            <path d="M4 22 L16 6 L28 26 L40 8 L52 22" />
          </svg>

          <svg
            aria-hidden="true"
            className="hidden md:block absolute -top-12 -left-24 w-16 h-16 text-sky-400/85 -rotate-12 pointer-events-none"
            viewBox="0 0 48 48"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          >
            <path d="M24 4 L28 18 L42 20 L30 28 L34 42 L24 33 L14 42 L18 28 L6 20 L20 18 Z" />
          </svg>

          <svg
            aria-hidden="true"
            className="hidden md:block absolute -bottom-12 right-16 w-20 h-10 text-violet-400/85 rotate-3 pointer-events-none"
            viewBox="0 0 80 32"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          >
            <path d="M4 18 Q16 4 28 18 T52 18 T76 18" />
          </svg>

          {/* Larger, Irregular Tilted Sticker Tags overlapping headline corners */}
          <span className="hidden md:inline-flex items-center gap-2 px-4 py-2 rounded-2xl rounded-tl-sm bg-sky-100/95 dark:bg-sky-950/90 text-[#091520] dark:text-sky-100 text-[13px] font-semibold shadow-lg border border-sky-200 dark:border-sky-800 -rotate-6 absolute -top-9 -left-8 z-10">
            <span className="h-2.5 w-2.5 rounded-full bg-sky-500" />
            WhatsApp &amp; Emails
          </span>
          <span className="hidden md:inline-flex items-center gap-2 px-4 py-2 rounded-full bg-pink-100/95 dark:bg-pink-950/90 text-[#091520] dark:text-pink-100 text-[13px] font-semibold shadow-lg border border-pink-200 dark:border-pink-800 rotate-6 absolute -top-2 -right-4 z-10">
            <span className="h-2.5 w-2.5 rounded-full bg-pink-500" />
            Missing Details
          </span>
          <span className="hidden md:inline-flex items-center gap-2 px-4 py-2 rounded-xl rounded-br-sm bg-violet-100/95 dark:bg-violet-950/90 text-[#091520] dark:text-violet-100 text-[13px] font-semibold shadow-lg border border-violet-200 dark:border-violet-800 rotate-3 absolute -bottom-2 -right-2 z-10">
            <span className="h-2.5 w-2.5 rounded-full bg-violet-500" />
            Locked SOW PDF
          </span>
          <span className="hidden md:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl rounded-bl-sm bg-amber-100/95 dark:bg-amber-950/90 text-[#091520] dark:text-amber-100 text-[12px] font-semibold shadow-md border border-amber-200 dark:border-amber-800 -rotate-3 absolute top-11 -left-7 z-10">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            Voice Notes
          </span>
          <span className="hidden md:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100/95 dark:bg-emerald-950/90 text-[#091520] dark:text-emerald-100 text-[12px] font-semibold shadow-md border border-emerald-200 dark:border-emerald-800 rotate-2 absolute -bottom-2 left-16 z-10">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Quote Builder
          </span>

          <h1 className="text-5xl sm:text-6xl lg:text-[4.8rem] font-bold tracking-tight leading-[1.03] text-[#091520] dark:text-white">
            Turn vague briefs{' '}
            <span className="text-[#091520]/55 dark:text-white/60 block sm:inline">
              into locked scope.
            </span>
          </h1>
        </div>

        <p className="mt-2.5 text-[16px] sm:text-[17px] text-[#091520]/80 dark:text-white/80 max-w-xl leading-relaxed font-medium">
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
      {/* Dark-mode only Lighthouse on Home page */}
      <div
        aria-hidden="true"
        className="hidden dark:block pointer-events-none fixed bottom-0 right-[6%] sm:right-[14%] z-[6]"
      >
        <svg
          width="110"
          height="210"
          viewBox="0 0 110 210"
          fill="none"
          className="w-20 sm:w-28 h-auto drop-shadow-[0_0_24px_rgba(253,230,138,0.25)]"
        >
          {/* Soft rotating/angled light beam from lantern */}
          <polygon
            points="55,34 -120,0 -120,95"
            fill="url(#lighthouseBeam)"
            opacity="0.45"
          />
          <defs>
            <linearGradient id="lighthouseBeam" x1="100%" y1="50%" x2="0%" y2="50%">
              <stop offset="0%" stopColor="#fde68a" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#fde68a" stopOpacity="0" />
            </linearGradient>
          </defs>
          {/* Cliff / base */}
          <path d="M12 210 L26 178 L84 178 L98 210 Z" fill="#0f172a" />
          {/* Tower body */}
          <path d="M40 178 L46 52 L64 52 L70 178 Z" fill="#1e293b" />
          {/* Subtle stripe */}
          <path d="M43 122 L67 122 L68 140 L42 140 Z" fill="#334155" />
          {/* Gallery deck */}
          <rect x="41" y="47" width="28" height="5" rx="2" fill="#0f172a" />
          {/* Lantern room glow */}
          <rect x="46" y="28" width="18" height="19" rx="2" fill="#fde68a" />
          {/* Roof cap */}
          <path d="M44 28 L55 15 L66 28 Z" fill="#0f172a" />
          <circle cx="55" cy="14" r="2.5" fill="#fde68a" />
        </svg>
      </div>
    </div>
  );
}
