'use client';

import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mic, Moon, Sun, X } from 'lucide-react';
import { SkyBackdrop } from '@/components/SkyBackdrop';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';

const ROTATING_PLACEHOLDERS = [
  'Paste a brief: "Make a modern site fast with a contact form"',
  'Paste a brief: "Need a bold minimalist logo + packaging ASAP"',
  'Paste a brief: "Edit a 60s viral launch reel in 9:16"',
  'Paste a brief: "Bro ek clean landing page chahiye jaldi"',
];

const DISCIPLINE_SAMPLES: { label: string; text: string }[] = [
  {
    label: 'Web',
    text: 'Need a modern website quickly for our cafe with a menu page and contact form. Should look clean on mobile.',
  },
  {
    label: 'Branding',
    text: 'Hey! Looking for a bold minimalist logo and packaging design for our cold-brew coffee brand. Need it ASAP.',
  },
  {
    label: 'Video',
    text: 'Edit a 60s viral launch reel for Instagram and YouTube Shorts with captions and upbeat music.',
  },
  {
    label: 'Copy',
    text: 'Write punchy landing page copy and 3 launch emails for our new productivity app before next week.',
  },
];

const VAGUE_TERMS = /\b(asap|quickly|fast|modern|clean|bold|minimalist|pop|viral|nice|good|soon|maybe|etc|stuff|things|jaldi)\b/gi;

function syncFavicon(dark: boolean) {
  try {
    let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    const bg = dark ? '%23ffffff' : '%23091520';
    const fg = dark ? '%23091520' : '%23ffffff';
    link.href = `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' rx='8' fill='${bg}'/><text x='50%' y='54%' dominant-baseline='middle' text-anchor='middle' fill='${fg}' font-family='sans-serif' font-weight='bold' font-size='18'>L</text></svg>`;
  } catch {
    // ignore favicon errors
  }
}

