"use client";

import { useEffect, useState, type MouseEvent } from "react";
import Link from "next/link";
import { ArrowRight, Moon, Sun } from "lucide-react";
import { LogoMark } from "@/components/LogoMark";
import { SkyBackdrop } from "@/components/SkyBackdrop";

const THEME_KEY = "briefready_theme_v1";

export default function HomePage() {
  const [isDark, setIsDark] = useState(false);
  const [specimen, setSpecimen] = useState<"web" | "branding">("web");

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

  return (
    <div className="min-h-screen relative flex flex-col">
      <SkyBackdrop isDark={isDark} />

      {/* Centered Floating Pill Navbar */}
      <header className="sticky top-4 z-30 px-4">
        <div className="max-w-4xl mx-auto rounded-full border border-black/12 dark:border-white/15 bg-white/85 dark:bg-[#0b1322]/85 backdrop-blur-md shadow-lg px-4 h-12 flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <LogoMark size={22} />
            <span className="font-display font-bold text-sm text-[#091520] dark:text-[#f1f5f9]">
              BriefReady
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-5 text-xs font-medium text-[#1c3749] dark:text-[#cbd5e1]">
            <a href="#before-after" className="hover:text-[#091520] dark:hover:text-white transition-colors">
              Before &amp; After
            </a>
            <Link href="/app" className="hover:text-[#091520] dark:hover:text-white transition-colors">
              Live check
            </Link>
          </nav>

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

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-12 pb-16 flex flex-col gap-14">
        {/* Hero */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center min-h-[60vh]">
          <div className="lg:col-span-6 space-y-5">
            <h1 className="font-display text-4xl sm:text-[3.25rem] font-extrabold tracking-[-0.03em] text-[#091520] dark:text-[#f1f5f9] leading-[1.06] text-balance">
              Every client brief, locked before work.
            </h1>
            <p className="text-[15px] text-[#1c3749] dark:text-[#cbd5e1] leading-relaxed max-w-[54ch]">
              Paste a messy client email, WhatsApp thread, PDF, screenshot, or voice dictation. BriefReady anchors confirmed requirements to exact quotes, flags vague buzzwords and missing decisions, and locks a quote-ready SOW.
            </p>

            <div className="flex flex-wrap gap-2 text-xs font-medium text-[#091520] dark:text-[#f1f5f9]">
              <span className="px-3 py-1.5 rounded-full bg-white/80 dark:bg-white/10 border border-black/10 dark:border-white/15">
                Text, Voice, PDF &amp; OCR
              </span>
              <span className="px-3 py-1.5 rounded-full bg-white/80 dark:bg-white/10 border border-black/10 dark:border-white/15">
                5 creative disciplines
              </span>
              <span className="px-3 py-1.5 rounded-full bg-white/80 dark:bg-white/10 border border-black/10 dark:border-white/15">
                SHA-256 SOW lock
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-5 pt-1">
              <Link
                href="/app"
                className="inline-flex items-center gap-2.5 pl-5 pr-2 py-2 rounded-full text-xs font-bold bg-[#67d4f6] hover:bg-[#4bc7f4] text-[#091520] shadow-md transition-colors"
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

          {/* Right: Flat Editorial Redline Specimen (Zero Nested Cards) */}
          <div className="lg:col-span-6">
            <div className="workbench-surface rounded-2xl overflow-hidden shadow-xl">
              <div className="px-5 py-3.5 border-b border-black/10 dark:border-white/12 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setSpecimen("web")}
                    className={`px-2.5 py-1 rounded-md cursor-pointer ${
                      specimen === "web"
                        ? "bg-[#091520] dark:bg-[#38bdf8] text-white dark:text-[#091520]"
                        : "text-[#3d5163] dark:text-[#cbd5e1] hover:text-[#091520] dark:hover:text-white"
                    }`}
                  >
                    Web Brief
                  </button>
                  <button
                    type="button"
                    onClick={() => setSpecimen("branding")}
                    className={`px-2.5 py-1 rounded-md cursor-pointer ${
                      specimen === "branding"
                        ? "bg-[#091520] dark:bg-[#38bdf8] text-white dark:text-[#091520]"
                        : "text-[#3d5163] dark:text-[#cbd5e1] hover:text-[#091520] dark:hover:text-white"
                    }`}
                  >
                    Branding Brief
                  </button>
                </div>
                <span className="text-xs font-semibold text-[#9a5b0c] dark:text-[#fbcf7d]">
                  {specimen === "web" ? "3 blockers caught" : "4 blockers caught"}
                </span>
              </div>

              <div className="p-5 text-[15px] leading-relaxed text-[#091520] dark:text-[#f1f5f9] border-b border-black/10 dark:border-white/12">
                {specimen === "web" ? (
                  <>
                    &ldquo;Build a{" "}
                    <span className="underline decoration-wavy decoration-[#c92a35] underline-offset-4 font-semibold">
                      modern website
                    </span>{" "}
                    <span className="underline decoration-wavy decoration-[#b7741a] underline-offset-4 font-semibold">
                      quickly
                    </span>{" "}
                    with a{" "}
                    <span className="bg-[#0f9a6e]/15 text-[#0b7a57] dark:text-[#34d399] px-1.5 py-0.5 rounded font-semibold">
                      contact form
                    </span>
                    .&rdquo;
                  </>
                ) : (
                  <>
                    &ldquo;Need a{" "}
                    <span className="underline decoration-wavy decoration-[#c92a35] underline-offset-4 font-semibold">
                      bold minimalist logo
                    </span>{" "}
                    for our{" "}
                    <span className="bg-[#0f9a6e]/15 text-[#0b7a57] dark:text-[#34d399] px-1.5 py-0.5 rounded font-semibold">
                      cold-brew coffee brand
                    </span>{" "}
                    that pops{" "}
                    <span className="underline decoration-wavy decoration-[#b7741a] underline-offset-4 font-semibold">
                      ASAP
                    </span>
                    .&rdquo;
                  </>
                )}
              </div>

              <dl className="divide-y divide-black/10 dark:divide-white/10 text-xs">
                <div className="px-5 py-3 flex items-baseline justify-between gap-4">
                  <dt className="font-semibold text-[#0b7a57] dark:text-[#34d399] shrink-0">Confirmed</dt>
                  <dd className="text-[#1c3749] dark:text-[#e2e8f0] text-right">
                    {specimen === "web" ? "Contact form (exact quote)" : "Cold-brew coffee brand logo"}
                  </dd>
                </div>
                <div className="px-5 py-3 flex items-baseline justify-between gap-4">
                  <dt className="font-semibold text-[#c92a35] dark:text-[#fda4af] shrink-0">Missing</dt>
                  <dd className="text-[#1c3749] dark:text-[#e2e8f0] text-right">
                    {specimen === "web"
                      ? "Page count, tech stack, copy owner, target date"
                      : "Print/CMYK formats, dielines, revision cap, deadline"}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        {/* Editorial Before / After Strip (Replaces 3-card icon grid) */}
        <section
          id="before-after"
          className="workbench-surface rounded-2xl grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-black/10 dark:divide-white/12 scroll-mt-20"
        >
          <div className="p-6 sm:p-8 space-y-2.5">
            <h2 className="font-display text-lg font-bold text-[#091520] dark:text-[#f1f5f9]">
              Why normal AI fails on client briefs
            </h2>
            <p className="text-sm text-[#1c3749] dark:text-[#cbd5e1] leading-relaxed">
              Ask a generic chatbot to turn &ldquo;build a modern site quickly&rdquo; into a brief and it silently invents 5 pages, a Next.js stack, and a 2-week timeline. You quote on invented assumptions and eat the scope creep later.
            </p>
          </div>
          <div className="p-6 sm:p-8 space-y-2.5">
            <h2 className="font-display text-lg font-bold text-[#091520] dark:text-[#f1f5f9]">
              What BriefReady locks instead
            </h2>
            <p className="text-sm text-[#1c3749] dark:text-[#cbd5e1] leading-relaxed">
              Every confirmed line is span-verified against the client&apos;s exact words. Unresolved items stay marked Missing until answered via inline lock, client reply diff, or a shareable /intake room—then export straight to SOW PDF, Linear, Jira, or Notion.
            </p>
          </div>
        </section>

        {/* Compact Judge Access Bar */}
        <footer className="rounded-2xl border border-[#e6d598] dark:border-[#334155] bg-[#fffdf2]/95 dark:bg-[#0f172a]/95 px-5 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-[#1c3749] dark:text-[#cbd5e1]">
            <strong className="text-[#091520] dark:text-[#f1f5f9]">Hackathon Judge Access:</strong>{" "}
            <span className="font-mono">judge@briefready.dev</span> /{" "}
            <span className="font-mono">BriefReady2026!</span> — or enter without login.
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-xs font-semibold text-[#0284c7] dark:text-[#38bdf8] hover:underline"
            >
              Sign in
            </Link>
            <Link
              href="/app"
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#091520] dark:bg-[#38bdf8] text-white dark:text-[#091520]"
            >
              Open Workbench &rarr;
            </Link>
          </div>
        </footer>
      </main>
    </div>
  );
}
