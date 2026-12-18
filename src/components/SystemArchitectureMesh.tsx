'use client';

import {
  Activity,
  AudioLines,
  Braces,
  CheckCircle2,
  Cpu,
  Database,
  FileDown,
  FileScan,
  FileText,
  GitCompare,
  KeyRound,
  Layers,
  Lock,
  Mic,
  Network,
  Scale,
  ScanText,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Sparkles,
  Timer,
  TriangleAlert,
  Users,
  Wallet,
} from 'lucide-react';

type MethodTag = { label: string; tone: string };

interface MeshNode {
  title: string;
  sub: string;
  icon: typeof Cpu;
  accent?: string;
}

interface RouteBox {
  methods: MethodTag[];
  path: string;
  desc: string;
}

interface ArchColumn {
  num: string;
  group: string;
  heading: string;
  nodes: MeshNode[];
  footerNote?: string;
  routes: RouteBox[];
}

const COLUMNS: ArchColumn[] = [
  {
    num: '01',
    group: 'Ingress & Intake Hub',
    heading: 'Client Input Intake',
    nodes: [
      { title: 'WhatsApp / Email', sub: 'threadParser.ts', icon: Activity, accent: 'text-emerald-600 dark:text-emerald-400' },
      { title: 'Voice Dictation', sub: 'useVoiceDictation.ts', icon: Mic, accent: 'text-sky-600 dark:text-sky-400' },
      { title: 'Call Audio WebM', sub: 'Record Call capture', icon: AudioLines, accent: 'text-indigo-600 dark:text-indigo-400' },
      { title: 'PDF / DOCX / TXT', sub: 'fileExtractors.ts', icon: FileText, accent: 'text-amber-600 dark:text-amber-400' },
      { title: 'Hindi / Hinglish', sub: 'transcriptCleaner.ts', icon: ScanText, accent: 'text-rose-600 dark:text-rose-400' },
      { title: 'Tesseract OCR', sub: 'Screenshot reader', icon: FileScan, accent: 'text-cyan-600 dark:text-cyan-400' },
    ],
    routes: [
      {
        methods: [{ label: 'POST', tone: 'bg-sky-500/20 text-sky-800 dark:text-sky-300' }],
        path: '/api/transcribe',
        desc: 'Gemini server-side transcription for WebM call blobs',
      },
      {
        methods: [{ label: 'POST', tone: 'bg-sky-500/20 text-sky-800 dark:text-sky-300' }],
        path: '/api/audit',
        desc: 'Hybrid 146-term + Gemini audit pipeline entry',
      },
    ],
  },
  {
    num: '02',
    group: 'Edge Router & Gateway',
    heading: 'Next.js API Gateway',
    nodes: [
      { title: 'JWT Bearer Check', sub: 'getVerifiedUserId()', icon: KeyRound, accent: 'text-amber-600 dark:text-amber-400' },
      { title: 'Rate Limiter', sub: 'rateLimit.ts window', icon: Sliders, accent: 'text-sky-600 dark:text-sky-400' },
      { title: 'Owner Guard (403)', sub: 'Room user isolation', icon: Lock, accent: 'text-rose-600 dark:text-rose-400' },
      { title: 'Security Headers', sub: 'next.config.ts CSP', icon: ShieldCheck, accent: 'text-emerald-600 dark:text-emerald-400' },
      { title: 'Route Dispatcher', sub: '8 App Router routes', icon: Network, accent: 'text-indigo-600 dark:text-indigo-400' },
    ],
    routes: [
      {
        methods: [
          { label: 'GET', tone: 'bg-emerald-500/20 text-emerald-800 dark:text-emerald-300' },
          { label: 'POST', tone: 'bg-sky-500/20 text-sky-800 dark:text-sky-300' },
        ],
        path: '/api/rooms',
        desc: 'Authenticated project room creation & listing',
      },
      {
        methods: [
          { label: 'GET', tone: 'bg-emerald-500/20 text-emerald-800 dark:text-emerald-300' },
          { label: 'POST', tone: 'bg-sky-500/20 text-sky-800 dark:text-sky-300' },
        ],
        path: '/api/rooms/[id]/intake',
        desc: 'PIN- and expiry-gated client reply endpoint',
      },
    ],
  },
  {
    num: '03',
    group: 'Hybrid Reasoning Core',
    heading: 'Gemini + Rules Engine',
    nodes: [
      { title: 'Gemini 2.5 Flash', sub: 'geminiExtractor.ts', icon: Cpu, accent: 'text-sky-600 dark:text-sky-400' },
      { title: 'Deterministic Engine', sub: 'deterministicEngine.ts', icon: Braces, accent: 'text-indigo-600 dark:text-indigo-400' },
      { title: '146-Term Lexicon', sub: 'lexicon.ts triggers', icon: Layers, accent: 'text-amber-600 dark:text-amber-400' },
      { title: 'Scope Shield', sub: 'scopeShield.ts clauses', icon: ShieldAlert, accent: 'text-rose-600 dark:text-rose-400' },
      { title: 'Dependency Graph', sub: 'dependencyGraph.ts', icon: Network, accent: 'text-emerald-600 dark:text-emerald-400' },
      { title: 'Effort Estimator', sub: 'effortEstimator.ts', icon: Timer, accent: 'text-cyan-600 dark:text-cyan-400' },
    ],
    routes: [
      {
        methods: [{ label: 'POST', tone: 'bg-sky-500/20 text-sky-800 dark:text-sky-300' }],
        path: '/api/improve',
        desc: 'Zero-invention grammar & structure clarity pass',
      },
    ],
  },
  {
    num: '04',
    group: 'Consensus & Verification',
    heading: '3-Agent Council Mesh',
    nodes: [
      { title: 'Extractor Agent', sub: 'councilEngine.ts facts', icon: Users, accent: 'text-emerald-600 dark:text-emerald-400' },
      { title: 'Skeptic Agent', sub: 'Risks, slang & KYC', icon: TriangleAlert, accent: 'text-amber-600 dark:text-amber-400' },
      { title: 'Judge Agent', sub: 'Safe-to-Quote verdict', icon: Scale, accent: 'text-sky-600 dark:text-sky-400' },
      { title: 'Span Verifier', sub: 'spanVerifier.ts exact', icon: ShieldCheck, accent: 'text-emerald-600 dark:text-emerald-400' },
      { title: 'Option Suggestions', sub: 'suggestedOptions.ts', icon: Sparkles, accent: 'text-indigo-600 dark:text-indigo-400' },
      { title: 'Reply Version Diff', sub: 'replyDiff.ts v1 vs v2', icon: GitCompare, accent: 'text-cyan-600 dark:text-cyan-400' },
    ],
    routes: [
      {
        methods: [
          { label: 'GET', tone: 'bg-emerald-500/20 text-emerald-800 dark:text-emerald-300' },
          { label: 'POST', tone: 'bg-sky-500/20 text-sky-800 dark:text-sky-300' },
        ],
        path: '/api/studio',
        desc: 'Hourly rate, calibration, custom lexicon & logo',
      },
    ],
  },
  {
    num: '05',
    group: 'Safety & Conflict Gate',
    heading: 'Conflict Hold Gateway',
    nodes: [
      { title: 'Multi-Turn Clash', sub: '$500 vs $300 detector', icon: TriangleAlert, accent: 'text-rose-600 dark:text-rose-400' },
      { title: 'Superseded Edits', sub: 'Mid-thread updates', icon: GitCompare, accent: 'text-amber-600 dark:text-amber-400' },
      { title: 'PIN & 7d Expiry', sub: 'intakeCodec.ts lock', icon: KeyRound, accent: 'text-sky-600 dark:text-sky-400' },
      { title: 'Change-Order Guard', sub: 'changeOrder.ts alerts', icon: ShieldAlert, accent: 'text-indigo-600 dark:text-indigo-400' },
      { title: 'Human Approval', sub: 'Nothing auto-sent', icon: CheckCircle2, accent: 'text-emerald-600 dark:text-emerald-400' },
    ],
    footerNote: 'HOLD ACTIVE -> SHARE BLOCKED',
    routes: [
      {
        methods: [
          { label: 'GET', tone: 'bg-emerald-500/20 text-emerald-800 dark:text-emerald-300' },
          { label: 'PATCH', tone: 'bg-amber-500/20 text-amber-800 dark:text-amber-300' },
          { label: 'DEL', tone: 'bg-rose-500/20 text-rose-800 dark:text-rose-300' },
        ],
        path: '/api/rooms/[id]',
        desc: 'Room revision state, audit history & cleanup',
      },
    ],
  },
  {
    num: '06',
    group: 'Persistence & Export',
    heading: 'Supabase & SOW Layer',
    nodes: [
      { title: 'Supabase Postgres', sub: 'Rooms & audit state', icon: Database, accent: 'text-emerald-600 dark:text-emerald-400' },
      { title: 'Row Level Security', sub: 'security_hardening.sql', icon: ShieldCheck, accent: 'text-sky-600 dark:text-sky-400' },
      { title: 'SHA-256 Sign-Off', sub: 'roomCrypto.ts ledger', icon: Lock, accent: 'text-indigo-600 dark:text-indigo-400' },
      { title: 'SOW PDF Compiler', sub: 'exportSowPdf.ts brand', icon: FileText, accent: 'text-amber-600 dark:text-amber-400' },
      { title: 'Multi-Currency', sub: 'currency.ts (5 FX)', icon: Wallet, accent: 'text-cyan-600 dark:text-cyan-400' },
      { title: 'Task Bridges', sub: 'Linear, Jira, Notion', icon: FileDown, accent: 'text-rose-600 dark:text-rose-400' },
    ],
    routes: [
      {
        methods: [{ label: 'POST', tone: 'bg-sky-500/20 text-sky-800 dark:text-sky-300' }],
        path: '/api/rooms/[id]/signoff',
        desc: 'Immutable SHA-256 SOW sign-off receipt write',
      },
    ],
  },
];

