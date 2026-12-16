"use client";

import { useEffect, useState, type MouseEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, Copy, Moon, NotebookPen, Sun } from "lucide-react";
import { AuthFormCard } from "@/components/AuthFormCard";
import { LogoMark } from "@/components/LogoMark";
import { SkyBackdrop } from "@/components/SkyBackdrop";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

const THEME_KEY = "lockin_theme";

export default function LoginPage() {
  const router = useRouter();
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [copiedDemo, setCopiedDemo] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    try {
      const dark =
        (localStorage.getItem(THEME_KEY) ??
          localStorage.getItem("briefready_theme_v1") ??
          localStorage.getItem("theme")) === "dark";
      setIsDark(dark);
      document.documentElement.classList.toggle("dark", dark);
    } catch {}
    const sb = getSupabaseBrowserClient();
    if (sb) {
      void sb.auth.getUser().then(({ data }) => {
        if (data.user) setUserEmail(data.user.email ?? null);
      });
    }
  }, []);

  const toggleTheme = (e: MouseEvent<HTMLButtonElement>) => {
    const next = !isDark;
    const rect = e.currentTarget.getBoundingClientRect();
    document.documentElement.style.setProperty("--theme-x", `${Math.round(rect.left + rect.width / 2)}px`);
    document.documentElement.style.setProperty("--theme-y", `${Math.round(rect.top + rect.height / 2)}px`);
    const apply = () => {
      setIsDark(next);
      document.documentElement.classList.toggle("dark", next);
      try {
        localStorage.setItem(THEME_KEY, next ? "dark" : "light");
      } catch {}
    };
    const doc = document as Document & { startViewTransition?: (cb: () => void) => void };
    if (typeof doc.startViewTransition === "function") doc.startViewTransition(apply);
    else apply();
  };

  const copyDemoCreds = async () => {
    await navigator.clipboard.writeText("Email: judge@Lockin.dev\nPass: Lockin2026!");
    setCopiedDemo(true);
    setTimeout(() => setCopiedDemo(false), 1800);
  };

  return (
    <div className="min-h-screen relative flex flex-col items-center justify-center px-4 py-10">
      <SkyBackdrop isDark={isDark} />

      <div className="fixed top-4 right-4 z-20 flex items-center gap-2">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle Light/Dark theme"
          className="p-2 rounded-full border border-black/10 dark:border-white/15 bg-white/80 dark:bg-[#0b1322]/80 backdrop-blur-md text-[#091520] dark:text-[#f1f5f9] cursor-pointer"
        >
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-full border border-black/10 dark:border-white/15 bg-white/80 dark:bg-[#0b1322]/80 backdrop-blur-md text-[#091520] dark:text-[#f1f5f9]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Home
        </Link>
      </div>

      <div className="w-full max-w-[430px] space-y-4">
        {/* Brand above card (AdSnitch style) */}
        <Link href="/" className="inline-flex items-center gap-2 px-1">
          <LogoMark size={24} />
          <span className="font-display font-bold text-base text-[#091520] dark:text-[#f1f5f9]">
            Lockin
          </span>
        </Link>

        {/* Centered Frosted Sign-In Card */}
        <section className="workbench-surface rounded-2xl p-6 sm:p-7 space-y-4 shadow-2xl">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#091520] dark:text-[#f1f5f9]">
              Sign in
            </h1>
            <p className="text-xs text-[#3d5163] dark:text-[#cbd5e1] mt-1 leading-relaxed">
              Lockin checks client requests before work begins: confirmed specs are quote-anchored, risks are flagged, and SOWs lock with SHA-256.
            </p>
          </div>

          <AuthFormCard
            userEmail={userEmail}
            onAuthChange={(email) => setUserEmail(email)}
            onSuccess={() => router.push("/app")}
            onEnterDemo={() => {
              try {
                sessionStorage.setItem("lockin_judge_demo", "1");
              } catch {}
              router.push("/app");
            }}
          />
        </section>

        {/* Compact Hackathon Judge Notepad below card */}
        <aside className="rounded-2xl border border-[#e6d598] dark:border-[#334155] bg-[#fffdf2]/95 dark:bg-[#0f172a]/95 p-4 shadow-md flex items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#091520] dark:text-[#f1f5f9]">
              <NotebookPen className="w-3.5 h-3.5 text-[#b7741a] dark:text-[#fbcf7d]" />
              Hackathon Judge Notepad
            </div>
            <div className="font-mono text-[11px] text-[#4a5d6e] dark:text-[#cbd5e1]">
              judge@Lockin.dev &bull; Lockin2026!
            </div>
          </div>
          <button
            type="button"
            onClick={copyDemoCreds}
            className="shrink-0 inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1.5 rounded-lg bg-[#091520] dark:bg-[#38bdf8] text-white dark:text-[#091520] cursor-pointer"
          >
            {copiedDemo ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
            {copiedDemo ? "Copied" : "Copy"}
          </button>
        </aside>
      </div>
    </div>
  );
}
