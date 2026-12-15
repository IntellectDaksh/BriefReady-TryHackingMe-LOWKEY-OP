'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { SkyBackdrop } from '@/components/SkyBackdrop';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';

export default function HomePage() {
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);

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

  return (
    <div className="relative min-h-screen h-screen overflow-hidden flex flex-col text-[var(--text-primary)]">
      <SkyBackdrop />

      {/* Minimal Top Bar */}
      <header className="relative z-20 shrink-0">
        <div className="mx-auto max-w-6xl px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="h-7 w-7 rounded-lg bg-[#091520] dark:bg-white text-white dark:text-[#091520] flex items-center justify-center text-xs font-bold tracking-tight">
              L
            </span>
            <span className="text-[16px] font-semibold tracking-tight text-[var(--text-primary)]">
              Lockin
            </span>
          </Link>

          <div className="flex items-center gap-5 text-[13px] font-medium">
            <Link
              href="/app"
              className="hidden sm:inline-block text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            >
              Workbench
            </Link>
            <Link
              href="/login"
              className="hidden sm:inline-block text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            >
              Demo Account
            </Link>
            <button
              type="button"
              aria-label="Toggle theme"
              onClick={() => {
                const isDark = document.documentElement.classList.toggle('dark');
                localStorage.setItem('theme', isDark ? 'dark' : 'light');
              }}
              className="px-2.5 py-1 rounded-lg border border-black/15 dark:border-white/20 bg-white/70 dark:bg-black/40 text-[12px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            >
              Theme
            </button>
            <button
              type="button"
              onClick={handleGetStarted}
              className="px-4 py-1.5 rounded-lg bg-[#091520] dark:bg-white text-white dark:text-[#091520] text-[13px] font-semibold hover:opacity-90 transition-opacity cursor-pointer"
            >
              {isLoggedIn ? 'Open Workbench' : 'Sign in'}
            </button>
          </div>
        </div>
      </header>

      {/* Centered Hero */}
      <main className="relative z-20 flex-1 flex flex-col items-center justify-center text-center px-6 -mt-16">
        <h1 className="text-5xl sm:text-6xl lg:text-[4.5rem] font-bold tracking-tight leading-[1.05] text-[#091520] dark:text-white max-w-4xl">
          Scope. Clarity. Locked.
        </h1>

        <p className="mt-4 text-[16px] sm:text-[18px] text-[#091520]/80 dark:text-white/80 max-w-xl leading-relaxed font-medium">
          Turn messy client messages into clear, locked agreements before work begins.
        </p>

        <div className="mt-7">
          <button
            type="button"
            onClick={handleGetStarted}
            className="px-7 py-3.5 rounded-xl bg-[#091520] dark:bg-white text-white dark:text-[#091520] text-[15px] font-semibold shadow-lg hover:opacity-90 transition-opacity cursor-pointer"
          >
            Let&apos;s get started
          </button>
        </div>
      </main>

      {/* Home-only People Sitting on Grass Horizon */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-[8] flex justify-center overflow-hidden"
      >
        <svg
          viewBox="0 0 1200 180"
          className="w-full max-w-6xl h-28 sm:h-36 text-[#182c1a]/85 dark:text-[#0a1324]/90"
          fill="currentColor"
          preserveAspectRatio="xMidYMax slice"
        >
          {/* Left group sitting on grass */}
          <ellipse cx="220" cy="166" rx="22" ry="7" opacity="0.25" />
          <circle cx="212" cy="118" r="9" />
          <path d="M198 156 C198 134, 206 128, 214 128 C222 128, 228 136, 234 152 L246 162 L202 162 Z" />

          <circle cx="256" cy="124" r="8.5" />
          <path d="M242 162 C244 140, 250 134, 258 134 C266 134, 272 142, 274 162 Z" />

          {/* Center-left pair in low chairs */}
          <rect x="432" y="136" width="34" height="24" rx="4" opacity="0.7" />
          <circle cx="449" cy="112" r="9.5" />
          <path d="M434 156 C436 132, 442 124, 450 124 C458 124, 464 134, 466 156 Z" />

          <rect x="498" y="138" width="34" height="22" rx="4" opacity="0.7" />
          <circle cx="515" cy="114" r="9.5" />
          <path d="M500 156 C502 134, 508 126, 516 126 C524 126, 530 136, 532 156 Z" />

          {/* Center-right relaxing */}
          <circle cx="672" cy="122" r="9" />
          <path d="M656 160 C658 138, 665 132, 673 132 C682 132, 688 140, 694 160 Z" />

          <circle cx="718" cy="116" r="9" />
          <path d="M704 158 C706 134, 712 127, 720 127 C728 127, 734 136, 736 158 Z" />

          {/* Right group sitting */}
          <circle cx="912" cy="124" r="8.5" />
          <path d="M898 162 C900 140, 906 134, 914 134 C922 134, 928 142, 932 162 Z" />

          <circle cx="954" cy="120" r="9" />
          <path d="M938 160 C940 138, 947 130, 955 130 C963 130, 969 139, 974 160 Z" />
        </svg>
      </div>
    </div>
  );
}