export function SystemArchitectureMesh() {
  return (
    <div className="workbench-surface rounded-3xl p-5 sm:p-7 space-y-5 overflow-hidden">
      {/* Header */}
      <div className="space-y-2 border-b border-black/10 dark:border-white/12 pb-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight uppercase">
              System Architecture
            </h2>
            <p className="text-xs sm:text-sm text-[#2c3f50] dark:text-slate-300 mt-0.5">
              Lockinn Core Audit Engine &amp; Multi-Agent Verification Mesh — Next.js 15, React 19, TypeScript, Gemini 2.5 Flash, Supabase PostgreSQL, Tesseract OCR
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/25 text-[10.5px] font-mono font-bold text-emerald-800 dark:text-emerald-300">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            544 ASSERTIONS PASSING
          </span>
        </div>

        {/* Status Bar */}
        <div className="flex flex-wrap gap-x-5 gap-y-1.5 pt-1 text-[10.5px] font-mono uppercase tracking-wide text-[#3d5163] dark:text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#0284c7] dark:text-sky-400" />
            146 Deterministic Rules
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-[#0284c7] dark:text-sky-400" />
            3-Agent Consensus Mesh
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-[#0284c7] dark:text-sky-400" />
            JWT + RLS Security
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Network className="w-3.5 h-3.5 text-[#0284c7] dark:text-sky-400" />
            22 TypeScript Modules
          </span>
        </div>
      </div>

      {/* Scrollable 6-Column Schematic */}
      <div className="overflow-x-auto pb-2">
        <div className="relative min-w-[1160px] space-y-4">
          {/* Animated Inter-Column SVG Flow Mesh */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1200 440"
            className="pointer-events-none absolute inset-0 w-full h-[440px] z-0"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="meshGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#0284c7" stopOpacity="0.85" />
                <stop offset="50%" stopColor="#6366f1" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#10b981" stopOpacity="0.9" />
              </linearGradient>
              <filter id="meshGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="2" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            {[192, 394, 596, 798, 1000].map((x) => (
              <g key={x}>
                {/* Base rails */}
                <path d={`M ${x - 10} 118 C ${x + 4} 118, ${x + 4} 165, ${x + 18} 165`} fill="none" stroke="url(#meshGrad)" strokeOpacity="0.28" strokeWidth="1.5" />
                <path d={`M ${x - 10} 225 C ${x + 4} 225, ${x + 4} 225, ${x + 18} 225`} fill="none" stroke="url(#meshGrad)" strokeOpacity="0.32" strokeWidth="1.6" />
                <path d={`M ${x - 10} 330 C ${x + 4} 330, ${x + 4} 285, ${x + 18} 285`} fill="none" stroke="url(#meshGrad)" strokeOpacity="0.28" strokeWidth="1.5" />
                {/* Glowing electric pulse overlays */}
                <path d={`M ${x - 10} 118 C ${x + 4} 118, ${x + 4} 165, ${x + 18} 165`} fill="none" stroke="url(#meshGrad)" strokeWidth="2.2" strokeLinecap="round" filter="url(#meshGlow)" className="flow-link" />
                <path d={`M ${x - 10} 225 C ${x + 4} 225, ${x + 4} 225, ${x + 18} 225`} fill="none" stroke="url(#meshGrad)" strokeWidth="2.4" strokeLinecap="round" filter="url(#meshGlow)" className="flow-link-fast" />
                <path d={`M ${x - 10} 330 C ${x + 4} 330, ${x + 4} 285, ${x + 18} 285`} fill="none" stroke="url(#meshGrad)" strokeWidth="2.2" strokeLinecap="round" filter="url(#meshGlow)" className="flow-link" />
                <circle cx={x + 4} cy="225" r="3" fill="#38bdf8" filter="url(#meshGlow)" />
              </g>
            ))}
          </svg>

          {/* 6 Architectural Swimlanes */}
          <div className="relative z-10 grid grid-cols-6 gap-3.5 items-stretch">
            {COLUMNS.map((col) => (
              <div key={col.num} className="flex flex-col gap-3">
                {/* Group Header */}
                <div className="px-1">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-[#3d5163] dark:text-slate-400">
                    {col.group}
                  </div>
                </div>

                {/* Inner Frosted Column Card */}
                <div className="flex-1 rounded-2xl bg-white/50 dark:bg-white/[0.04] border border-white/70 dark:border-white/15 p-2.5 flex flex-col gap-2 shadow-sm">
                  <div className="px-1.5 pb-1 border-b border-black/8 dark:border-white/10 text-[10.5px] font-mono font-bold tracking-tight">
                    {col.num} / {col.heading}
                  </div>

                  {/* Stacked Sub-Modules */}
                  <div className="space-y-1.5 flex-1">
                    {col.nodes.map((node, nIdx) => {
                      const Icon = node.icon;
                      return (
                        <div key={node.title} className="relative">
                          <div className="rounded-xl px-2.5 py-2 bg-white/75 dark:bg-[#0f172a]/70 border border-black/8 dark:border-white/12 flex items-center gap-2 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
                            <Icon className={`w-3.5 h-3.5 shrink-0 ${node.accent ?? 'text-sky-600'}`} />
                            <div className="min-w-0">
                              <div className="text-[10.5px] font-semibold leading-tight truncate">
                                {node.title}
                              </div>
                              <div className="text-[9.5px] font-mono text-[#5a6b7a] dark:text-slate-400 truncate">
                                {node.sub}
                              </div>
                            </div>
                          </div>
                          {nIdx < col.nodes.length - 1 && (
                            <div
                              aria-hidden="true"
                              className="mx-auto w-px h-1.5 bg-black/15 dark:bg-white/20"
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Conflict Warning Visual Strip */}
                  {col.footerNote && (
                    <div className="mt-1 rounded-xl p-2 bg-rose-500/10 border border-rose-500/25 space-y-1">
                      <div className="text-[9.5px] font-mono font-bold text-rose-700 dark:text-rose-300 text-center">
                        {col.footerNote}
                      </div>
                      <div className="h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                        <div className="h-full w-4/5 rounded-full bg-gradient-to-r from-emerald-500 via-amber-400 to-rose-500" />
                      </div>
                    </div>
                  )}
                </div>

                {/* Vertical Drop Connector -> Route Box */}
                <div aria-hidden="true" className="mx-auto w-[2px] h-3 bg-gradient-to-b from-[#0284c7]/50 to-emerald-500/40" />

                {/* Bottom API Route Boxes */}
                <div className="space-y-2">
                  {col.routes.map((rt) => (
                    <div
                      key={rt.path}
                      className="rounded-xl p-2.5 bg-white/75 dark:bg-[#0f172a]/75 border border-black/10 dark:border-white/15 shadow-sm space-y-1"
                    >
                      <div className="flex flex-wrap gap-1">
                        {rt.methods.map((m) => (
                          <span
                            key={m.label}
                            className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold ${m.tone}`}
                          >
                            {m.label}
                          </span>
                        ))}
                      </div>
                      <div className="font-mono text-[10.5px] font-bold text-[#091520] dark:text-white break-all">
                        {rt.path}
                      </div>
                      <div className="text-[9.5px] text-[#3d5163] dark:text-slate-300 leading-snug">
                        {rt.desc}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Bottom Feedback Return Bus */}
          <div aria-hidden="true" className="px-8 pt-1">
            <div className="h-3 border-b-2 border-x-2 border-dashed border-[#0284c7]/35 dark:border-sky-400/35 rounded-b-xl relative">
              <span className="absolute left-1/2 -translate-x-1/2 -bottom-2.5 px-2.5 py-0.5 rounded-full bg-white/85 dark:bg-[#0f172a] border border-black/10 dark:border-white/15 text-[9.5px] font-mono text-[#3d5163] dark:text-slate-300">
                Feedback loop: client intake answers &rarr; re-audit &rarr; SHA-256 sign-off ledger
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
