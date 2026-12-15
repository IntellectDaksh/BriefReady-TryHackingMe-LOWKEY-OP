"use client";

import { useEffect, useState, type MouseEvent } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, FileCheck2, Mic, Moon, ShieldCheck, Sun } from "lucide-react";
import { LogoMark } from "@/components/LogoMark";
import { SkyBackdrop } from "@/components/SkyBackdrop";

const THEME_KEY = "briefready_theme_v1";

const SPECIMENS = {
  web: {
    label: "Web Brief",
    blockers: "3 blockers caught",
    quoteBefore: "Build a ",
    bad1: "modern website",
    mid: " ",
    bad2: "quickly",
    after: " with a ",
    good: "contact form",
    end: ".",
    confirmed: "Contact form (exact quote)",
    missing: "Page count, tech stack, copy owner, target date",
  },
  branding: {
    label: "Branding Brief",
    blockers: "4 blockers caught",
    quoteBefore: "Need a ",
    bad1: "bold minimalist logo",
    mid: " for our ",
    bad2: "cold-brew coffee brand",
    after: " ",
    good: "packaging design",
    end: " ASAP.",
    confirmed: "Packaging design (exact quote)",
    missing: "CMYK/SVG formats, dielines, revision cap, deadline",
  },
  video: {
    label: "Video Brief",
    blockers: "4 blockers caught",
    quoteBefore: "Edit a ",
    bad1: "punchy viral reel",
    mid: " for Instagram ",
    bad2: "by next week",
    after: " — ",
    good: "30 seconds",
    end: ".",
    confirmed: "30 seconds runtime (exact quote)",
    missing: "9:16 aspect ratio, raw footage owner, SFX/music, exact date",
  },
} as const;

