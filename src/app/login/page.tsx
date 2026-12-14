"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, Copy, NotebookPen } from "lucide-react";
import { AuthFormCard } from "@/components/AuthFormCard";
import { LogoMark } from "@/components/LogoMark";
import { SkyBackdrop } from "@/components/SkyBackdrop";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [copiedDemo, setCopiedDemo] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    try {
      const dark = localStorage.getItem("briefready_theme_v1") === "dark";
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

  const copyDemoCreds = async () => {
    await navigator.clipboard.writeText("Email: judge@briefready.dev\nPass: BriefReady2026!");
    setCopiedDemo(true);
    setTimeout(() => setCopiedDemo(false), 1800);
  };

  return (
    <div className="min-h-screen relative flex flex-col">
      <SkyBackdrop isDark={isDark} />

      <header className="sticky top-0 z-20 border-b border-black/10 dark:border-white/10 bg-white/75 dark:bg-[#070d16]/75 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <LogoMark size={24} />
            <span className="font-display font-bold text-base text-[#091520] dark:text-[#f1f5f9]">
              BriefReady
            </span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-black/5 dark:bg-white/10 text-[#091520] dark:text-[#f1f5f9] hover:bg-black/10 dark:hover:bg-white/15"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Workbench
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* Sign In Card */}
        <section className="md:col-span-7 workbench-surface rounded-2xl p-6 sm:p-8 space-y-5">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-[#0284c7] dark:text-[#38bdf8] font-semibold">
              Team LOWKEY OP • Cloud Sync
            </span>
            <h1 className="font-display text-2xl font-bold text-[#091520] dark:text-[#f1f5f9] mt-1">
              Sign in to BriefReady
            </h1>
            <p className="text-xs text-[#4a5d6e] dark:text-[#cbd5e1] mt-1 leading-relaxed">
              Sync project rooms, SHA-256 client sign-offs, and calibrated effort rates across devices.
            </p>
          </div>

          <AuthFormCard
            userEmail={userEmail}
            onAuthChange={(email) => setUserEmail(email)}
            onSuccess={() => router.push("/")}
            onEnterDemo={() => router.push("/")}
          />
        </section>

        {/* Hackathon Judge Notepad */}
        <aside className="md:col-span-5 rounded-2xl border border-[#e6d598] dark:border-[#334155] bg-[#fffdf2] dark:bg-[#0f172a] shadow-xl p-6 space-y-4 relative overflow-hidden">
          <div className="flex items-center justify-between border-b border-dashed border-[#d8c47a] dark:border-white/15 pb-3">
            <div className="flex items-center gap-2">
              <NotebookPen className="w-4 h-4 text-[#b7741a] dark:text-[#fbcf7d]" />
              <span className="font-display font-bold text-sm text-[#091520] dark:text-[#f1f5f9]">
                Judge Quick-Access Notepad
              </span>
            </div>
            <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#b7741a]/15 text-[#9a5b0c] dark:text-[#fbcf7d]">
              Hackathon
            </span>
          </div>

          <div className="space-y-2.5 text-xs text-[#3d5163] dark:text-[#cbd5e1] font-mono">
            <div className="p-3 rounded-xl bg-white/80 dark:bg-white/5 border border-[#e6d598]/70 dark:border-white/10 space-y-1">
              <div className="text-[10.5px] uppercase tracking-wider text-[#7c5815] dark:text-[#fbcf7d] font-bold">
                Instant Demo Access
              </div>
              <div>Email: judge@briefready.dev</div>
              <div>Pass: BriefReady2026!</div>
              <button
                type="button"
                onClick={copyDemoCreds}
                className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-md bg-[#091520] dark:bg-[#38bdf8] text-white dark:text-[#091520] cursor-pointer"
              >
                {copiedDemo ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                {copiedDemo ? "Copied" : "Copy Demo Creds"}
              </button>
            </div>

            <div className="space-y-1.5 pt-1 text-[11.5px] font-sans leading-relaxed">
              <div className="font-semibold text-[#091520] dark:text-[#f1f5f9]">
                30-Second Judge Flow:
              </div>
              <p>1. Open Workbench (no login wall) &amp; pick any of 4 presets.</p>
              <p>2. Click redlined spans, edit blockers, or test Client Reply Diff.</p>
              <p>3. Lock SOW v1 (SHA-256) or export PDF / Linear / Jira / Notion.</p>
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}
