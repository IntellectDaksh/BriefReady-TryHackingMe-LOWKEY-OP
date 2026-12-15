"use client";

import { useEffect, useState, type MouseEvent } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  Moon,
  NotebookPen,
  ShieldCheck,
  Sparkles,
  Sun,
} from "lucide-react";
import { LogoMark } from "@/components/LogoMark";
import { SkyBackdrop } from "@/components/SkyBackdrop";

const THEME_KEY = "briefready_theme_v1";

export default function HomePage() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY) === "dark";
      setIsDark(saved);
      document.documentElement.classList.toggle("dark", saved);
    } catch {}
  }, []);

  const toggleTheme = (e: MouseEvent<HTMLButtonElement>, targetDark?: boolean) => {
    const next = targetDark ?? !isDark;
    if (next === isDark) return;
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

  return (
    <div className="min-h-screen relative flex flex-col">
      <SkyBackdrop isDark={isDark} />

      {/* Centered Floating Pill Navbar (AdSnitch style) */}
      <header className="sticky top-4 z-30 px-4">
        <div className="max-w-4xl mx-auto rounded-full border border-black/10 dark:border-white/15 bg-white/85 dark:bg-[#0b1322]/85 backdrop-blur-md shadow-lg px-4 h-12 flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <LogoMark size={22} />
            <span className="font-display font-bold text-sm text-[#091520] dark:text-[#f1f5f9]">
              BriefReady
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-5 text-xs font-medium text-[#3d5163] dark:text-[#cbd5e1]">
            <a href="#problem" className="hover:text-[#091520] dark:hover:text-white transition-colors">
              Problem
            </a>
            <a href="#how-it-works" className="hover:text-[#091520] dark:hover:text-white transition-colors">
              How it works
            </a>
            <Link href="/app" className="hover:text-[#091520] dark:hover:text-white transition-colors">
              Live check
            </Link>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={(e) => toggleTheme(e)}
              aria-label="Toggle Light/Dark theme"
              className="p-1.5 rounded-full border border-black/10 dark:border-white/15 bg-white/70 dark:bg-white/10 text-[#091520] dark:text-[#f1f5f9] cursor-pointer"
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

      {/* Main Hero */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-12 pb-16 flex flex-col gap-16">
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center min-h-[62vh]">
          <div className="lg:col-span-6 space-y-5">
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[#091520] dark:text-[#f1f5f9] leading-[1.08]">
              Every client brief, checked before work.
            </h1>
            <p className="text-sm sm:text-base text-[#1e293b] dark:text-[#cbd5e1] leading-relaxed max-w-xl">
              BriefReady reads messy client chats, threads, PDFs, and screenshots before you quote. It anchors every confirmed requirement to an exact quote, flags vague buzzwords and missing decisions, and locks a verified SOW.
            </p>

            <div className="flex flex-wrap gap-2 text-[11.5px] font-medium">
              <span className="px-3 py-1.5 rounded-full bg-white/75 dark:bg-white/10 border border-black/10 dark:border-white/15 text-[#091520] dark:text-[#f1f5f9]">
                Text, Thread, PDF or OCR
              </span>
              <span className="px-3 py-1.5 rounded-full bg-white/75 dark:bg-white/10 border border-black/10 dark:border-white/15 text-[#091520] dark:text-[#f1f5f9]">
                5 creative disciplines
              </span>
              <span className="px-3 py-1.5 rounded-full bg-white/75 dark:bg-white/10 border border-black/10 dark:border-white/15 text-[#091520] dark:text-[#f1f5f9]">
                SHA-256 SOW &amp; Client Sign-Off
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                href="/app"
                className="inline-flex items-center gap-2.5 pl-4 pr-2 py-2 rounded-full text-xs font-bold bg-[#67d4f6] hover:bg-[#4bc7f4] text-[#091520] shadow-md transition-colors"
              >
                <span>Try a live check</span>
                <span className="w-7 h-7 rounded-full bg-[#091520] text-white inline-flex items-center justify-center">
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </Link>
              <Link
                href="/app"
                className="text-xs font-semibold text-[#091520] dark:text-[#f1f5f9] underline underline-offset-4 hover:opacity-80"
              >
                Open the app
              </Link>
            </div>
          </div>

          {/* Right: Visual Cloud-Card Preview + Judge Demo Notepad */}
          <div className="lg:col-span-6 flex flex-col gap-4 items-center lg:items-end">
            <div className="w-full max-w-md workbench-surface rounded-2xl p-5 space-y-3.5 shadow-xl">
              <div className="flex items-center justify-between text-[11px] font-mono text-[#5a6b7a] dark:text-[#94a3b8]">
                <span>LIVE REDLINE PREVIEW</span>
                <span className="px-2 py-0.5 rounded-full bg-[#b7741a]/15 text-[#9a5b0c] dark:text-[#fbcf7d] font-semibold">
                  3 Risks Caught
                </span>
              </div>
              <div className="rounded-xl bg-white/85 dark:bg-[#0d172a] border border-black/10 dark:border-white/10 p-3.5 text-sm text-[#091520] dark:text-[#f1f5f9] leading-relaxed">
                &ldquo;Build a{" "}
                <span className="underline decoration-wavy decoration-[#c92a35] font-semibold">
                  modern website
                </span>{" "}
                <span className="underline decoration-wavy decoration-[#d97706] font-semibold">
                  quickly
                </span>{" "}
                with a{" "}
                <span className="bg-[#0f9a6e]/15 text-[#0f9a6e] dark:text-[#34d399] px-1 rounded font-semibold">
                  contact form
                </span>
                .&rdquo;
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="rounded-lg bg-[#0f9a6e]/12 border border-[#0f9a6e]/25 p-2.5">
                  <div className="flex items-center gap-1 font-bold text-[#0f9a6e] dark:text-[#34d399]">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Confirmed
                  </div>
                  <div className="text-[#3d5163] dark:text-[#cbd5e1] mt-0.5">Contact form</div>
                </div>
                <div className="rounded-lg bg-[#c92a35]/10 border border-[#c92a35]/25 p-2.5">
                  <div className="flex items-center gap-1 font-bold text-[#c92a35] dark:text-[#fda4af]">
                    <AlertTriangle className="w-3.5 h-3.5" /> Missing
                  </div>
                  <div className="text-[#3d5163] dark:text-[#cbd5e1] mt-0.5">Pages, deadline, copy</div>
                </div>
              </div>
            </div>

            <div className="w-full max-w-md rounded-2xl border border-[#e6d598] dark:border-[#334155] bg-[#fffdf2]/95 dark:bg-[#0f172a]/95 p-4 shadow-md flex items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#091520] dark:text-[#f1f5f9]">
                  <NotebookPen className="w-3.5 h-3.5 text-[#b7741a] dark:text-[#fbcf7d]" />
                  Hackathon Judge Notepad
                </div>
                <div className="font-mono text-[11px] text-[#4a5d6e] dark:text-[#cbd5e1]">
                  judge@briefready.dev &bull; BriefReady2026!
                </div>
              </div>
              <Link
                href="/app"
                className="shrink-0 px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-[#091520] dark:bg-[#38bdf8] text-white dark:text-[#091520]"
              >
                Enter App &rarr;
              </Link>
            </div>
          </div>
        </section>

        {/* Problem & How it works */}
        <section id="problem" className="grid grid-cols-1 md:grid-cols-3 gap-4 scroll-mt-20">
          <div className="workbench-surface rounded-2xl p-5 space-y-2">
            <Sparkles className="w-4 h-4 text-[#0284c7] dark:text-[#38bdf8]" />
            <h2 className="font-display font-bold text-sm text-[#091520] dark:text-[#f1f5f9]">
              Zero Silent Invention
            </h2>
            <p className="text-xs text-[#3d5163] dark:text-[#cbd5e1] leading-relaxed">
              Generic AI guesses page counts, stacks, and deadlines. BriefReady anchors every confirmed item to an exact character span or marks it Missing.
            </p>
          </div>
          <div id="how-it-works" className="workbench-surface rounded-2xl p-5 space-y-2 scroll-mt-20">
            <ShieldCheck className="w-4 h-4 text-[#0f9a6e] dark:text-[#34d399]" />
            <h2 className="font-display font-bold text-sm text-[#091520] dark:text-[#f1f5f9]">
              Closed-Loop Client Intake
            </h2>
            <p className="text-xs text-[#3d5163] dark:text-[#cbd5e1] leading-relaxed">
              Share a read-only /intake link or paste client WhatsApp/email replies to diff newly resolved blockers and lock SOW v1 with SHA-256 proof.
            </p>
          </div>
          <div className="workbench-surface rounded-2xl p-5 space-y-2">
            <FileCheck2 className="w-4 h-4 text-[#b7741a] dark:text-[#fbcf7d]" />
            <h2 className="font-display font-bold text-sm text-[#091520] dark:text-[#f1f5f9]">
              Ready for Execution
            </h2>
            <p className="text-xs text-[#3d5163] dark:text-[#cbd5e1] leading-relaxed">
              Export calibrated quotes, 40/30/30 milestones, Acceptance Criteria, Out-of-Scope Shields, SOW PDFs, Linear JSON, Jira CSV, and Notion specs.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
