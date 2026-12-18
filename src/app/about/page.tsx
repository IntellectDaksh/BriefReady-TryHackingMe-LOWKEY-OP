'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  ChevronDown,
  FileDown,
  Lock,
  Moon,
  ShieldCheck,
  Sun,
} from 'lucide-react';

const STATS = [
  { value: '100+', label: 'Vague & slang trigger terms' },
  { value: '3', label: 'Sequential AI council agents' },
  { value: '544', label: 'Verified test assertions' },
  { value: '5', label: 'Live quote currencies' },
  { value: '7', label: 'SOW & tracker export formats' },
];

const COMPARISON = [
  {
    aspect: 'Initial request',
    without: 'Skim a one-line message and guess what the client meant.',
    with: 'Every Confirmed requirement is anchored to exact client words.',
  },
  {
    aspect: 'Vague terms & slang',
    without: 'Miss "ASAP", "modern", "clean", "pookified", or "make it pop".',
    with: '100+ deterministic rules flag subjective language automatically.',
  },
  {
    aspect: 'Voice & WhatsApp threads',
    without: 'Manually sort client replies from your own messages or Hindi notes.',
    with: 'Speaker filter strips freelancer lines; Gemini transcribes live calls.',
  },
  {
    aspect: 'Contradictions',
    without: 'Quote off $500 from turn 1 and miss $300 mentioned in turn 3.',
    with: 'Multi-Turn Conflict Hold blocks client link sharing until resolved.',
  },
  {
    aspect: 'Pricing & scope creep',
    without: 'Fixed guess with unpaid revision rounds and hidden extras.',
    with: 'Hour ranges, revision cap, live creep detector, and 5-currency conversion.',
  },
  {
    aspect: 'Final sign-off',
    without: 'Scattered chat messages with no proof of what was approved.',
    with: 'PIN-protected intake link, branded PDF, and SHA-256 sign-off hash.',
  },
];

