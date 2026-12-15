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
    try {
      if (localStorage.getItem('theme') === 'dark') {
        document.documentElement.classList.add('dark');
      }
    } catch {
      // ignore storage errors
    }
    router.prefetch('/app');
    router.prefetch('/login');
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      setIsLoggedIn(Boolean(data.session));
    });
  }, [router]);

  const goToApp = () => {
    setEnteringApp(true);
    setTimeout(() => {
      window.location.href = '/app';
    }, 500);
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
    <div className="relative min-h-screen lg:h-screen overflow-x-hidden lg:overflow-hidden flex flex-col text-[#091520] dark:text-white">
      <SkyBackdrop />

      {enteringApp && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white/80 dark:bg-[#0b1120]/88 backdrop-blur-md transition-opacity duration-200">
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
      <div className="fixed top-3 sm:top-4 inset-x-0 z-40 pointer-events-none">
        <div className="mx-auto max-w-[1400px] px-3 sm:px-6 flex items-center justify-center">
          <nav className="pointer-events-auto flex flex-wrap items-center justify-center gap-0.5 sm:gap-1 p-1 sm:p-1.5 rounded-full bg-white/85 dark:bg-[#0f172a]/85 backdrop-blur-md border border-black/10 dark:border-white/15 shadow-sm text-[12px] sm:text-[13px] font-medium">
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
              Sign in
            </Link>
            <button
              type="button"
              onClick={(e) => {
                const applyTheme = () => {
                  const isDark = document.documentElement.classList.toggle('dark');
                  localStorage.setItem('theme', isDark ? 'dark' : 'light');
                };
                const doc = document as Document & {
                  startViewTransition?: (cb: () => void) => { ready: Promise<void> };
                };
                if (!doc.startViewTransition) {
                  applyTheme();
                  return;
                }
                const rect = e.currentTarget.getBoundingClientRect();
                const x = rect.left + rect.width / 2;
                const y = rect.top + rect.height / 2;
                const endRadius = Math.hypot(
                  Math.max(x, window.innerWidth - x),
                  Math.max(y, window.innerHeight - y)
                );
                const transition = doc.startViewTransition(applyTheme);
                transition.ready.then(() => {
                  document.documentElement.animate(
                    {
                      clipPath: [
                        `circle(0px at ${x}px ${y}px)`,
                        `circle(${endRadius}px at ${x}px ${y}px)`,
                      ],
                    },
                    { duration: 650, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' }
                  );
                });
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
      <main className="relative z-20 flex-1 flex flex-col items-center justify-center text-center px-4 sm:px-6 pt-20 pb-10 sm:pt-0 sm:pb-0 sm:-mt-20 lg:-mt-32">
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
          <span className="hidden sm:inline-flex transform-gpu items-center gap-2 px-3.5 py-1.5 lg:px-4 lg:py-2 rounded-2xl rounded-tl-sm bg-sky-100/95 dark:bg-sky-950/90 text-[#091520] dark:text-sky-100 text-[12px] lg:text-[13px] font-semibold shadow-lg border border-sky-200 dark:border-sky-800 -rotate-6 absolute -top-9 -left-4 lg:-left-8 z-10">
            <span className="h-2.5 w-2.5 rounded-full bg-sky-500" />
            WhatsApp &amp; Emails
          </span>
          <span className="hidden sm:inline-flex transform-gpu items-center gap-2 px-3.5 py-1.5 lg:px-4 lg:py-2 rounded-full bg-pink-100/95 dark:bg-pink-950/90 text-[#091520] dark:text-pink-100 text-[12px] lg:text-[13px] font-semibold shadow-lg border border-pink-200 dark:border-pink-800 rotate-6 absolute -top-4 -right-2 lg:-right-4 z-10">
            <span className="h-2.5 w-2.5 rounded-full bg-pink-500" />
            Missing Details
          </span>
          <span className="hidden sm:inline-flex transform-gpu items-center gap-2 px-3.5 py-1.5 lg:px-4 lg:py-2 rounded-xl rounded-br-sm bg-violet-100/95 dark:bg-violet-950/90 text-[#091520] dark:text-violet-100 text-[12px] lg:text-[13px] font-semibold shadow-lg border border-violet-200 dark:border-violet-800 rotate-3 absolute -bottom-3 -right-2 z-10">
            <span className="h-2.5 w-2.5 rounded-full bg-violet-500" />
            Locked SOW PDF
          </span>
          <span className="hidden md:inline-flex transform-gpu items-center gap-2 px-3.5 py-1.5 rounded-xl rounded-bl-sm bg-amber-100/95 dark:bg-amber-950/90 text-[#091520] dark:text-amber-100 text-[12px] font-semibold shadow-md border border-amber-200 dark:border-amber-800 -rotate-3 absolute top-11 -left-7 z-10">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            Voice Notes
          </span>
          <span className="hidden md:inline-flex transform-gpu items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100/95 dark:bg-emerald-950/90 text-[#091520] dark:text-emerald-100 text-[12px] font-semibold shadow-md border border-emerald-200 dark:border-emerald-800 rotate-2 absolute -bottom-2 left-16 z-10">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Quote Builder
          </span>

          <h1 className="text-4xl sm:text-6xl lg:text-[4.8rem] font-bold tracking-tight leading-[1.05] text-[#091520] dark:text-white">
            Turn vague briefs{' '}
            <span className="text-[#091520]/55 dark:text-white/60 block sm:inline">
              into locked scope.
            </span>
          </h1>
        </div>

        <p className="mt-3 text-[15px] sm:text-[17px] text-[#091520]/80 dark:text-white/80 max-w-xl leading-relaxed font-medium">
          Paste any messy client message. See what they confirmed, spot what&apos;s missing, and send clear follow-up questions in seconds.
        </p>

        {/* Interactive Try-Now Pill (responsive: stacks cleanly on tiny phones, pill on sm+) */}
        <form
          onSubmit={handleTryBrief}
          className="mt-7 w-full max-w-2xl flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-2 rounded-2xl sm:rounded-full bg-white/95 dark:bg-[#0f172a]/90 backdrop-blur-md border border-black/15 dark:border-white/20 shadow-xl"
        >
          <input
            type="text"
            value={heroBrief}
            onChange={(e) => setHeroBrief(e.target.value)}
            placeholder='Paste a brief: e.g. "Need a modern website ASAP with a form"'
            className="flex-1 bg-transparent px-4 sm:px-5 py-2.5 sm:py-3 text-[14px] sm:text-[15px] text-[#091520] dark:text-white placeholder:text-[#091520]/45 dark:placeholder:text-white/45 focus:outline-none"
          />
          <button
            type="submit"
            className="shrink-0 px-6 py-2.5 sm:py-3 rounded-xl sm:rounded-full bg-[#091520] dark:bg-white text-white dark:text-[#091520] text-[14px] font-semibold hover:opacity-90 transition-opacity cursor-pointer"
          >
            Check Brief
          </button>
        </form>
      </main>
      {/* Dark-mode only Lighthouse on Home page (larger, tucked behind clouds, main beam across night sky) */}
      <div
        aria-hidden="true"
        className="hidden dark:block pointer-events-none fixed bottom-0 right-[4%] sm:right-[10%] z-[1]"
      >
        <svg
          width="240"
          height="460"
          viewBox="0 0 240 460"
          fill="none"
          className="w-40 sm:w-56 h-auto opacity-85 drop-shadow-[0_0_40px_rgba(253,230,138,0.3)]"
        >
          {/* Main sweeping light beam from lighthouse lantern */}
          <polygon
            points="120,76 -520,-180 -520,160"
            fill="url(#lighthouseBeam)"
            opacity="0.55"
          />
          <defs>
            <linearGradient id="lighthouseBeam" x1="100%" y1="50%" x2="0%" y2="50%">
              <stop offset="0%" stopColor="#fde68a" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#fde68a" stopOpacity="0" />
            </linearGradient>
          </defs>
          {/* Cliff / base */}
          <path d="M26 460 L58 390 L182 390 L214 460 Z" fill="#0f172a" />
          {/* Tower body */}
          <path d="M88 390 L102 114 L138 114 L152 390 Z" fill="#1e293b" />
          {/* Subtle stripe */}
          <path d="M94 268 L146 268 L148 308 L92 308 Z" fill="#334155" />
          {/* Gallery deck */}
          <rect x="90" y="104" width="60" height="10" rx="4" fill="#0f172a" />
          {/* Lantern room glow */}
          <rect x="100" y="64" width="40" height="40" rx="4" fill="#fde68a" />
          {/* Roof cap */}
          <path d="M96 64 L120 34 L144 64 Z" fill="#0f172a" />
          <circle cx="120" cy="32" r="5" fill="#fde68a" />
        </svg>
      </div>
    </div>
  );
}