export default function HomePage() {
  const [isDark, setIsDark] = useState(false);
  const [specimen, setSpecimen] = useState<"web" | "branding" | "video">("web");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY) === "dark";
      setIsDark(saved);
      document.documentElement.classList.toggle("dark", saved);
    } catch {}
  }, []);

  const toggleTheme = (e: MouseEvent<HTMLButtonElement>) => {
    const next = !isDark;
    const rect = e.currentTarget.getBoundingClientRect();
    document.documentElement.style.setProperty("--theme-x", `${Math.round(rect.left + rect.width / 2)}px`);
    document.documentElement.style.setProperty("--theme-y", `${Math.round(rect.top + rect.height / 2)}px`);

    const applyTheme = () => {
      setIsDark(next);
      document.documentElement.classList.toggle("dark", next);
      try {
        localStorage.setItem(THEME_KEY, next ? "dark" : "light");
      } catch {}
    };

    const docWithTransition = document as Document & { startViewTransition?: (cb: () => void) => void };
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!prefersReduced && typeof docWithTransition.startViewTransition === "function") {
      docWithTransition.startViewTransition(applyTheme);
    } else {
      applyTheme();
    }
  };

  const active = SPECIMENS[specimen];

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden relative flex flex-col justify-between">
      <SkyBackdrop isDark={isDark} />

      {/* Centered Floating Pill Navbar */}
      <header className="pt-4 px-4 z-30 shrink-0">
        <div className="max-w-5xl mx-auto rounded-full border border-black/12 dark:border-white/15 bg-white/85 dark:bg-[#0b1322]/85 backdrop-blur-md shadow-lg px-4 h-12 flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <LogoMark size={22} />
            <span className="font-display font-bold text-sm text-[#091520] dark:text-[#f1f5f9]">
              Lockin
            </span>
          </Link>

          <div className="hidden sm:flex items-center gap-2 text-xs text-[#3d5163] dark:text-[#cbd5e1] font-mono">
            <span>Demo:</span>
            <span>judge@lockin.dev</span>
            <span>&bull;</span>
            <span>Lockin2026!</span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle Light/Dark theme"
              className="p-1.5 rounded-full border border-black/12 dark:border-white/15 bg-white/80 dark:bg-white/10 text-[#091520] dark:text-[#f1f5f9] cursor-pointer"
            >
              {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>
            <Link
              href="/login"
              className="whitespace-nowrap px-4 py-1.5 rounded-full text-xs font-semibold bg-[#091520] dark:bg-[#38bdf8] text-white dark:text-[#091520] hover:opacity-90 transition-opacity"
            >
              Sign in / Sign up
            </Link>
          </div>
        </div>
      </header>

      {/* Main Single-Viewport Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-4 flex flex-col justify-evenly gap-4 min-h-0">
        {/* Hero Split */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-4">
            <h1 className="font-display text-4xl sm:text-[3.25rem] font-extrabold tracking-[-0.03em] text-[#091520] dark:text-[#f1f5f9] leading-[1.05]">
              Got a vague client brief?
            </h1>
            <p className="text-base text-[#1c3749] dark:text-[#cbd5e1] leading-relaxed max-w-[46ch]">
              Lockin separates confirmed scope from missing details before you quote or start work.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/app"
                className="inline-flex items-center gap-2.5 pl-5 pr-2 py-2 rounded-full text-xs font-bold bg-[#67d4f6] hover:bg-[#4bc7f4] text-[#091520] shadow-md transition-colors"
              >
                <span>Try Now</span>
                <span className="w-7 h-7 rounded-full bg-[#091520] text-white inline-flex items-center justify-center">
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </Link>
              <Link
                href="/login"
                className="px-4 py-2.5 rounded-full text-xs font-semibold bg-white/85 dark:bg-white/10 text-[#091520] dark:text-[#f1f5f9] border border-black/12 dark:border-white/15 hover:bg-white dark:hover:bg-white/15 transition-colors"
              >
                Sign in / Sign up
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-5 pt-2 text-xs font-semibold text-[#091520] dark:text-[#e2e8f0]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#0f9a6e] dark:text-[#34d399]" />
                221/221 Verified Cases
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#0f9a6e] dark:text-[#34d399]" />
                5 Creative Disciplines
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#0f9a6e] dark:text-[#34d399]" />
                SHA-256 SOW Lock
              </span>
            </div>
          </div>

          {/* Right: Interactive 3-Discipline Redline Specimen */}
          <div className="lg:col-span-6">
            <div className="workbench-surface rounded-2xl overflow-hidden shadow-xl">
              <div className="px-4 py-2.5 border-b border-black/10 dark:border-white/12 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1 text-xs font-semibold">
                  {(["web", "branding", "video"] as const).map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSpecimen(key)}
                      className={`px-2.5 py-1 rounded-md cursor-pointer ${
                        specimen === key
                          ? "bg-[#091520] dark:bg-[#38bdf8] text-white dark:text-[#091520]"
                          : "text-[#3d5163] dark:text-[#cbd5e1]"
                      }`}
                    >
                      {SPECIMENS[key].label}
                    </button>
                  ))}
                </div>
                <span className="text-xs font-semibold text-[#9a5b0c] dark:text-[#fbcf7d]">
                  {active.blockers}
                </span>
              </div>

              <div className="p-4 text-[14.5px] leading-relaxed text-[#091520] dark:text-[#f1f5f9] border-b border-black/10 dark:border-white/12">
                &ldquo;{active.quoteBefore}
                <span className="underline decoration-wavy decoration-[#c92a35] underline-offset-4 font-semibold">
                  {active.bad1}
                </span>
                {active.mid}
                <span className="underline decoration-wavy decoration-[#b7741a] underline-offset-4 font-semibold">
                  {active.bad2}
                </span>
                {active.after}
                <span className="bg-[#0f9a6e]/15 text-[#0b7a57] dark:text-[#34d399] px-1.5 py-0.5 rounded font-semibold">
                  {active.good}
                </span>
                {active.end}&rdquo;
              </div>

              <dl className="divide-y divide-black/10 dark:divide-white/10 text-xs">
                <div className="px-4 py-2.5 flex items-baseline justify-between gap-4">
                  <dt className="font-semibold text-[#0b7a57] dark:text-[#34d399] shrink-0">Confirmed</dt>
                  <dd className="text-[#1c3749] dark:text-[#e2e8f0] text-right">{active.confirmed}</dd>
                </div>
                <div className="px-4 py-2.5 flex items-baseline justify-between gap-4">
                  <dt className="font-semibold text-[#c92a35] dark:text-[#fda4af] shrink-0">Missing</dt>
                  <dd className="text-[#1c3749] dark:text-[#e2e8f0] text-right">{active.missing}</dd>
                </div>
              </dl>

              <div className="px-4 py-2.5 bg-black/[0.03] dark:bg-white/[0.04] border-t border-black/10 dark:border-white/10 flex items-center justify-between text-xs">
                <span className="text-[#3d5163] dark:text-[#cbd5e1]">
                  Test this brief in the live workbench
                </span>
                <Link
                  href="/app"
                  className="font-semibold text-[#0284c7] dark:text-[#38bdf8] hover:underline"
                >
                  Open in Lockin &rarr;
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 3-Pillar Value Grid */}
        <section className="workbench-surface rounded-2xl grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-black/10 dark:divide-white/12 shrink-0">
          <div className="p-4 sm:p-5 space-y-1.5">
            <div className="flex items-center gap-2 font-display text-sm font-bold text-[#091520] dark:text-[#f1f5f9]">
              <Mic className="w-4 h-4 text-[#0284c7] dark:text-[#38bdf8]" />
              <span>Multi-Modal Ingest</span>
            </div>
            <p className="text-xs text-[#1c3749] dark:text-[#cbd5e1] leading-relaxed">
              Paste raw chats, WhatsApp threads, PDFs, screenshots (OCR), or dictate live via Voice Mic with Hinglish cleanup.
            </p>
          </div>
          <div className="p-4 sm:p-5 space-y-1.5">
            <div className="flex items-center gap-2 font-display text-sm font-bold text-[#091520] dark:text-[#f1f5f9]">
              <ShieldCheck className="w-4 h-4 text-[#0f9a6e] dark:text-[#34d399]" />
              <span>Zero Silent Invention</span>
            </div>
            <p className="text-xs text-[#1c3749] dark:text-[#cbd5e1] leading-relaxed">
              Every confirmed item links to an exact quote span. Vague buzzwords and missing specs stay flagged until resolved.
            </p>
          </div>
          <div className="p-4 sm:p-5 space-y-1.5">
            <div className="flex items-center gap-2 font-display text-sm font-bold text-[#091520] dark:text-[#f1f5f9]">
              <FileCheck2 className="w-4 h-4 text-[#b7741a] dark:text-[#fbcf7d]" />
              <span>Instant Execution Handoff</span>
            </div>
            <p className="text-xs text-[#1c3749] dark:text-[#cbd5e1] leading-relaxed">
              Export calibrated quotes, 40/30/30 milestones, SHA-256 signed SOW PDFs, Linear JSON, Jira CSV, and Notion specs.
            </p>
          </div>
        </section>

        {/* Bottom Capability Strip */}
        <footer className="workbench-surface rounded-xl px-5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-[#1c3749] dark:text-[#cbd5e1] shrink-0">
          <span>
            <strong className="text-[#091520] dark:text-[#f1f5f9]">Disciplines:</strong> Web &amp; App &bull; Branding &bull; Video &amp; Motion &bull; Copywriting &bull; General
          </span>
          <span>
            <strong className="text-[#091520] dark:text-[#f1f5f9]">Exports:</strong> SOW PDF &bull; Linear &bull; Jira &bull; Notion &bull; Contract Packet
          </span>
        </footer>
      </main>
    </div>
  );
}