const STAGES = [
  {
    id: 'intake',
    code: '01',
    tab: 'Intake & Audio',
    title: 'Capture briefs from wherever clients actually message you',
    description:
      'Clients rarely send neat RFPs. Paste raw emails, WhatsApp exports, Slack dumps, PDFs, DOCX files, screenshots via Tesseract OCR, or Hinglish/Devanagari Hindi voice notes. For discovery calls on Discord, Meet, or Zoom, click Record Call to capture tab audio and transcribe it server-side with Gemini 2.5 Flash.',
    bullets: [
      'Timestamp speaker splitter strips out your own replies before auditing.',
      'Mid-thread edit detection catches superseded budgets or changed deadlines.',
      'One-click AI Improve tightens grammar and clarity without inventing new scope.',
      'Prebuilt real-world examples include Web, Branding, Video, and Payment App with KYC.',
    ],
    panelTitle: 'Input normalization preview',
    panel: (
      <div className="space-y-3 text-sm">
        <div className="p-3.5 rounded-lg bg-[#f4f6f9] dark:bg-[#0d172a] border border-black/10 dark:border-white/10 font-mono text-xs leading-relaxed">
          <div className="text-black/45 dark:text-white/45 line-through">
            [10:12 AM, You]: Sure I can share a rough estimate tonight.
          </div>
          <div className="mt-1.5 text-[#091520] dark:text-[#f1f5f9]">
            [10:14 AM, Client]: Need a{' '}
            <mark className="bg-amber-200 dark:bg-amber-400/25 px-1 rounded">modern</mark> site{' '}
            <mark className="bg-rose-200 dark:bg-rose-400/25 px-1 rounded">ASAP</mark>. Contact form
            and maybe payments later.
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 text-xs">
          <div className="p-2.5 rounded-lg border border-emerald-600/25 bg-emerald-500/10">
            <div className="font-semibold text-emerald-800 dark:text-emerald-300">Confirmed</div>
            <div className="text-[#3d5163] dark:text-slate-300 mt-0.5">&ldquo;Contact form&rdquo;</div>
          </div>
          <div className="p-2.5 rounded-lg border border-amber-600/25 bg-amber-500/10">
            <div className="font-semibold text-amber-800 dark:text-amber-300">Unclear</div>
            <div className="text-[#3d5163] dark:text-slate-300 mt-0.5">&ldquo;modern&rdquo;, &ldquo;ASAP&rdquo;</div>
          </div>
          <div className="p-2.5 rounded-lg border border-rose-600/25 bg-rose-500/10">
            <div className="font-semibold text-rose-800 dark:text-rose-300">Missing</div>
            <div className="text-[#3d5163] dark:text-slate-300 mt-0.5">Budget, pages, date</div>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 'council',
    code: '02',
    tab: 'AI Council',
    title: 'Three AI perspectives challenge each other before you price',
    description:
      'A single LLM call tends to be overly agreeable and fills blanks with plausible guesses. Lockinn splits auditing into three explicit roles backed by deterministic span verification. If a claim cannot be mapped to exact characters inside the original request, it is automatically downgraded to Unclear.',
    bullets: [
      'Extractor isolates only verifiable deliverables, dates, and budgets present in the text.',
      'Skeptic hunts vague adjectives, Gen-Z slang, unpriced integrations, and KYC compliance gaps.',
      'Judge evaluates readiness score and decides whether the brief is safe to quote.',
      'Deterministic fallback keeps core auditing running even when external AI quotas fail.',
    ],
    panelTitle: 'Sequential council transcript',
    panel: (
      <div className="space-y-2.5 text-sm">
        <div className="p-3.5 rounded-lg border border-emerald-600/25 bg-emerald-500/8 flex gap-3">
          <span className="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-300 w-20 shrink-0 pt-0.5">
            Extractor
          </span>
          <span className="text-[#2c3f50] dark:text-slate-200 text-xs leading-relaxed">
            Found 1 anchored deliverable: &ldquo;Contact form&rdquo; (chars 29 to 41). No dollar
            figure or calendar date exists verbatim.
          </span>
        </div>
        <div className="p-3.5 rounded-lg border border-amber-600/25 bg-amber-500/8 flex gap-3">
          <span className="font-mono text-xs font-bold text-amber-700 dark:text-amber-300 w-20 shrink-0 pt-0.5">
            Skeptic
          </span>
          <span className="text-[#2c3f50] dark:text-slate-200 text-xs leading-relaxed">
            &ldquo;maybe payments later&rdquo; implies future PCI/KYC scope. &ldquo;modern&rdquo;
            has zero visual reference. High risk of unpaid scope creep.
          </span>
        </div>
        <div className="p-3.5 rounded-lg border border-sky-600/25 bg-sky-500/8 flex gap-3">
          <span className="font-mono text-xs font-bold text-sky-700 dark:text-sky-300 w-20 shrink-0 pt-0.5">
            Judge
          </span>
          <span className="text-[#2c3f50] dark:text-slate-200 text-xs leading-relaxed">
            Verdict: Hold Quote (38% ready). Resolve 3 P1 blockers before issuing a fixed price.
          </span>
        </div>
      </div>
    ),
  },
  {
    id: 'clarify',
    code: '03',
    tab: 'Clarify & Intake',
    title: 'Send ranked questions and close gaps without back-and-forth chaos',
    description:
      'Every unresolved blocker turns into a copy-ready question grouped by severity: P1 Blocker, P2 Scope, and P3 Nice-to-Have. Switch message tone between Friendly, Formal, and Firm, then send directly via WhatsApp, Slack, or Gmail, or generate a PIN-protected intake link that expires in 7 days.',
    bullets: [
      'Multi-Turn Conflict Hold blocks link sharing when budgets or timelines contradict.',
      'Editable pop-up composer lets you tweak every question with proper paragraph spacing.',
      'Client answers submitted on /intake/[id] feed straight back into your project room.',
      'Side-by-side Brief Version Diff highlights v1 vague text against v2 clarified scope.',
    ],
    panelTitle: 'Client outreach controls',
    panel: (
      <div className="space-y-3 text-xs">
        <div className="flex flex-wrap gap-2">
          <span className="px-2.5 py-1 rounded-md bg-rose-500/15 text-rose-800 dark:text-rose-300 font-semibold">
            P1 Blocker (3)
          </span>
          <span className="px-2.5 py-1 rounded-md bg-amber-500/15 text-amber-800 dark:text-amber-300 font-semibold">
            P2 Scope (2)
          </span>
          <span className="px-2.5 py-1 rounded-md bg-sky-500/15 text-sky-800 dark:text-sky-300 font-semibold">
            P3 Nice-to-Have (1)
          </span>
        </div>
        <div className="p-3.5 rounded-lg bg-[#f4f6f9] dark:bg-[#0d172a] border border-black/10 dark:border-white/10 space-y-2 text-[#2c3f50] dark:text-slate-200 leading-relaxed">
          <p>1. What target launch date do you need instead of ASAP?</p>
          <p>2. How many total pages are included in phase one?</p>
          <p>3. Is payment integration in this quote or phase two?</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {['Friendly', 'Formal', 'Firm'].map((tone, i) => (
            <span
              key={tone}
              className={`px-3 py-1 rounded-md border text-[11px] font-medium ${
                i === 1
                  ? 'bg-[#091520] text-white border-[#091520] dark:bg-white dark:text-[#091520]'
                  : 'border-black/15 dark:border-white/15'
              }`}
            >
              Tone: {tone}
            </span>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: 'lock',
    code: '04',
    tab: 'Quote & Lock',
    title: 'Price realistically, protect exclusions, and lock with SHA-256',
    description:
      'Build hour ranges calibrated to your actual historical pace using Studio Settings. Toggle live currency conversion across USD, INR, EUR, GBP, and AUD. Merge standard IP ownership, late-fee, and kill-fee clauses directly into your Statement of Work, then export a studio-branded PDF with a SHA-256 verification hash.',
    bullets: [
      'Stacked breakdown bar splits Discovery, Build, Revisions, and Buffer hours.',
      'Revision Cap Calculator recommends included rounds and hourly overage rate.',
      'Live Scope Creep Detector warns when new requests fall outside agreed deliverables.',
      'Export to SOW PDF, Word (.doc), Validated JSON, Linear JSON, Jira CSV, Notion MD, or Contract Packet.',
    ],
    panelTitle: 'Locked deliverables & exports',
    panel: (
      <div className="space-y-3 text-xs">
        <div className="p-3.5 rounded-lg bg-emerald-500/10 border border-emerald-600/25 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-semibold text-emerald-800 dark:text-emerald-300">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Scope locked and hashed with SHA-256</span>
          </div>
          <span className="font-mono text-[10.5px] opacity-75">e94f...2a81</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {['SOW PDF', 'Word (.doc)', 'Brief JSON', 'Linear JSON', 'Jira CSV', 'Notion MD'].map(
            (fmt) => (
              <div
                key={fmt}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#f4f6f9] dark:bg-[#0d172a] border border-black/10 dark:border-white/10 font-mono text-[11px]"
              >
                <FileDown className="w-3.5 h-3.5 text-[#0284c7] dark:text-sky-400 shrink-0" />
                {fmt}
              </div>
            )
          )}
        </div>
        <div className="flex flex-wrap gap-2 text-[11px] font-mono text-[#3d5163] dark:text-slate-300">
          <span>Currencies: USD / INR / EUR / GBP / AUD</span>
        </div>
      </div>
    ),
  },
];

const PIPELINE = [
  {
    num: '01',
    name: 'Ingest & Normalize',
    detail:
      'Extracts text from PDF/DOCX/TXT/OCR screenshots, removes voice fillers, normalizes Hindi and Hinglish, and filters freelancer replies.',
  },
  {
    num: '02',
    name: 'Hybrid Extraction',
    detail:
      'Runs Gemini 2.5 Flash paired with a 100+ term deterministic lexicon covering ambiguous wording, deadlines, budgets, and slang.',
  },
  {
    num: '03',
    name: 'Span Verification',
    detail:
      'Every Confirmed item is checked against exact character offsets in the raw request. Unsupported assertions downgrade automatically.',
  },
  {
    num: '04',
    name: '3-Agent Debate',
    detail:
      'Extractor gathers facts, Skeptic attacks risks and missing KYC or payment obligations, and Judge outputs the readiness verdict.',
  },
  {
    num: '05',
    name: 'Conflict Guard',
    detail:
      'Cross-checks client turns for contradictory amounts or dates and holds client intake sharing until contradictions are cleared.',
  },
  {
    num: '06',
    name: 'Persist & Sign-Off',
    detail:
      'Stores isolated project rooms in Supabase PostgreSQL with JWT verification, Row Level Security, and SHA-256 sign-off receipts.',
  },
];

const FORMATS = [
  {
    label: 'Text & Chat Threads',
    value: 'Emails, Slack, and WhatsApp exports with timestamp speaker filtering up to 50,000 characters UTF-8.',
  },
  {
    label: 'Voice & Live Calls',
    value: 'Browser Voice Mic (Web Speech API) plus Discord, Meet, and Zoom tab audio transcribed server-side by Gemini 2.5 Flash.',
  },
  {
    label: 'Documents & OCR',
    value: 'PDF, DOCX, and TXT parsing plus Tesseract OCR on screenshots and photographed notes.',
  },
  {
    label: 'Languages',
    value: 'English, Hinglish, and Devanagari Hindi input normalization with zero-invention clarity rewrite.',
  },
  {
    label: 'Exports',
    value: 'Studio-branded SOW PDF, Word (.doc), validated Brief JSON, Linear JSON, Jira CSV, Notion Markdown, and Contract Packet.',
  },
  {
    label: 'Security & Auth',
    value: 'Supabase JWT Bearer verification, Row Level Security, 4-digit PIN + 7-day intake expiry, sliding-window IP rate limiting.',
  },
];

const FAQS = [
  {
    q: 'How does Lockinn stop AI from making up project requirements?',
    a: 'Every item marked Confirmed must pass character-span verification against the client message you pasted. If the model paraphrases or invents a promise that does not appear verbatim, Lockinn automatically downgrades it to Unclear.',
  },
  {
    q: 'Does it work if my client mixes Hindi and English or sends a voice note?',
    a: 'Yes. Lockinn normalizes Devanagari Hindi and Hinglish phrases before auditing. You can dictate live with the microphone, upload audio, or record a live browser call tab for server-side Gemini transcription.',
  },
  {
    q: 'What happens if the client changes their budget halfway through the chat?',
    a: 'Lockinn tracks mid-thread updates and enables a Multi-Turn Conflict Hold whenever contradictory numbers or deadlines appear (for example, $500 early in the thread and $300 later). That prevents you from sharing a bad intake link until the conflict is cleared.',
  },
  {
    q: 'Does the client need to create an account to answer clarifying questions?',
    a: 'No. You share a dedicated /intake/[id] link with optional 7-day expiry and a 4-digit passcode. Their answers save directly back to your room for review before you approve them.',
  },
  {
    q: 'What happens if the AI API quota runs out or fails?',
    a: 'Lockinn includes a deterministic rule-based auditing engine with over 100 trigger terms and structural checks so core brief auditing, redlines, and question generation still work reliably.',
  },
  {
    q: 'Is my client data private and isolated?',
    a: 'Yes. All room reads and writes verify Supabase JWT tokens server-side with Row Level Security policies and room-ownership checks. Nothing is sent automatically to any client without your explicit action.',
  },
];

export default function AboutPage() {
  const [isDark, setIsDark] = useState(false);
  const [activeStage, setActiveStage] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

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

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle('dark', next);
    try {
      localStorage.setItem('lockin_theme', next ? 'dark' : 'light');
    } catch {}
  };

  const stage = STAGES[activeStage];

  return (
    <div className="min-h-screen w-full bg-[#f8f9fb] dark:bg-[#070d1a] text-[#091520] dark:text-[#f1f5f9] transition-colors">
      {/* Full-Width Sticky Header */}
      <header className="sticky top-0 z-40 w-full border-b border-black/8 dark:border-white/10 bg-[#f8f9fb]/90 dark:bg-[#070d1a]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="font-bold text-lg tracking-tight text-[#091520] dark:text-white">
            Lockinn
          </Link>

          <nav className="flex items-center gap-1 sm:gap-2 text-sm font-medium">
            <Link
              href="/"
              className="px-3 py-1.5 rounded-full text-[#3d5163] dark:text-slate-300 hover:text-[#091520] dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
            >
              Home
            </Link>
            <span className="px-3 py-1.5 rounded-full bg-[#091520] dark:bg-white text-white dark:text-[#091520]">
              About
            </span>
            <Link
              href="/login"
              className="px-3 py-1.5 rounded-full text-[#3d5163] dark:text-slate-300 hover:text-[#091520] dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
            >
              Sign in
            </Link>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="ml-1 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-black/12 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            >
              {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline text-xs">{isDark ? 'Light' : 'Dark'}</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Band 1: Full-Width Editorial Hero */}
      <section className="w-full border-b border-black/8 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div className="lg:col-span-7 space-y-6">
            <h1 className="text-4xl sm:text-6xl font-bold tracking-[-0.03em] leading-[1.04] text-[#091520] dark:text-white">
              Stop quoting off one-line client messages.
            </h1>
            <p className="text-base sm:text-lg text-[#3d5163] dark:text-slate-300 leading-relaxed max-w-2xl">
              Lockinn turns messy emails, WhatsApp threads, Hindi or Hinglish voice notes, screenshots, and live call recordings into quote-verified Statements of Work. Every confirmed promise stays tied to exact client words so nothing gets assumed or added for free later.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/login"
                className="px-6 py-3 rounded-full bg-[#091520] dark:bg-white text-white dark:text-[#091520] text-sm font-semibold hover:opacity-90 transition-opacity"
              >
                Open Workbench
              </Link>
              <a
                href="#how-it-works"
                className="px-6 py-3 rounded-full border border-black/15 dark:border-white/20 text-sm font-semibold hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
              >
                Read full walkthrough
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-black/12 dark:border-white/15 bg-white dark:bg-[#0d172a] overflow-hidden shadow-sm">
              <div className="px-4 py-3 border-b border-black/8 dark:border-white/10 flex items-center justify-between text-xs font-mono text-[#5a6b7a] dark:text-slate-400">
                <span>lockinn / audit-specimen</span>
                <span className="text-amber-700 dark:text-amber-300 font-semibold">38% ready</span>
              </div>
              <div className="p-5 space-y-4">
                <p className="text-[15px] leading-relaxed text-[#091520] dark:text-[#f1f5f9]">
                  &ldquo;Build a{' '}
                  <mark className="bg-amber-200/90 dark:bg-amber-400/25 px-1.5 py-0.5 rounded">
                    modern
                  </mark>{' '}
                  website{' '}
                  <mark className="bg-rose-200/90 dark:bg-rose-400/25 px-1.5 py-0.5 rounded">
                    quickly
                  </mark>
                  . Needs a{' '}
                  <mark className="bg-emerald-200/90 dark:bg-emerald-400/25 px-1.5 py-0.5 rounded font-medium">
                    contact form
                  </mark>
                  .&rdquo;
                </p>

                <div className="divide-y divide-black/8 dark:divide-white/10 border-t border-black/8 dark:border-white/10 text-xs">
                  <div className="py-2.5 flex items-center justify-between gap-2">
                    <span className="font-medium">Contact form</span>
                    <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 font-semibold">
                      Confirmed
                    </span>
                  </div>
                  <div className="py-2.5 flex items-center justify-between gap-2">
                    <span className="font-medium">Style direction (&ldquo;modern&rdquo;)</span>
                    <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-800 dark:text-amber-300 font-semibold">
                      Unclear
                    </span>
                  </div>
                  <div className="py-2.5 flex items-center justify-between gap-2">
                    <span className="font-medium">Budget cap &amp; exact deadline</span>
                    <span className="px-2 py-0.5 rounded bg-rose-500/15 text-rose-800 dark:text-rose-300 font-semibold">
                      Missing
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Band 2: Full-Width High-Contrast Metrics Strip */}
      <section className="w-full bg-[#091520] text-white dark:bg-white dark:text-[#091520]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-8">
          {STATS.map((s) => (
            <div key={s.label}>
              <div className="text-3xl sm:text-4xl font-bold tracking-tight font-mono">{s.value}</div>
              <div className="text-xs sm:text-sm opacity-75 mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Band 3: Full-Width Problem vs. Lockinn Comparison */}
      <section className="w-full bg-white dark:bg-[#0b1324] border-b border-black/8 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 sm:py-24 space-y-10">
          <div className="max-w-3xl space-y-3">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Why projects go over budget before work even starts
            </h2>
            <p className="text-base text-[#3d5163] dark:text-slate-300 leading-relaxed">
              Most disputes are not engineering failures. They happen because one vague sentence turned into ten unspoken assumptions about pages, payments, copywriting, revisions, and deadlines.
            </p>
          </div>

          <div className="overflow-x-auto border-t border-black/10 dark:border-white/10">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-black/10 dark:border-white/10 text-xs font-mono uppercase tracking-wider text-[#5a6b7a] dark:text-slate-400">
                  <th className="py-4 pr-6 w-48">Workflow Stage</th>
                  <th className="py-4 pr-6">Without Lockinn</th>
                  <th className="py-4">With Lockinn</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/8 dark:divide-white/8">
                {COMPARISON.map((row) => (
                  <tr key={row.aspect}>
                    <td className="py-4 pr-6 font-semibold text-[#091520] dark:text-white align-top">
                      {row.aspect}
                    </td>
                    <td className="py-4 pr-6 text-[#5a6b7a] dark:text-slate-400 align-top">
                      {row.without}
                    </td>
                    <td className="py-4 text-[#091520] dark:text-slate-100 font-medium align-top">
                      {row.with}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Band 4: Full-Width Interactive Walkthrough */}
      <section
        id="how-it-works"
        className="w-full scroll-mt-16 bg-[#f4f6f9] dark:bg-[#070d1a] border-b border-black/8 dark:border-white/10"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 sm:py-24 space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-2">
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
                How the workflow runs end to end
              </h2>
              <p className="text-base text-[#3d5163] dark:text-slate-300">
                Select each stage to inspect what happens from raw client message to locked contract.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {STAGES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveStage(idx)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                    activeStage === idx
                      ? 'bg-[#091520] text-white border-[#091520] dark:bg-white dark:text-[#091520] dark:border-white'
                      : 'bg-white dark:bg-[#0d172a] border-black/12 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/10'
                  }`}
                >
                  {s.code} {s.tab}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start pt-4 border-t border-black/10 dark:border-white/10">
            <div className="lg:col-span-6 space-y-5">
              <div className="font-mono text-sm font-bold text-[#0284c7] dark:text-sky-400">
                Stage {stage.code}
              </div>
              <h3 className="text-2xl sm:text-3xl font-bold tracking-tight leading-snug">
                {stage.title}
              </h3>
              <p className="text-sm sm:text-base text-[#3d5163] dark:text-slate-300 leading-relaxed">
                {stage.description}
              </p>
              <ul className="space-y-2.5 text-sm text-[#1e3246] dark:text-slate-200 pt-1">
                {stage.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-[#0284c7] dark:text-sky-400 shrink-0 mt-0.5" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-2xl border border-black/12 dark:border-white/15 bg-white dark:bg-[#0d172a] overflow-hidden shadow-sm">
                <div className="px-4 py-3 border-b border-black/8 dark:border-white/10 text-xs font-mono text-[#5a6b7a] dark:text-slate-400">
                  {stage.panelTitle}
                </div>
                <div className="p-5">{stage.panel}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Band 5: Full-Width Architecture & Formats */}
      <section className="w-full bg-white dark:bg-[#0b1324] border-b border-black/8 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 sm:py-24 space-y-16">
          <div className="space-y-8">
            <div className="max-w-2xl space-y-2">
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
                Under the hood
              </h2>
              <p className="text-base text-[#3d5163] dark:text-slate-300">
                Built on Next.js 15, React 19, TypeScript, Gemini 2.5 Flash, Supabase PostgreSQL with Row Level Security, Tesseract OCR, and Vercel.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-t border-l border-black/10 dark:border-white/10">
              {PIPELINE.map((item) => (
                <div
                  key={item.num}
                  className="p-6 border-r border-b border-black/10 dark:border-white/10 space-y-2"
                >
                  <div className="font-mono text-xs font-bold text-[#0284c7] dark:text-sky-400">
                    {item.num}
                  </div>
                  <h3 className="text-base font-bold">{item.name}</h3>
                  <p className="text-sm text-[#3d5163] dark:text-slate-300 leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-5">
            <h3 className="text-2xl font-bold tracking-tight">
              Supported inputs, exports, and security controls
            </h3>
            <div className="border-t border-black/10 dark:border-white/10 divide-y divide-black/10 dark:divide-white/10">
              {FORMATS.map((f) => (
                <div key={f.label} className="grid grid-cols-1 sm:grid-cols-12 gap-2 py-4">
                  <div className="sm:col-span-3 font-mono text-xs font-semibold text-[#0284c7] dark:text-sky-400 pt-0.5">
                    {f.label}
                  </div>
                  <div className="sm:col-span-9 text-sm text-[#2c3f50] dark:text-slate-200 leading-relaxed">
                    {f.value}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Band 6: Full-Width FAQ */}
      <section className="w-full bg-[#f4f6f9] dark:bg-[#070d1a] border-b border-black/8 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4 space-y-3">
            <h2 className="text-3xl font-bold tracking-tight">Common questions</h2>
            <p className="text-sm text-[#3d5163] dark:text-slate-300 leading-relaxed">
              Clear answers on quote verification, privacy, offline fallback, and client sharing.
            </p>
          </div>

          <div className="lg:col-span-8 border-t border-black/10 dark:border-white/10 divide-y divide-black/10 dark:divide-white/10">
            {FAQS.map((item, i) => {
              const isOpen = openFaq === i;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : i)}
                    className="w-full py-5 flex items-center justify-between gap-4 text-left font-semibold text-base cursor-pointer hover:text-[#0284c7] dark:hover:text-sky-400 transition-colors"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="pb-5 text-sm text-[#3d5163] dark:text-slate-300 leading-relaxed max-w-2xl">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Band 7: Full-Width Closing CTA & Footer */}
      <footer className="w-full bg-[#091520] text-white dark:bg-[#040812]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 sm:py-20 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div className="max-w-xl space-y-3">
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
                Lock the scope before the first invoice.
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Audit your next client brief in seconds with quote verification, 3-agent debate, and ready-to-send questions.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href="/login"
                className="px-6 py-3 rounded-full bg-white text-[#091520] text-sm font-semibold hover:opacity-90 transition-opacity"
              >
                Open Workbench
              </Link>
              <Link
                href="/"
                className="px-6 py-3 rounded-full border border-white/25 text-sm font-semibold hover:bg-white/10 transition-colors"
              >
                Back to Home
              </Link>
            </div>
          </div>

          <div className="pt-8 border-t border-white/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <Lock className="w-3.5 h-3.5" />
              <span>Lockinn — Quote-Verified Scope &amp; SOW Auditor</span>
            </div>
            <div className="flex items-center gap-5">
              <Link href="/" className="hover:text-white transition-colors">
                Home
              </Link>
              <Link href="/login" className="hover:text-white transition-colors">
                Workbench
              </Link>
              <a
                href="https://github.com/IntellectDaksh/lockinn-TryHackingMe-2026"
                target="_blank"
                rel="noreferrer"
                className="hover:text-white transition-colors"
              >
                GitHub
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
