'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import {
  Activity,
  AudioLines,
  BarChart3,
  CheckCircle2,
  ChevronRight,
  Cpu,
  FileDown,
  FileText,
  GitBranch,
  Layers,
  Link2,
  Lock,
  MessageSquareWarning,
  Mic,
  Moon,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Sun,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { SkyBackdrop } from '@/components/SkyBackdrop';
import { SystemArchitectureMesh } from '@/components/SystemArchitectureMesh';

const GLASS = 'workbench-surface';

const GLASS_STRONG = 'workbench-surface';

function Reveal({
  children,
  className = '',
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.08 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`motion-safe:transition-all motion-safe:duration-700 motion-safe:ease-out will-change-transform ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
      } ${className}`}
    >
      {children}
    </div>
  );
}

const METRICS = [
  { value: '146', label: 'Scope Triggers', icon: ShieldAlert },
  { value: '221', label: 'Benchmark Briefs', icon: TrendingUp },
  { value: '22', label: 'Engine Modules', icon: Cpu },
  { value: '8', label: 'API Routes', icon: GitBranch },
  { value: '544', label: 'Test Assertions', icon: BarChart3 },
];

const PROBLEMS = [
  {
    code: '01',
    title: 'Slang & Ambiguity',
    desc: 'Unverified client phrasing like "ASAP", "modern", "pookified", "brainrot", or "pocket-friendly".',
    icon: MessageSquareWarning,
  },
  {
    code: '02',
    title: 'Fragmented Channels',
    desc: 'Decisions split across WhatsApp threads, Slack replies, emails, PDFs, and screenshots.',
    icon: Link2,
  },
  {
    code: '03',
    title: 'Budget Conflicts',
    desc: 'Hidden contradictions such as $500 in turn 1 versus $300 in turn 3 before quoting.',
    icon: Wallet,
  },
  {
    code: '04',
    title: 'Scope Creep',
    desc: 'Uncapped revisions, extra pages, and hidden KYC or payment compliance asks.',
    icon: Lock,
  },
  {
    code: '05',
    title: 'Voice & Audio',
    desc: 'Hindi and Hinglish voice notes and live calls with spoken promises never logged.',
    icon: AudioLines,
  },
  {
    code: '06',
    title: 'Unverifiable Sign-offs',
    desc: 'Buried chat approvals with zero tamper-evident proof of agreed deliverables.',
    icon: FileText,
  },
];

const ARCH_NODES = [
  { title: 'Client Input', sub: 'Chat, Voice, PDF, OCR', icon: Mic },
  { title: 'Next.js API Router', sub: '8 routes + JWT auth', icon: Layers },
  { title: 'Hybrid Engine', sub: 'Gemini 2.5 + 146 rules', icon: Cpu },
  { title: 'Span Verifier', sub: 'Exact quote + 3 agents', icon: ShieldCheck },
  { title: 'Conflict Hold', sub: 'Multi-turn safety gate', icon: ShieldAlert },
  { title: 'Supabase & SOW', sub: 'RLS, SHA-256, 7 exports', icon: CheckCircle2 },
];

const API_ROUTES = [
  {
    route: 'POST /api/audit',
    desc: 'Runs hybrid Gemini 2.5 Flash + 146-term deterministic audit, span verification, and council debate.',
  },
  {
    route: 'POST /api/improve',
    desc: 'Tightens grammar and structure of raw client briefs without inventing unstated requirements.',
  },
  {
    route: 'POST /api/transcribe',
    desc: 'Server-side Gemini audio transcription for recorded WebM call blobs from Discord, Meet, or Zoom.',
  },
  {
    route: 'GET/POST /api/studio',
    desc: 'Persists default hourly rate, effort accuracy, custom warning words, PDF exclusions, and logo.',
  },
  {
    route: 'GET/POST /api/rooms',
    desc: 'Creates and lists JWT-authenticated, RLS-isolated project rooms per user account.',
  },
  {
    route: 'GET/PATCH/DELETE /api/rooms/[id]',
    desc: 'Loads, updates, or deletes an owner-verified project room and revision history.',
  },
  {
    route: 'GET/POST /api/rooms/[id]/intake',
    desc: 'Serves PIN- and expiry-gated client intake links and merges submitted replies back safely.',
  },
  {
    route: 'POST /api/rooms/[id]/signoff',
    desc: 'Writes immutable SHA-256 SOW sign-off hash receipts for approved scope locks.',
  },
];