const HeroBriefInput = memo(function HeroBriefInput({
  brief,
  onChangeBrief,
  onSubmitBrief,
  onOpenMic,
  onResume,
  sampleHint,
  hasResumeSession,
  inputRef,
}: {
  brief: string;
  onChangeBrief: (val: string) => void;
  onSubmitBrief: (e: React.FormEvent) => void;
  onOpenMic: () => void;
  onResume: () => void;
  sampleHint: boolean;
  hasResumeSession: boolean;
  inputRef: React.RefObject<HTMLInputElement | null>;
}) {
  const [placeholderIdx, setPlaceholderIdx] = useState(0);
  const [pasteFlash, setPasteFlash] = useState(false);
  const [inputFocused, setInputFocused] = useState(false);
  const [warmedApi, setWarmedApi] = useState(false);

  const vagueCount = useMemo(() => {
    if (!brief.trim()) return 0;
    const matches = brief.match(VAGUE_TERMS);
    return matches ? new Set(matches.map((m) => m.toLowerCase())).size : 0;
  }, [brief]);

  useEffect(() => {
    if (inputFocused || brief.length > 0) return;
    const timer = setInterval(() => {
      setPlaceholderIdx((i) => (i + 1) % ROTATING_PLACEHOLDERS.length);
    }, 3200);
    return () => clearInterval(timer);
  }, [inputFocused, brief.length]);

  const warmAuditEndpoint = () => {
    if (warmedApi) return;
    setWarmedApi(true);
    fetch('/api/audit', { method: 'OPTIONS' }).catch(() => undefined);
  };

  return (
    <>
      <form
        onSubmit={onSubmitBrief}
        style={{ animationDelay: '180ms' }}
        className={`animate-hero-up mt-7 w-full max-w-2xl flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-2 rounded-2xl sm:rounded-full bg-white/95 dark:bg-[#0f172a]/90 backdrop-blur-md border shadow-xl transition-all duration-200 ${
          pasteFlash
            ? 'border-emerald-500 ring-4 ring-emerald-500/25'
            : inputFocused
            ? 'border-black/30 dark:border-white/40 ring-2 ring-black/15 dark:ring-white/25'
            : 'border-black/15 dark:border-white/20'
        }`}
      >
        <div className="flex-1 flex items-center gap-1 min-w-0">
          <input
            ref={inputRef}
            type="text"
            value={brief}
            onChange={(e) => onChangeBrief(e.target.value)}
            onFocus={() => setInputFocused(true)}
            onBlur={() => setInputFocused(false)}
            onPaste={() => {
              setPasteFlash(true);
              setTimeout(() => setPasteFlash(false), 600);
            }}
            placeholder={ROTATING_PLACEHOLDERS[placeholderIdx]}
            className="flex-1 min-w-0 bg-transparent px-3 sm:px-4 py-2.5 sm:py-3 text-[14px] sm:text-[15px] text-[#091520] dark:text-white placeholder:text-[#091520]/45 dark:placeholder:text-white/45 focus:outline-none"
          />
          {brief.length > 0 && (
            <button
              type="button"
              aria-label="Clear brief"
              onClick={() => onChangeBrief('')}
              className="p-1.5 rounded-full text-[#091520]/45 dark:text-white/45 hover:text-[#091520] dark:hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            aria-label="Dictate brief with Voice Mic"
            onClick={onOpenMic}
            className="p-2 rounded-full text-[#091520]/60 dark:text-white/60 hover:text-[#091520] dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            title="Open Workbench with Voice Mic"
          >
            <Mic className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {vagueCount > 0 ? (
            <span className="px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-950/90 text-amber-800 dark:text-amber-200 text-[11px] font-semibold whitespace-nowrap">
              {vagueCount} vague {vagueCount === 1 ? 'word' : 'words'}
            </span>
          ) : (
            <span className="hidden md:inline-block px-2 py-1 rounded-md bg-black/5 dark:bg-white/10 text-[11px] font-mono text-[#091520]/55 dark:text-white/55">
              &#8984;K
            </span>
          )}
          <button
            type="submit"
            onMouseEnter={warmAuditEndpoint}
            className="w-full sm:w-auto px-6 py-2.5 sm:py-3 rounded-xl sm:rounded-full bg-[#091520] dark:bg-white text-white dark:text-[#091520] text-[14px] font-semibold hover:opacity-90 transition-opacity cursor-pointer"
          >
            Check Brief
          </button>
        </div>
      </form>

      {/* Discipline Chips + Micro-Feedback + Resume Link */}
      <div
        style={{ animationDelay: '250ms' }}
        className="animate-hero-up mt-3.5 flex flex-wrap items-center justify-center gap-2 text-[12px]"
      >
        {DISCIPLINE_SAMPLES.map((sample) => (
          <button
            key={sample.label}
            type="button"
            onClick={() => onChangeBrief(sample.text)}
            className="px-3 py-1 rounded-full bg-white/75 dark:bg-[#0f172a]/75 hover:bg-white dark:hover:bg-[#0f172a] border border-black/10 dark:border-white/15 font-medium text-[#091520]/80 dark:text-white/80 transition-colors cursor-pointer"
          >
            {sample.label}
          </button>
        ))}
        {sampleHint && (
          <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 font-medium">
            Sample loaded — hit Check Brief
          </span>
        )}
        {hasResumeSession && !sampleHint && (
          <button
            type="button"
            onClick={onResume}
            className="px-3 py-1 rounded-full underline underline-offset-2 text-[#091520]/70 dark:text-white/70 hover:text-[#091520] dark:hover:text-white font-medium cursor-pointer"
          >
            Resume last brief
          </button>
        )}
      </div>
    </>
  );
});

export default function HomePage() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const [userInitial, setUserInitial] = useState<string | null>(null);
  const [heroBrief, setHeroBrief] = useState('');
  const [enteringApp, setEnteringApp] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [sampleHint, setSampleHint] = useState(false);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [hasResumeSession, setHasResumeSession] = useState(false);

  useEffect(() => {
    try {
      const saved =
        localStorage.getItem('lockin_theme') ??
        localStorage.getItem('briefready_theme') ??
        localStorage.getItem('briefready_theme_v1') ??
        localStorage.getItem('theme');
      const dark =
        saved === 'dark' ||
        (!saved && document.documentElement.classList.contains('dark'));
      setIsDark(dark);
      document.documentElement.classList.toggle('dark', dark);
      syncFavicon(dark);

      if (
        localStorage.getItem('lockin_prefill_brief') ||
        localStorage.getItem('briefready_sessions_v1')
      ) {
        setHasResumeSession(true);
      }
    } catch {
      // ignore storage errors
    }

    router.prefetch('/app');
    router.prefetch('/login');

    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      supabase.auth.getSession().then(({ data }) => {
        const email = data.session?.user?.email;
        if (email) setUserInitial(email.charAt(0).toUpperCase());
      });
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [router]);

  const goToApp = useCallback(
    (query = '') => {
      if (!userInitial) {
        router.push('/login');
        return;
      }
      setEnteringApp(true);
      setTimeout(() => {
        router.push(`/app${query}`);
      }, 220);
    },
    [router, userInitial]
  );

  const handleGetStarted = () => {
    if (userInitial) {
      goToApp();
    } else {
      router.push('/login');
    }
  };

  const prefillAndFlash = useCallback((text: string) => {
    setHeroBrief(text);
    setSampleHint(true);
    setTimeout(() => setSampleHint(false), 2200);
    inputRef.current?.focus();
  }, []);

  const handleTryBrief = useCallback(
    (e: React.FormEvent) => {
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
    },
    [heroBrief, goToApp]
  );

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingFile(false);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    if (file.type.startsWith('text/') || /\.(txt|md)$/i.test(file.name)) {
      const content = await file.text();
      try {
        localStorage.setItem('lockin_prefill_brief', content.slice(0, 8000));
      } catch {
        // ignore
      }
      goToApp();
    } else {
      try {
        localStorage.setItem('lockin_prefill_brief', `[Uploaded file: ${file.name}]`);
      } catch {
        // ignore
      }
      goToApp();
    }
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsDraggingFile(true);
      }}
      onDragLeave={() => setIsDraggingFile(false)}
      onDrop={handleDrop}
      className="relative min-h-[100dvh] lg:h-[100dvh] overflow-x-hidden lg:overflow-hidden flex flex-col text-[#091520] dark:text-white"
    >
      <SkyBackdrop isDark={isDark} />

      {/* Drag-and-drop overlay */}
      {isDraggingFile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/75 dark:bg-[#0b1120]/85 backdrop-blur-md border-4 border-dashed border-[#091520]/40 dark:border-white/40 m-4 rounded-3xl pointer-events-none">
          <div className="text-lg font-semibold">Drop client brief or screenshot to audit</div>
        </div>
      )}

      {/* Fast Client-Side Transition Overlay */}
      {enteringApp && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white/80 dark:bg-[#0b1120]/88 backdrop-blur-md transition-opacity duration-150">
          <div className="flex items-center gap-3">
            <span className="h-9 w-9 rounded-xl bg-[#091520] dark:bg-white text-white dark:text-[#091520] flex items-center justify-center text-sm font-bold tracking-tight">
              L
            </span>
            <span className="text-lg font-semibold tracking-tight">Opening Workbench...</span>
          </div>
        </div>
      )}

      {/* Centered Floating Pill Navigation */}
      <div className="fixed top-3 sm:top-4 inset-x-0 z-40 pointer-events-none">
        <div className="mx-auto max-w-[1400px] px-3 sm:px-6 flex items-center justify-center">
          <nav className="pointer-events-auto flex flex-wrap items-center justify-center gap-0.5 sm:gap-1 p-1 sm:p-1.5 rounded-full bg-white/85 dark:bg-[#0f172a]/85 backdrop-blur-md border border-black/10 dark:border-white/15 shadow-sm text-[12px] sm:text-[13px] font-medium">
            <button
              type="button"
              onClick={() => {
                try {
                  localStorage.setItem('lockin_prefill_brief', DISCIPLINE_SAMPLES[1].text);
                } catch {}
                if (!userInitial) {
                  router.push('/login');
                } else {
                  goToApp();
                }
              }}
              className="px-3.5 sm:px-4 py-1.5 rounded-full text-[#091520]/80 dark:text-white/80 hover:text-[#091520] dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-all cursor-pointer"
            >
              Try Sample
            </button>
            <Link
              href="/about"
              className="px-3.5 sm:px-4 py-1.5 rounded-full text-[#091520]/80 dark:text-white/80 hover:text-[#091520] dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-all"
            >
              About
            </Link>
            <Link
              href="/login"
              className="px-3.5 sm:px-4 py-1.5 rounded-full text-[#091520]/80 dark:text-white/80 hover:text-[#091520] dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-all"
            >
              Sign in
            </Link>
            <button
              type="button"
              onClick={(e) => {
                const applyTheme = () => {
                  const next = !isDark;
                  setIsDark(next);
                  document.documentElement.classList.toggle('dark', next);
                  localStorage.setItem('lockin_theme', next ? 'dark' : 'light');
                  syncFavicon(next);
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
              className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-1.5 rounded-full text-[#091520]/80 dark:text-white/80 hover:text-[#091520] dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-all cursor-pointer"
            >
              {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span>Theme</span>
            </button>
            <button
              type="button"
              onClick={handleGetStarted}
              className="ml-0.5 sm:ml-1 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#091520] dark:bg-white text-white dark:text-[#091520] font-semibold hover:scale-[1.03] active:scale-[0.98] transition-transform cursor-pointer"
            >
              {userInitial && (
                <span className="h-4 w-4 rounded-full bg-white/20 dark:bg-black/15 text-[10px] font-bold flex items-center justify-center">
                  {userInitial}
                </span>
              )}
              <span>{userInitial ? 'Open App' : 'Let’s get started'}</span>
            </button>
          </nav>
        </div>
      </div>

      {/* Centered Hero */}
      <main className="relative z-20 flex-1 flex flex-col items-center justify-center text-center px-4 sm:px-6 pt-20 pb-10 sm:pt-8 sm:pb-8">
        <div className="relative max-w-4xl">
          {/* Decorative Hand-Drawn Doodles + Interactive Sticker Tags */}
          <div className="pointer-events-none absolute inset-0">
            <svg
              aria-hidden="true"
              className="hidden md:block animate-stroke-draw absolute -top-20 -right-28 w-24 h-24 text-amber-400/90 rotate-12 pointer-events-none"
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
              className="hidden md:block animate-stroke-draw absolute -bottom-14 -left-28 w-24 h-16 text-lime-400/90 -rotate-12 pointer-events-none"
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
              className="hidden md:block animate-stroke-draw absolute top-1/2 -right-32 w-20 h-12 text-pink-400/85 rotate-6 pointer-events-none"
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
              className="hidden md:block animate-stroke-draw absolute -top-12 -left-24 w-16 h-16 text-sky-400/85 -rotate-12 pointer-events-none"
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
              className="hidden md:block animate-stroke-draw absolute -bottom-12 right-16 w-20 h-10 text-violet-400/85 rotate-3 pointer-events-none"
              viewBox="0 0 80 32"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
            >
              <path d="M4 18 Q16 4 28 18 T52 18 T76 18" />
            </svg>

            {/* Clickable Floating Sticker Tags */}
            <button
              type="button"
              onClick={() => prefillAndFlash(DISCIPLINE_SAMPLES[0].text)}
              className="pointer-events-auto hidden sm:inline-flex transform-gpu animate-sticker-float animate-sticker-orbit items-center gap-2 px-3.5 py-1.5 lg:px-4 lg:py-2 rounded-2xl rounded-tl-sm bg-sky-100/95 dark:bg-sky-950/90 text-[#091520] dark:text-sky-100 text-[12px] lg:text-[13px] font-semibold shadow-lg border border-sky-200 dark:border-sky-800 -rotate-6 hover:rotate-0 hover:scale-105 transition-transform absolute -top-9 -left-4 lg:-left-8 z-10 cursor-pointer"
            >
              <span className="h-2.5 w-2.5 rounded-full bg-sky-500" />
              WhatsApp &amp; Emails
            </button>

            <div className="pointer-events-auto hidden sm:block group absolute -top-4 -right-2 lg:-right-4 z-10">
              <button
                type="button"
                onClick={() => prefillAndFlash(DISCIPLINE_SAMPLES[1].text)}
                style={{ animationDelay: '0.9s' }}
                className="inline-flex transform-gpu animate-sticker-float animate-sticker-orbit items-center gap-2 px-3.5 py-1.5 lg:px-4 lg:py-2 rounded-full bg-pink-100/95 dark:bg-pink-950/90 text-[#091520] dark:text-pink-100 text-[12px] lg:text-[13px] font-semibold shadow-lg border border-pink-200 dark:border-pink-800 rotate-6 hover:rotate-0 hover:scale-105 transition-transform cursor-pointer"
              >
                <span className="h-2.5 w-2.5 rounded-full bg-pink-500" />
                Missing Details
              </button>
              <div className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-1 rounded-lg bg-[#091520] dark:bg-white text-white dark:text-[#091520] text-[11px] font-medium shadow-md">
                &ldquo;ASAP&rdquo; &rarr; No deadline set
              </div>
            </div>

            <button
              type="button"
              onClick={() => prefillAndFlash(DISCIPLINE_SAMPLES[3].text)}
              style={{ animationDelay: '1.6s' }}
              className="pointer-events-auto hidden sm:inline-flex transform-gpu animate-sticker-float animate-sticker-orbit items-center gap-2 px-3.5 py-1.5 lg:px-4 lg:py-2 rounded-xl rounded-br-sm bg-violet-100/95 dark:bg-violet-950/90 text-[#091520] dark:text-violet-100 text-[12px] lg:text-[13px] font-semibold shadow-lg border border-violet-200 dark:border-violet-800 rotate-3 hover:rotate-0 hover:scale-105 transition-transform absolute -bottom-3 -right-2 z-10 cursor-pointer"
            >
              <span className="h-2.5 w-2.5 rounded-full bg-violet-500" />
              Locked SOW PDF
            </button>

            <button
              type="button"
              onClick={() => prefillAndFlash(DISCIPLINE_SAMPLES[2].text)}
              style={{ animationDelay: '2.2s' }}
              className="pointer-events-auto hidden md:inline-flex transform-gpu animate-sticker-float animate-sticker-orbit items-center gap-2 px-3.5 py-1.5 rounded-xl rounded-bl-sm bg-amber-100/95 dark:bg-amber-950/90 text-[#091520] dark:text-amber-100 text-[12px] font-semibold shadow-md border border-amber-200 dark:border-amber-800 -rotate-3 hover:rotate-0 hover:scale-105 transition-transform absolute top-11 -left-7 z-10 cursor-pointer"
            >
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              Voice Notes
            </button>

            <button
              type="button"
              onClick={() => prefillAndFlash(DISCIPLINE_SAMPLES[0].text)}
              style={{ animationDelay: '1.1s' }}
              className="pointer-events-auto hidden md:inline-flex transform-gpu animate-sticker-float animate-sticker-orbit items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100/95 dark:bg-emerald-950/90 text-[#091520] dark:text-emerald-100 text-[12px] font-semibold shadow-md border border-emerald-200 dark:border-emerald-800 rotate-2 hover:rotate-0 hover:scale-105 transition-transform absolute -bottom-2 left-16 z-10 cursor-pointer"
            >
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Quote Builder
            </button>
          </div>

          <h1 className="animate-hero-up text-4xl sm:text-6xl lg:text-[4.8rem] font-bold tracking-tight leading-[1.05] text-[#091520] dark:text-white">
            Turn{' '}
            <span className="relative inline-block">
              vague
              <svg
                aria-hidden="true"
                viewBox="0 0 120 12"
                className="absolute left-0 -bottom-1 w-full h-2.5 text-rose-500/80"
                fill="none"
              >
                <path
                  d="M2 7 Q12 2 22 7 T42 7 T62 7 T82 7 T102 7 T118 7"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
            </span>{' '}
            briefs{' '}
            <span className="text-[#091520]/55 hover:text-[#091520]/85 dark:text-white/60 dark:hover:text-white/90 transition-colors duration-300 block sm:inline">
              into locked scope.
            </span>
          </h1>
        </div>

        <p
          style={{ animationDelay: '90ms' }}
          className="animate-hero-up mt-3 text-[15px] sm:text-[17px] text-[#091520]/80 dark:text-white/80 max-w-xl leading-relaxed font-medium"
        >
          Paste any messy client message. See what they confirmed, spot what&apos;s missing, and send clear follow-up questions in seconds.
        </p>

        <HeroBriefInput
          brief={heroBrief}
          onChangeBrief={prefillAndFlash}
          onSubmitBrief={handleTryBrief}
          onOpenMic={() => goToApp('?mic=1')}
          onResume={() => goToApp()}
          sampleHint={sampleHint}
          hasResumeSession={hasResumeSession}
          inputRef={inputRef}
        />

        {/* Mobile-first compact sticker row (< sm) */}
        <div className="mt-4 flex sm:hidden flex-wrap items-center justify-center gap-2">
          <span className="px-3 py-1 rounded-full bg-sky-100/95 dark:bg-sky-950/90 text-[#091520] dark:text-sky-100 text-[11px] font-semibold">
            WhatsApp &amp; Emails
          </span>
          <span className="px-3 py-1 rounded-full bg-pink-100/95 dark:bg-pink-950/90 text-[#091520] dark:text-pink-100 text-[11px] font-semibold">
            Missing Details
          </span>
          <span className="px-3 py-1 rounded-full bg-violet-100/95 dark:bg-violet-950/90 text-[#091520] dark:text-violet-100 text-[11px] font-semibold">
            Locked SOW PDF
          </span>
        </div>
      </main>
    </div>
  );
}