const VERIFICATION_ROWS = [
  { label: 'Exact-span quote match', badge: 'Confirmed only', tone: 'bg-emerald-500/18 text-emerald-800 dark:text-emerald-300 border-emerald-500/25' },
  { label: 'Row Level Security (RLS)', badge: 'Per-user isolated', tone: 'bg-sky-500/18 text-sky-800 dark:text-sky-300 border-sky-500/25' },
  { label: 'JWT Bearer authentication', badge: 'Server verified', tone: 'bg-indigo-500/18 text-indigo-800 dark:text-indigo-300 border-indigo-500/25' },
  { label: 'Multi-turn Conflict Hold', badge: 'Blocks bad links', tone: 'bg-amber-500/18 text-amber-800 dark:text-amber-300 border-amber-500/25' },
  { label: 'Tamper-proof sign-offs', badge: 'SHA-256 hash', tone: 'bg-rose-500/18 text-rose-800 dark:text-rose-300 border-rose-500/25' },
];

const DATASET_BARS = [
  { name: 'Benchmark briefs (tests/benchmark_library.ts)', count: '221', pct: 82 },
  { name: 'Vagueness & slang lexicon (lexicon.ts)', count: '146', pct: 64 },
  { name: 'Verified test assertions (round3 + briefready)', count: '544', pct: 96 },
];

const FEATURE_COLS = [
  {
    title: 'Capture & Audio',
    items: [
      'Emails, Slack, WhatsApp (50k chars)',
      'Timestamp speaker reply filter',
      'Live Voice Mic with waveform bars',
      'Record Call + Gemini transcription',
      'PDF, DOCX, TXT + Tesseract OCR',
      'English, Hinglish & Hindi input',
    ],
  },
  {
    title: 'Audit & Debate',
    items: [
      'Gemini 2.5 + 146-term lexicon',
      'Exact character-span verification',
      '3-Agent AI Council Debate',
      'Multi-Turn Conflict Hold',
      'Mid-thread edit detection',
      'Zero-invention AI Improve',
    ],
  },
  {
    title: 'Clarify & Pricing',
    items: [
      'P1 / P2 / P3 ranked questions',
      'Friendly / Formal / Firm tone',
      'WhatsApp, Slack, Gmail & mailto',
      'PIN + 7-day /intake/[id] links',
      'USD / INR / EUR / GBP / AUD',
      'Revision Cap + Creep Detector',
    ],
  },
  {
    title: 'Exports & Security',
    items: [
      'Branded SOW PDF + studio logo',
      'IP, late-fee & kill-fee clauses',
      'Word (.doc) & Brief JSON',
      'Linear JSON, Jira CSV, Notion MD',
      'SHA-256 sign-off hash receipt',
      'JWT + RLS + rate limiting',
    ],
  },
];

export default function AboutPage() {
  const [isDark, setIsDark] = useState(false);
  const [showAuditPreview, setShowAuditPreview] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);

  useEffect(() => {
    try {
      const saved =
        localStorage.getItem('lockin_theme') ??
        localStorage.getItem('briefready_theme') ??
        localStorage.getItem('theme');
      const dark = saved === 'dark';
      setIsDark(dark);
      document.documentElement.classList.toggle('dark', dark);
    } catch {}
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      setScrollPct(total > 0 ? Math.min(100, Math.round((window.scrollY / total) * 100)) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const toggleTheme = () => {
    const apply = () => {
      const next = !isDark;
      setIsDark(next);
      document.documentElement.classList.toggle('dark', next);
      try {
        localStorage.setItem('lockin_theme', next ? 'dark' : 'light');
      } catch {}
    };
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => { ready: Promise<void> };
    };
    if (!doc.startViewTransition) {
      apply();
      return;
    }
    doc.startViewTransition(apply);
  };

  return (
    <div className="relative min-h-screen w-full text-[#091520] dark:text-[#f8fafc] overflow-x-clip">
      <SkyBackdrop isDark={isDark} />

      {/* Top Scroll Progress Line */}
      <div className="fixed top-0 left-0 right-0 z-50 h-0.5 pointer-events-none">
        <div
          className="h-full bg-[#091520]/80 dark:bg-[#38bdf8] transition-all duration-150"
          style={{ width: `${scrollPct}%` }}
        />
      </div>

      {/* Centered Floating Pill Navigation (Matches Home exactly) */}
      <div className="fixed top-3 sm:top-4 inset-x-0 z-40 pointer-events-none">
        <div className="mx-auto max-w-[1400px] px-3 sm:px-6 flex items-center justify-center">
          <nav className="pointer-events-auto flex flex-wrap items-center justify-center gap-0.5 sm:gap-1 p-1 sm:p-1.5 rounded-full bg-white/85 dark:bg-[#0f172a]/85 backdrop-blur-md border border-black/10 dark:border-white/15 shadow-sm text-[12px] sm:text-[13px] font-medium">
            <Link
              href="/"
              className="px-3.5 sm:px-4 py-1.5 rounded-full text-[#091520]/80 dark:text-white/80 hover:text-[#091520] dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-all"
            >
              Home
            </Link>
            <span className="px-3.5 sm:px-4 py-1.5 rounded-full bg-black/8 dark:bg-white/15 text-[#091520] dark:text-white font-semibold">
              About
            </span>
            <Link
              href="/login"
              className="px-3.5 sm:px-4 py-1.5 rounded-full text-[#091520]/80 dark:text-white/80 hover:text-[#091520] dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-all"
            >
              Sign in
            </Link>
            <button
              type="button"
              onClick={(e) => {
                const apply = () => {
                  const next = !isDark;
                  setIsDark(next);
                  document.documentElement.classList.toggle('dark', next);
                  try {
                    localStorage.setItem('lockin_theme', next ? 'dark' : 'light');
                  } catch {}
                };
                const doc = document as Document & {
                  startViewTransition?: (cb: () => void) => { ready: Promise<void> };
                };
                if (!doc.startViewTransition) {
                  apply();
                  return;
                }
                const rect = e.currentTarget.getBoundingClientRect();
                const x = rect.left + rect.width / 2;
                const y = rect.top + rect.height / 2;
                const endRadius = Math.hypot(
                  Math.max(x, window.innerWidth - x),
                  Math.max(y, window.innerHeight - y)
                );
                const transition = doc.startViewTransition(apply);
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
            <Link
              href="/login"
              className="ml-0.5 sm:ml-1 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#091520] dark:bg-white text-white dark:text-[#091520] font-semibold hover:scale-[1.03] active:scale-[0.98] transition-transform"
            >
              <span>Let’s get started</span>
            </Link>
          </nav>
        </div>
      </div>

      {/* Main Content Floating Directly Over SkyBackdrop */}
      <main className="relative z-20 max-w-[1380px] mx-auto px-4 sm:px-8 pt-28 pb-24 space-y-16">
        {/* 1. Hero (Open over sky, frosted verifier visual on right) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight leading-[1.08]">
              What Lockinn is and why we exist.
            </h1>
            <p className="text-sm sm:text-[15.5px] font-semibold text-[#091520]/90 dark:text-white/95">
              The quote-verified scope auditor for freelance and agency work.
            </p>
            <p className="text-sm text-[#1e3246] dark:text-slate-200 leading-relaxed max-w-xl">
              In freelance and agency work, the greatest risk is not building — it is building the wrong thing based on assumptions. Lockinn audits messy briefs, WhatsApp chats, Hindi voice notes, and live calls into verified Statements of Work before a single line of work is written.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/login"
                className="px-5 py-2.5 rounded-full bg-[#091520] dark:bg-white text-white dark:text-[#091520] text-xs sm:text-sm font-semibold shadow-lg hover:opacity-90 transition-opacity"
              >
                Open Workbench
              </Link>
              <a
                href="#architecture"
                className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold hover:bg-white/55 dark:hover:bg-white/15 transition-colors ${GLASS}`}
              >
                Explore Architecture
              </a>
            </div>
          </div>

          {/* Right Frosted Scope Verifier Visual */}
          <div className="lg:col-span-6">
            <div className={`rounded-3xl p-5 sm:p-6 ${GLASS_STRONG}`}>
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#3d5163] dark:text-slate-300 mb-4">
                The Scope Verifier
              </div>
              <div className="relative grid grid-cols-12 items-center gap-2">
                {/* Curved Flow Linkages with Glowing Animated Electricity */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 420 210"
                  className="pointer-events-none hidden sm:block absolute inset-0 w-full h-full z-0"
                  preserveAspectRatio="none"
                >
                  <defs>
                    <filter id="electricGlow" x="-20%" y="-20%" width="140%" height="140%">
                      <feGaussianBlur stdDeviation="2.2" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>
                  {/* Base subtle rails */}
                  <path d="M126 36 C158 36, 158 95, 180 95" fill="none" stroke={isDark ? 'rgba(255,255,255,0.2)' : 'rgba(9,21,32,0.14)'} strokeWidth="1.4" />
                  <path d="M126 105 C152 105, 158 105, 180 105" fill="none" stroke={isDark ? 'rgba(255,255,255,0.2)' : 'rgba(9,21,32,0.14)'} strokeWidth="1.4" />
                  <path d="M126 174 C158 174, 158 115, 180 115" fill="none" stroke={isDark ? 'rgba(255,255,255,0.2)' : 'rgba(9,21,32,0.14)'} strokeWidth="1.4" />
                  <path d="M240 96 C268 96, 268 54, 294 54" fill="none" stroke={isDark ? 'rgba(52,211,153,0.35)' : 'rgba(16,185,129,0.28)'} strokeWidth="1.6" />
                  <path d="M240 114 C268 114, 268 156, 294 156" fill="none" stroke={isDark ? 'rgba(52,211,153,0.35)' : 'rgba(16,185,129,0.28)'} strokeWidth="1.6" />
                  {/* Glowing moving energy pulses */}
                  <path d="M126 36 C158 36, 158 95, 180 95" fill="none" stroke={isDark ? '#34d399' : '#10b981'} strokeWidth="2.2" strokeLinecap="round" filter="url(#electricGlow)" className="flow-link" />
                  <path d="M126 105 C152 105, 158 105, 180 105" fill="none" stroke={isDark ? '#38bdf8' : '#0284c7'} strokeWidth="2.2" strokeLinecap="round" filter="url(#electricGlow)" className="flow-link-fast" />
                  <path d="M126 174 C158 174, 158 115, 180 115" fill="none" stroke={isDark ? '#fbbf24' : '#d97706'} strokeWidth="2.2" strokeLinecap="round" filter="url(#electricGlow)" className="flow-link" />
                  <path d="M240 96 C268 96, 268 54, 294 54" fill="none" stroke={isDark ? '#34d399' : '#10b981'} strokeWidth="2.4" strokeLinecap="round" filter="url(#electricGlow)" className="flow-link-fast" />
                  <path d="M240 114 C268 114, 268 156, 294 156" fill="none" stroke={isDark ? '#34d399' : '#10b981'} strokeWidth="2.4" strokeLinecap="round" filter="url(#electricGlow)" className="flow-link" />
                  {/* Connection Nodes */}
                  <circle cx="126" cy="36" r="2.8" fill={isDark ? '#34d399' : '#10b981'} filter="url(#electricGlow)" />
                  <circle cx="126" cy="105" r="2.8" fill={isDark ? '#38bdf8' : '#0284c7'} filter="url(#electricGlow)" />
                  <circle cx="126" cy="174" r="2.8" fill={isDark ? '#fbbf24' : '#d97706'} filter="url(#electricGlow)" />
                  <circle cx="294" cy="54" r="2.8" fill={isDark ? '#34d399' : '#10b981'} filter="url(#electricGlow)" />
                  <circle cx="294" cy="156" r="2.8" fill={isDark ? '#34d399' : '#10b981'} filter="url(#electricGlow)" />
                </svg>

                {/* Sources */}
                <div className="relative z-10 col-span-4 space-y-2.5">
                  {[
                    { label: 'WhatsApp audio', color: 'text-emerald-600 dark:text-emerald-400' },
                    { label: 'Slack & email', color: 'text-sky-600 dark:text-sky-400' },
                    { label: 'Raw PDF / OCR', color: 'text-amber-600 dark:text-amber-400' },
                  ].map((src) => (
                    <div
                      key={src.label}
                      className="rounded-xl px-2.5 py-2.5 bg-white/55 dark:bg-white/8 border border-white/70 dark:border-white/15 text-center shadow-sm"
                    >
                      <Activity className={`w-4 h-4 mx-auto mb-1 ${src.color}`} />
                      <div className="text-[10.5px] font-medium leading-tight">{src.label}</div>
                    </div>
                  ))}
                </div>

                {/* Center Audit Engine */}
                <div className="relative z-10 col-span-4 flex flex-col items-center justify-center">
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-sky-300/60 via-white/70 to-emerald-300/60 dark:from-sky-500/35 dark:via-indigo-400/25 dark:to-emerald-400/35 border border-white/80 dark:border-white/25 backdrop-blur-xl shadow-lg flex items-center justify-center rotate-6">
                    <ShieldCheck className="w-9 h-9 text-[#091520] dark:text-white -rotate-6" />
                  </div>
                  <div className="text-[11px] font-bold text-center mt-2.5 leading-tight">
                    Lockinn
                    <br />
                    Audit Engine
                  </div>
                </div>

                {/* Outputs */}
                <div className="relative z-10 col-span-4 space-y-2.5">
                  {[
                    { title: 'Scope & SOW', tag: 'Verified' },
                    { title: 'SHA-256 Lock', tag: 'Signed' },
                  ].map((out) => (
                    <div
                      key={out.title}
                      className="rounded-xl p-2.5 bg-white/60 dark:bg-white/8 border border-white/75 dark:border-white/15 shadow-sm space-y-1.5"
                    >
                      <div className="text-[11px] font-bold">{out.title}</div>
                      <div className="h-1.5 rounded bg-black/10 dark:bg-white/15 w-4/5" />
                      <div className="h-1.5 rounded bg-black/10 dark:bg-white/15 w-3/5" />
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-emerald-500/18 text-emerald-800 dark:text-emerald-300 text-[9.5px] font-semibold">
                        <CheckCircle2 className="w-2.5 h-2.5" />
                        {out.tag}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. 5-Tile Frosted Metrics Strip */}
        <Reveal>
          <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
            {METRICS.map((m) => {
              const Icon = m.icon;
              return (
                <div
                  key={m.label}
                  className={`rounded-2xl px-4 py-4 flex items-center justify-between gap-2 ${GLASS}`}
                >
                  <div>
                    <div className="text-2xl sm:text-3xl font-bold tracking-tight font-mono">
                      {m.value}
                    </div>
                    <div className="text-[11px] text-[#2c3f50] dark:text-slate-300 mt-0.5">
                      {m.label}
                    </div>
                  </div>
                  <Icon className="w-5 h-5 text-[#091520]/50 dark:text-white/50 shrink-0" />
                </div>
              );
            })}
          </section>
        </Reveal>

        {/* 3. The Problem (6 Frosted Tiles) */}
        <Reveal>
          <section className="space-y-5">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">The Problem</h2>
              <p className="text-sm text-[#1e3246] dark:text-slate-200 mt-1">
                Where projects break before a single deliverable even starts.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {PROBLEMS.map((p, idx) => {
                const Icon = p.icon;
                return (
                  <Reveal key={p.code} delay={idx * 45}>
                    <div className={`h-full rounded-2xl p-5 flex flex-col justify-between gap-4 ${GLASS}`}>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-sm sm:text-[15px] font-bold">
                            {p.code} / {p.title}
                          </h3>
                          <Icon className="w-4 h-4 text-[#091520]/60 dark:text-white/60 shrink-0" />
                        </div>
                        <p className="text-xs text-[#2c3f50] dark:text-slate-200 leading-relaxed">
                          {p.desc}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 text-[10.5px] font-semibold">
                        <span className="px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-800 dark:text-rose-300 border border-rose-500/20">
                          Flagged
                        </span>
                        <ChevronRight className="w-3 h-3 opacity-45" />
                        <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/20">
                          Lockinn resolved
                        </span>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </section>
        </Reveal>

        {/* 4. The Solution (3 Rich Connected Frosted Workflow Cards) */}
        <Reveal>
          <section className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">The Solution</h2>
                <p className="text-sm text-[#1e3246] dark:text-slate-200 mt-1">
                  Deterministic scope verification, from messy brief to signed contract.
                </p>
              </div>
              <div className="inline-flex flex-wrap items-center gap-0.5 p-1 rounded-full workbench-surface text-[11px] font-medium">
                {['01 Intake & Audio', '02 3-Agent Council', '03 Clarify & Lock'].map((tag, i) => (
                  <span
                    key={tag}
                    className={`px-3 py-1 rounded-full ${
                      i === 2
                        ? 'bg-white/85 dark:bg-white/15 font-semibold shadow-sm text-[#091520] dark:text-white'
                        : 'text-[#3d5163] dark:text-slate-300'
                    }`}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="relative grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
              {/* Connector Arrows between Workflow Cards */}
              <div
                aria-hidden="true"
                className="hidden md:flex items-center justify-center absolute top-1/2 left-[32.5%] -translate-y-1/2 z-20 w-7 h-7 rounded-full bg-white/85 dark:bg-[#0f172a]/90 border border-white/80 dark:border-white/20 shadow-sm pointer-events-none"
              >
                <ChevronRight className="w-3.5 h-3.5 text-[#091520]/70 dark:text-white/75" />
              </div>
              <div
                aria-hidden="true"
                className="hidden md:flex items-center justify-center absolute top-1/2 left-[66.6%] -translate-y-1/2 z-20 w-7 h-7 rounded-full bg-white/85 dark:bg-[#0f172a]/90 border border-white/80 dark:border-white/20 shadow-sm pointer-events-none"
              >
                <ChevronRight className="w-3.5 h-3.5 text-[#091520]/70 dark:text-white/75" />
              </div>

              {/* 01 / CAPTURE */}
              <div className={`rounded-2xl p-6 flex flex-col justify-between gap-4 ${GLASS}`}>
                <div className="space-y-2.5">
                  <Send className="w-5 h-5 text-[#091520] dark:text-white" />
                  <h3 className="text-xs font-mono font-bold tracking-wider uppercase text-[#091520] dark:text-white">
                    01 / Capture
                  </h3>
                  <p className="text-xs text-[#2c3f50] dark:text-slate-200 leading-relaxed">
                    Intake from live Discord/Meet calls, Hindi/Hinglish voice notes, Slack, WhatsApp, PDFs, DOCX, and OCR screenshots.
                  </p>
                </div>

                <div className="space-y-2">
                  {/* Mini Voice Call Waveform Card */}
                  <div className="rounded-xl px-3 py-2 bg-white/65 dark:bg-white/8 border border-white/75 dark:border-white/15 flex items-center justify-between gap-2 text-[10.5px]">
                    <span className="inline-flex items-center gap-1.5 font-semibold shrink-0">
                      <AudioLines className="w-3.5 h-3.5 text-[#0284c7] dark:text-sky-400" />
                      Voice Call (03:42)
                    </span>
                    <span className="inline-flex items-center gap-0.5 h-3.5" aria-hidden="true">
                      {[4, 10, 6, 13, 8, 12, 5, 9, 14, 7, 11, 5, 8, 4].map((h, idx) => (
                        <span
                          key={idx}
                          className="w-[2px] rounded-full bg-[#091520]/30 dark:bg-white/35"
                          style={{ height: `${h}px` }}
                        />
                      ))}
                    </span>
                  </div>

                  {/* Mini WhatsApp Quote Card */}
                  <div className="rounded-xl px-3 py-2 bg-white/65 dark:bg-white/8 border border-white/75 dark:border-white/15 space-y-0.5 text-[10.5px]">
                    <div className="font-semibold text-emerald-700 dark:text-emerald-300">
                      WhatsApp &middot; 10:14 AM
                    </div>
                    <div className="text-[#2c3f50] dark:text-slate-200 truncate">
                      &ldquo;need a modern website quickly...&rdquo;
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1 pt-0.5 text-[10px] font-mono">
                    {['WhatsApp', 'Discord/Meet', 'Voice Notes', 'PDF/DOCX', 'OCR'].map((c) => (
                      <span
                        key={c}
                        className="px-2 py-0.5 rounded-md bg-white/60 dark:bg-white/10 border border-white/65 dark:border-white/15"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* 02 / AUDIT & RESOLVE */}
              <div className={`rounded-2xl p-6 flex flex-col justify-between gap-4 ${GLASS_STRONG}`}>
                <div className="space-y-2.5">
                  <ShieldCheck className="w-5 h-5 text-[#0284c7] dark:text-sky-400" />
                  <h3 className="text-xs font-mono font-bold tracking-wider uppercase text-[#091520] dark:text-white">
                    02 / Audit &amp; Resolve
                  </h3>
                  <p className="text-xs text-[#2c3f50] dark:text-slate-200 leading-relaxed">
                    Hybrid engine flags gaps, slang, and budget contradictions, then runs Extractor, Skeptic, and Judge in sequence.
                  </p>
                </div>

                <div className="rounded-xl bg-white/65 dark:bg-white/8 border border-white/75 dark:border-white/15 p-3 space-y-2.5">
                  <div className="text-[11px] font-bold">3-Agent Evaluation</div>
                  <div className="space-y-1.5 text-[11px]">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span><strong>Extractor:</strong> verified spans anchored</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <ShieldAlert className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                      <span><strong>Skeptic:</strong> vague &amp; KYC gaps flagged</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#0284c7] dark:text-sky-400 shrink-0" />
                      <span><strong>Judge:</strong> Safe-to-Quote verdict</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAuditPreview((v) => !v)}
                    className="w-full pt-2 border-t border-black/8 dark:border-white/10 text-left text-[11px] font-semibold flex items-center justify-between cursor-pointer hover:text-[#0284c7] dark:hover:text-sky-400 transition-colors"
                  >
                    <span>Sample council verdict</span>
                    <ChevronRight className={`w-3.5 h-3.5 transition-transform ${showAuditPreview ? 'rotate-90' : ''}`} />
                  </button>
                  {showAuditPreview && (
                    <div className="pt-1.5 text-[10.5px] text-[#2c3f50] dark:text-slate-200 space-y-1 border-t border-black/8 dark:border-white/10">
                      <div>&ldquo;contact form&rdquo; confirmed. &ldquo;modern&rdquo; and &ldquo;ASAP&rdquo; downgraded to Unclear.</div>
                      <div className="font-semibold text-[#0284c7] dark:text-sky-400">Hold quote until 3 P1 blockers are answered.</div>
                    </div>
                  )}
                </div>
              </div>

              {/* 03 / LOCK */}
              <div className={`rounded-2xl p-6 flex flex-col justify-between gap-4 ${GLASS}`}>
                <div className="space-y-2.5">
                  <Lock className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  <h3 className="text-xs font-mono font-bold tracking-wider uppercase text-[#091520] dark:text-white">
                    03 / Lock
                  </h3>
                  <p className="text-xs text-[#2c3f50] dark:text-slate-200 leading-relaxed">
                    Generate quote-verified SOW PDFs with studio branding, IP/late-fee/kill-fee clauses, 5 currencies, and SHA-256 hash.
                  </p>
                </div>

                <div className="rounded-xl bg-white/65 dark:bg-white/8 border border-white/75 dark:border-white/15 p-3 flex items-start gap-3">
                  <div className="w-12 h-15 rounded-lg bg-white dark:bg-[#0f172a] border border-black/10 dark:border-white/15 p-1.5 flex flex-col gap-1 shrink-0 shadow-sm">
                    <div className="h-1 rounded bg-emerald-500/70 w-3/4" />
                    <div className="h-1 rounded bg-black/15 dark:bg-white/20 w-full" />
                    <div className="h-1 rounded bg-black/15 dark:bg-white/20 w-5/6" />
                    <div className="h-1 rounded bg-black/15 dark:bg-white/20 w-2/3" />
                    <div className="mt-auto flex justify-end">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                    </div>
                  </div>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-bold truncate">SOW_verified.pdf</span>
                      <FileDown className="w-3.5 h-3.5 text-[#3d5163] dark:text-slate-300 shrink-0" />
                    </div>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-800 dark:text-rose-300 border border-rose-500/20 text-[9.5px] font-semibold">
                      <Sparkles className="w-2.5 h-2.5" />
                      Immutable SHA-256 sign-off
                    </span>
                    <div className="flex flex-wrap gap-1 text-[9.5px]">
                      <span className="px-1.5 py-0.5 rounded bg-black/[0.05] dark:bg-white/10">IP Clauses Included</span>
                      <span className="px-1.5 py-0.5 rounded bg-black/[0.05] dark:bg-white/10">5 Currencies</span>
                    </div>
                    <div className="font-mono text-[9.5px] text-[#5a6b7a] dark:text-slate-400">
                      SHA-256: 8b2f9a... &middot; Signed
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </Reveal>

        {/* 5. System Architecture (Layered 6-Column Schematic Mesh) */}
        <Reveal>
          <section id="architecture" className="scroll-mt-24">
            <SystemArchitectureMesh />
          </section>
        </Reveal>

        {/* 6. Trust & Integrity (Verification + Dataset Side by Side) */}
        <Reveal>
          <section id="dataset" className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className={`rounded-3xl p-6 space-y-4 ${GLASS_STRONG}`}>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <h2 className="text-xl font-bold tracking-tight">Verification &amp; Security</h2>
              </div>
              <p className="text-xs text-[#2c3f50] dark:text-slate-200 leading-relaxed">
                Every Confirmed requirement must match exact words in the client request. Unsupported claims downgrade automatically to Unclear.
              </p>
              <div className="space-y-2">
                {VERIFICATION_ROWS.map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between gap-3 py-2 border-b border-black/8 dark:border-white/10 last:border-b-0 text-xs"
                  >
                    <span className="font-medium">{row.label}</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold border ${row.tone}`}>
                      {row.badge}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className={`rounded-3xl p-6 space-y-4 ${GLASS_STRONG}`}>
              <div className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-[#0284c7] dark:text-sky-400" />
                <h2 className="text-xl font-bold tracking-tight">Dataset &amp; Lexicon</h2>
              </div>
              <p className="text-xs text-[#2c3f50] dark:text-slate-200 leading-relaxed">
                Curated in-repo datasets spanning Web, Branding, Video, Copy, Payment App &amp; KYC compliance, Hinglish phrases, and Gen-Z slang (pookified, brainrot, comic timing).
              </p>
              <div className="space-y-4 pt-1">
                {DATASET_BARS.map((bar) => (
                  <div key={bar.name} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium truncate">{bar.name}</span>
                      <span className="font-mono font-bold text-[#0284c7] dark:text-sky-400">
                        {bar.count}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-black/10 dark:bg-white/15 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#091520] to-[#0284c7] dark:from-[#38bdf8] dark:to-[#34d399]"
                        style={{ width: `${bar.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </Reveal>

        {/* 7. Shipped Features (4 Frosted Columns) */}
        <Reveal>
          <section className={`rounded-3xl p-6 sm:p-8 space-y-5 ${GLASS}`}>
            <h2 className="text-2xl font-bold tracking-tight">Shipped Features</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {FEATURE_COLS.map((col) => (
                <div key={col.title} className="space-y-2.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#0284c7] dark:text-sky-400">
                    {col.title}
                  </h3>
                  <ul className="space-y-2 text-xs text-[#1e3246] dark:text-slate-200 leading-relaxed">
                    {col.items.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        </Reveal>

        {/* 8. Closing Frosted CTA */}
        <Reveal>
          <section className={`rounded-3xl p-7 sm:p-9 flex flex-col sm:flex-row sm:items-center justify-between gap-5 ${GLASS_STRONG}`}>
            <div className="space-y-1">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
                Lock the scope before the first invoice.
              </h2>
              <p className="text-xs sm:text-sm text-[#2c3f50] dark:text-slate-200">
                Try the live Workbench or inspect source code and tests on GitHub.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 shrink-0">
              <Link
                href="/login"
                className="px-5 py-2.5 rounded-full bg-[#091520] dark:bg-white text-white dark:text-[#091520] text-xs sm:text-sm font-semibold hover:opacity-90 transition-opacity"
              >
                Open Workbench
              </Link>
              <a
                href="https://github.com/IntellectDaksh/lockinn-TryHackingMe-2026"
                target="_blank"
                rel="noreferrer"
                className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold ${GLASS}`}
              >
                <FileDown className="w-3.5 h-3.5" />
                GitHub
              </a>
            </div>
          </section>
        </Reveal>
      </main>
    </div>
  );
}
