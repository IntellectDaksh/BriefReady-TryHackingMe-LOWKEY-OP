"use client";

import { useEffect, useState, type MouseEvent } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  FileDown,
  FileText,
  Film,
  Globe,
  HelpCircle,
  Image as ImageIcon,
  Link2,
  Moon,
  NotebookPen,
  Palette,
  PenTool,
  Plus,
  Redo2,
  RotateCcw,
  ShieldCheck,
  Sliders,
  Sparkles,
  Sun,
  Undo2,
  Upload,
  User,
} from "lucide-react";
import { AuthModal } from "@/components/AuthModal";
import { BriefEditorPane } from "@/components/BriefEditorPane";
import { LogoMark } from "@/components/LogoMark";
import { PrintableSow } from "@/components/PrintableSow";
import { QuestionsAndMergeSection } from "@/components/QuestionsAndMergeSection";
import { RedlineSourcePane } from "@/components/RedlineSourcePane";
import { ScopeReadinessPanel } from "@/components/ScopeReadinessPanel";
import { SkyBackdrop } from "@/components/SkyBackdrop";
import { StudioRulesModal } from "@/components/StudioRulesModal";
import { runDeterministicAudit } from "@/lib/briefready/deterministicEngine";
import { estimateEffort } from "@/lib/briefready/effortEstimator";
import { downloadSowPdf } from "@/lib/briefready/exportSowPdf";
import { extractTextFromFile } from "@/lib/briefready/fileExtractors";
import { buildIntakeUrl } from "@/lib/briefready/intakeCodec";
import { mergeClientReply } from "@/lib/briefready/replyDiff";
import { buildQuoteAndMilestones } from "@/lib/briefready/scopeShield";
import {
  DEFAULT_STUDIO_PROFILE,
  scanCustomLexicon,
  type StudioProfile,
} from "@/lib/briefready/studioProfile";
import { parseMessageThread, type ParsedThread } from "@/lib/briefready/threadParser";
import { cleanVoiceOrHinglish } from "@/lib/briefready/transcriptCleaner";
import { DISCIPLINE_LABELS, type AuditResult, type CreativeDiscipline } from "@/lib/briefready/types";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

const DISCIPLINE_ICON: Record<CreativeDiscipline, typeof Globe> = {
  web: Globe,
  branding: Palette,
  video: Film,
  copywriting: PenTool,
  general: Sparkles,
};

const SAMPLE_PRESETS = [
  {
    label: "Marketing Website",
    text: "Hi, I need a website which has a very new age techy graphic which is basically for a marketing agency so a user should be able to see the different services offered like print tv radio magazine digital ott etc. all these features should have their own page with their relative graphics. Make it user friendly and fun and immersive for the user.",
  },
  {
    label: "Brand Logo & Packaging",
    text: "Hey! Looking for a bold minimalist logo and packaging design for our cold-brew coffee brand. Needs to pop on shelves, maybe a few social media templates too. Need it ASAP.",
  },
  {
    label: "Promo Video / Reel",
    text: "Can you edit a punchy cinematic promo video for our fitness app launch? Should have energetic captions and feel viral, around 30 seconds or so, by next week if possible.",
  },
  {
    label: "Copywriting / Content",
    text: "We need engaging copywriting for our SaaS landing page and some LinkedIn posts to sound professional and high-converting. Budget is $1,200.",
  },
  {
    label: "WhatsApp Thread",
    text: "[10:12] Client: Hi, we need a modern bakery website with a blog and online ordering.\n[10:18] Client: Actually skip the blog, instead add table booking by Friday.",
  },
];

interface ClientSession {
  id: string;
  label: string;
  rawText: string;
  audit: AuditResult | null;
}

const THEME_KEY = "briefready_theme";

export default function HomePage() {
  const [rawText, setRawText] = useState(SAMPLE_PRESETS[0].text);
  const [inputMode, setInputMode] = useState<"text" | "pdf" | "ocr">("text");
  const [extractStatus, setExtractStatus] = useState<string | null>(null);
  const [audit, setAudit] = useState<AuditResult | null>(() =>
    runDeterministicAudit(SAMPLE_PRESETS[0].text)
  );
  const [sessions, setSessions] = useState<ClientSession[]>(() => [
    {
      id: "sess-1",
      label: "Client 1",
      rawText: SAMPLE_PRESETS[0].text,
      audit: runDeterministicAudit(SAMPLE_PRESETS[0].text),
    },
  ]);
  const [activeSessionId, setActiveSessionId] = useState("sess-1");
  const [undoStack, setUndoStack] = useState<AuditResult[]>([]);
  const [redoStack, setRedoStack] = useState<AuditResult[]>([]);
  const [cleanupNotes, setCleanupNotes] = useState<string[]>([]);
  const [showTour, setShowTour] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeItemId, setActiveItemId] = useState<string | null>(null);
  const [isDark, setIsDark] = useState(false);
  const [threadInfo, setThreadInfo] = useState<ParsedThread | null>(null);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [showFloatingNav, setShowFloatingNav] = useState(false);
  const [exportToast, setExportToast] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showStudioModal, setShowStudioModal] = useState(false);
  const [studioProfile, setStudioProfile] = useState<StudioProfile>(DEFAULT_STUDIO_PROFILE);
  const [roomSlug, setRoomSlug] = useState<string | null>(null);
  const [lockedHash, setLockedHash] = useState<string | null>(null);

  useEffect(() => {
    const onScroll = () => setShowFloatingNav(window.scrollY > 260);
    const onSowExported = () => {
      setExportToast(true);
      setTimeout(() => setExportToast(false), 4200);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("briefready:sow-exported", onSowExported);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("briefready:sow-exported", onSowExported);
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.removeItem("briefready_last_audit_v1");
      localStorage.removeItem("briefready_last_audit_v2");
      const savedTheme = localStorage.getItem(THEME_KEY);
      if (savedTheme === "dark") {
        setIsDark(true);
        document.documentElement.classList.add("dark");
      }
      const replyParam = new URLSearchParams(window.location.search).get("reply");
      if (replyParam) {
        setAudit((prev) => (prev ? mergeClientReply(prev, replyParam).updated : prev));
      }
      const savedStudio = localStorage.getItem("briefready_studio_profile_v1");
      if (savedStudio) setStudioProfile(JSON.parse(savedStudio) as StudioProfile);
      let anonToken = localStorage.getItem("briefready_anon_token");
      if (!anonToken) {
        anonToken = `anon-${Math.random().toString(36).slice(2, 10)}`;
        localStorage.setItem("briefready_anon_token", anonToken);
      }
      const sb = getSupabaseBrowserClient();
      if (sb) {
        void sb.auth.getUser().then(({ data }) => {
          if (data.user) {
            setUserEmail(data.user.email ?? null);
            setUserId(data.user.id);
          }
        });
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleTheme = (e: MouseEvent<HTMLButtonElement>, targetDark?: boolean) => {
    const next = targetDark ?? !isDark;
    if (next === isDark) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = `${Math.round(rect.left + rect.width / 2)}px`;
    const y = `${Math.round(rect.top + rect.height / 2)}px`;
    document.documentElement.style.setProperty("--theme-x", x);
    document.documentElement.style.setProperty("--theme-y", y);

    const applyTheme = () => {
      setIsDark(next);
      document.documentElement.classList.toggle("dark", next);
      try {
        localStorage.setItem(THEME_KEY, next ? "dark" : "light");
      } catch {
        // Ignore storage errors
      }
    };

    const docWithTransition = document as Document & {
      startViewTransition?: (cb: () => void) => void;
    };
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!prefersReduced && typeof docWithTransition.startViewTransition === "function") {
      docWithTransition.startViewTransition(applyTheme);
    } else {
      applyTheme();
    }
  };

  const updateAuditWithHistory = (next: AuditResult | null) => {
    if (audit && next) {
      setUndoStack((prev) => [...prev.slice(-14), audit]);
      setRedoStack([]);
    }
    setAudit(next);
    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSessionId
          ? {
              ...s,
              rawText: next?.rawText ?? rawText,
              audit: next,
              label:
                next?.projectGoal.split("—")[0]?.trim().slice(0, 18) || s.label,
            }
          : s
      )
    );
  };

  const handleUndo = () => {
    if (undoStack.length === 0 || !audit) return;
    const prev = undoStack[undoStack.length - 1];
    setUndoStack((s) => s.slice(0, -1));
    setRedoStack((r) => [...r, audit]);
    setAudit(prev);
    setRawText(prev.rawText);
  };

  const handleRedo = () => {
    if (redoStack.length === 0 || !audit) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((r) => r.slice(0, -1));
    setUndoStack((u) => [...u, audit]);
    setAudit(next);
    setRawText(next.rawText);
  };

  const switchSession = (id: string) => {
    const target = sessions.find((s) => s.id === id);
    if (!target) return;
    setActiveSessionId(id);
    setRawText(target.rawText);
    setAudit(target.audit);
    setUndoStack([]);
    setRedoStack([]);
    setActiveItemId(null);
  };

  const addSession = () => {
    if (sessions.length >= 5) return;
    const id = `sess-${Date.now()}`;
    const nextSess: ClientSession = {
      id,
      label: `Client ${sessions.length + 1}`,
      rawText: "",
      audit: null,
    };
    setSessions((prev) => [...prev, nextSess]);
    setActiveSessionId(id);
    setRawText("");
    setAudit(null);
    setUndoStack([]);
    setRedoStack([]);
  };

  const runAudit = async (inputText: string, discipline?: CreativeDiscipline) => {
    const trimmed = inputText.trim();
    if (trimmed.length < 3) {
      setError("Paste a project request or upload a PDF/screenshot (at least 3 characters).");
      return;
    }
    setLoading(true);
    setError(null);
    setActiveItemId(null);

    const { cleaned, notes } = cleanVoiceOrHinglish(trimmed);
    setCleanupNotes(notes);
    const parsedThread = parseMessageThread(cleaned);
    setThreadInfo(parsedThread.isThread ? parsedThread : null);
    const auditInput = parsedThread.isThread ? parsedThread.effectiveText : cleaned;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);

    try {
      const res = await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rawText: auditInput, discipline }),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Audit failed.");
      } else {
        const audited = data as AuditResult;
        const customHits = scanCustomLexicon(
          audited.rawText,
          studioProfile.customLexicon,
          audited.items
        );
        const mergedAudit: AuditResult =
          customHits.length > 0
            ? {
                ...audited,
                items: [...audited.items, ...customHits],
                summary: {
                  ...audited.summary,
                  unclearCount: audited.summary.unclearCount + customHits.length,
                },
              }
            : audited;
        updateAuditWithHistory(mergedAudit);
        setLockedHash(null);

        const ownerToken =
          (typeof window !== "undefined" && localStorage.getItem("briefready_anon_token")) ||
          "anon-local";
        void fetch("/api/rooms", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            slug: roomSlug ?? undefined,
            ownerId: userId,
            ownerToken,
            title: mergedAudit.projectGoal.slice(0, 80) || "Untitled Brief",
            discipline: mergedAudit.discipline,
            rawRequest: mergedAudit.rawText,
            audit: mergedAudit,
            hourlyRate: studioProfile.defaultHourlyRate,
          }),
        })
          .then((r) => (r.ok ? r.json() : null))
          .then((roomRes) => {
            if (roomRes?.slug) setRoomSlug(roomRes.slug);
          })
          .catch(() => {});
      }
    } catch (err) {
      clearTimeout(timeoutId);
      setError(
        err instanceof Error && err.name === "AbortError"
          ? "Audit request timed out. Please retry."
          : "Network error while auditing request."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSaveStudioProfile = (
    next: StudioProfile,
    actualEntry?: {
      discipline: CreativeDiscipline;
      estimatedHours: number;
      actualHours: number;
      multiplierUsed: number;
    }
  ) => {
    setStudioProfile(next);
    try {
      localStorage.setItem("briefready_studio_profile_v1", JSON.stringify(next));
    } catch {}
    const anonToken =
      (typeof window !== "undefined" && localStorage.getItem("briefready_anon_token")) || "anon-local";
    const profileKey = userId ? `user:${userId}` : `anon:${anonToken}`;
    void fetch("/api/studio", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        profileKey,
        ownerId: userId,
        defaultHourlyRate: next.defaultHourlyRate,
        customLexicon: next.customLexicon,
        customExclusions: next.customExclusions,
        actualEntry,
      }),
    }).catch(() => {});
  };

  const handleLockSow = async () => {
    if (!audit) return;
    try {
      const res = await fetch(`/api/rooms/${encodeURIComponent(roomSlug || "local")}/signoff`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "lock_sow",
          lockedBy: userEmail || "Freelancer",
          sowPayload: audit,
        }),
      });
      const data = await res.json();
      if (data?.contentHash) setLockedHash(data.contentHash);
    } catch {}
  };

  const handleFileUpload = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setExtractStatus("Reading file...");
    try {
      const text = await extractTextFromFile(file, setExtractStatus);
      setRawText(text);
      setExtractStatus(null);
      setInputMode("text");
      await runAudit(text);
    } catch (err) {
      setExtractStatus(null);
      setError(err instanceof Error ? err.message : "Could not extract text from file.");
    }
  };

  return (
    <>
      <div className="no-print relative min-h-screen flex flex-col">
        <SkyBackdrop isDark={isDark} />

        <header
          className={`sticky top-0 z-20 border-b backdrop-blur-md transition-colors ${
            isDark
              ? "border-white/10 bg-[#070d16]/75"
              : "border-[rgba(28,55,73,0.12)] bg-white/75"
          }`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 shrink-0">
              <LogoMark size={25} />
              <div className="flex items-baseline gap-2 whitespace-nowrap">
                <span className="font-display font-bold text-base tracking-tight text-[#091520]">
                  BriefReady
                </span>
                <span className="hidden xl:inline text-xs text-[#4a5d6e]">
                  Scope-Lock Redliner
                </span>
              </div>
            </div>

            {audit && (
              <nav aria-label="Workspace sections" className="hidden lg:flex items-center gap-1 text-xs font-medium shrink-0">
                {[
                  { href: "#source-pane", label: "Source" },
                  { href: "#brief-pane", label: "Draft Brief" },
                  { href: "#questions-pane", label: `Questions (${audit.questions.length})` },
                ].map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    className="whitespace-nowrap px-2.5 py-1.5 rounded-md text-[#1c3749] hover:text-[#091520] hover:bg-black/5 btn-ease"
                  >
                    {link.label}
                  </a>
                ))}
              </nav>
            )}

            <div className="flex items-center gap-2 text-xs text-[#1c3749] shrink-0">
              {audit && (() => {
                const readinessPct = Math.round(
                  (audit.summary.confirmedCount / Math.max(1, audit.items.length)) * 100
                );
                return (
                  <span
                    className={`hidden md:inline-flex items-center whitespace-nowrap font-mono text-[11px] font-semibold px-2.5 py-1 rounded-full border ${
                      readinessPct >= 85
                        ? "text-[#0f9a6e] bg-[#0f9a6e]/10 border-[#0f9a6e]/25"
                        : "text-[#9a5b0c] bg-[#b7741a]/12 border-[#b7741a]/25"
                    }`}
                  >
                    {readinessPct}% Ready
                  </span>
                );
              })()}
              <div className="hidden sm:flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  disabled={undoStack.length === 0}
                  onClick={handleUndo}
                  title="Undo last brief edit"
                  className="p-1.5 rounded-lg bg-white/80 border border-[rgba(28,55,73,0.14)] disabled:opacity-40 cursor-pointer"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={redoStack.length === 0}
                  onClick={handleRedo}
                  title="Redo brief edit"
                  className="p-1.5 rounded-lg bg-white/80 border border-[rgba(28,55,73,0.14)] disabled:opacity-40 cursor-pointer"
                >
                  <Redo2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setShowTour((v) => !v)}
                  title="How BriefReady works"
                  aria-label="Guided onboarding tour"
                  className="p-1.5 rounded-lg bg-white/80 border border-[rgba(28,55,73,0.14)] cursor-pointer"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setShowStudioModal(true)}
                  title="Studio Lexicon & Effort Calibration"
                  aria-label="Studio Rules"
                  className="p-1.5 rounded-lg bg-white/80 border border-[rgba(28,55,73,0.14)] cursor-pointer"
                >
                  <Sliders className="w-3.5 h-3.5" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => setShowAuthModal(true)}
                className="inline-flex items-center gap-1.5 whitespace-nowrap px-2.5 py-1 rounded-full bg-white/80 border border-[rgba(28,55,73,0.14)] hover:bg-white cursor-pointer"
              >
                <User className="w-3.5 h-3.5 text-[#0284c7]" />
                <span className="text-[11.5px] font-medium">
                  {userEmail ? "Synced" : "Sign In"}
                </span>
              </button>
              <div className="hidden xl:flex items-center gap-1.5 whitespace-nowrap px-2.5 py-1 rounded-full bg-white/80 border border-[rgba(28,55,73,0.14)]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0f9a6e]" aria-hidden="true" />
                <span className="text-[11.5px]">
                  {audit?.engineMode === "gemini+verifier" ? "Gemini + Verifier" : "Verifier Active"}
                </span>
              </div>
              <div
                role="group"
                aria-label="Color theme"
                className="inline-flex items-center shrink-0 whitespace-nowrap rounded-lg p-0.5 border border-[rgba(28,55,73,0.16)] bg-white/80"
              >
                <button
                  type="button"
                  onClick={(e) => toggleTheme(e, false)}
                  aria-pressed={!isDark}
                  title="Light Mode (Day Sky)"
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium btn-ease cursor-pointer ${
                    !isDark
                      ? "bg-[#091520] text-white"
                      : "text-[#3d5163] hover:text-[#091520]"
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" />
                  <span>Light</span>
                </button>
                <button
                  type="button"
                  onClick={(e) => toggleTheme(e, true)}
                  aria-pressed={isDark}
                  title="Dark Mode (Starry Night)"
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium btn-ease cursor-pointer ${
                    isDark
                      ? "bg-[#091520] text-white"
                      : "text-[#3d5163] hover:text-[#091520]"
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" />
                  <span>Dark</span>
                </button>
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 pt-5 pb-16 flex flex-col gap-5 flex-1">
          {/* Concise Hero + Hackathon Judge Notepad */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            <div className="lg:col-span-8 workbench-surface rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div className="space-y-1.5">
                <span className="inline-block text-[10.5px] font-mono font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#0284c7]/12 text-[#0284c7] dark:text-[#38bdf8]">
                  Team LOWKEY OP &bull; Evidence-Grounded SOW Auditor
                </span>
                <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#091520] dark:text-[#f1f5f9]">
                  Turn vague client requests into quote-ready, locked SOWs.
                </h1>
                <p className="text-xs text-[#3d5163] dark:text-[#cbd5e1] max-w-2xl leading-relaxed">
                  Every confirmed requirement is anchored to an exact quote; vague buzzwords and missing specs are flagged before work begins.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#091520] dark:bg-[#38bdf8] text-white dark:text-[#091520] hover:opacity-90 btn-ease"
                >
                  <User className="w-3.5 h-3.5" />
                  {userEmail ? `Synced: ${userEmail}` : "Sign In / Google Sync"}
                </Link>
                <a
                  href="#workbench-input"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-white/80 dark:bg-white/10 text-[#091520] dark:text-[#f1f5f9] border border-black/15 dark:border-white/15 hover:bg-white dark:hover:bg-white/15 btn-ease"
                >
                  Open Live Workbench
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            <aside className="lg:col-span-4 rounded-2xl border border-[#e6d598] dark:border-[#334155] bg-[#fffdf2] dark:bg-[#0f172a] p-4 shadow-sm flex flex-col justify-between gap-2.5">
              <div className="flex items-center justify-between border-b border-dashed border-[#d8c47a] dark:border-white/15 pb-2">
                <div className="flex items-center gap-1.5">
                  <NotebookPen className="w-3.5 h-3.5 text-[#b7741a] dark:text-[#fbcf7d]" />
                  <span className="font-display font-bold text-xs text-[#091520] dark:text-[#f1f5f9]">
                    Judge Demo Notepad
                  </span>
                </div>
                <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-[#b7741a]/15 text-[#9a5b0c] dark:text-[#fbcf7d]">
                  No Wall
                </span>
              </div>
              <div className="font-mono text-[11px] text-[#3d5163] dark:text-[#cbd5e1] space-y-0.5">
                <div>Demo: judge@briefready.dev</div>
                <div>Pass: BriefReady2026!</div>
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setRawText(SAMPLE_PRESETS[0].text);
                    void runAudit(SAMPLE_PRESETS[0].text);
                  }}
                  className="px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-[#091520] dark:bg-[#38bdf8] text-white dark:text-[#091520] cursor-pointer"
                >
                  Load Sample &amp; Run
                </button>
                <Link
                  href="/login"
                  className="text-[11px] font-semibold text-[#0284c7] dark:text-[#38bdf8] hover:underline"
                >
                  Full Sign-In Page &rarr;
                </Link>
              </div>
            </aside>
          </section>

          {showTour && (
            <section className="workbench-surface rounded-xl p-4 text-xs grid grid-cols-1 md:grid-cols-3 gap-3 animate-panel-in">
              <div className="rounded-lg bg-white/60 p-3 border border-[rgba(28,55,73,0.1)]">
                <div className="font-semibold text-[#091520] mb-0.5">1. Paste Chat / Thread / OCR</div>
                <p className="text-[#3d5163]">Paste messy WhatsApp/email threads or drop a PDF/screenshot. Voice fillers &amp; Hinglish normalize automatically.</p>
              </div>
              <div className="rounded-lg bg-white/60 p-3 border border-[rgba(28,55,73,0.1)]">
                <div className="font-semibold text-[#091520] mb-0.5">2. Lock Yellow Risks</div>
                <p className="text-[#3d5163]">Green = confirmed quotes. Yellow/Red = vague or missing. Lock inline answers directly into the brief.</p>
              </div>
              <div className="rounded-lg bg-white/60 p-3 border border-[rgba(28,55,73,0.1)]">
                <div className="font-semibold text-[#091520] mb-0.5">3. Send Intake or Export SOW</div>
                <p className="text-[#3d5163]">Share a read-only /intake link with clients or export a clean SOW PDF with Acceptance Criteria &amp; Milestones.</p>
              </div>
            </section>
          )}

          {/* Multi-Client Project Switcher */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {sessions.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => switchSession(s.id)}
                className={`px-3 py-1 rounded-lg border font-medium btn-ease cursor-pointer ${
                  s.id === activeSessionId
                    ? "bg-[#091520] text-white border-[#091520]"
                    : "workbench-surface text-[#3d5163] hover:text-[#091520]"
                }`}
              >
                {s.label}
              </button>
            ))}
            {sessions.length < 5 && (
              <button
                type="button"
                onClick={addSession}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg workbench-surface text-[#3d5163] hover:text-[#091520] font-medium cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> New Inquiry
              </button>
            )}
          </div>

          {/* Input Workbench with Drag-and-Drop Overlay */}
          <section
            id="workbench-input"
            onDragOver={(e) => {
              e.preventDefault();
              setIsDraggingFile(true);
            }}
            onDragLeave={() => setIsDraggingFile(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDraggingFile(false);
              const file = e.dataTransfer.files?.[0];
              if (file) void handleFileUpload(file);
            }}
            className="workbench-surface rounded-xl p-4 sm:p-5 relative scroll-mt-16"
          >
            {isDraggingFile && (
              <div className="absolute inset-0 z-20 rounded-xl bg-[#091520]/85 backdrop-blur-sm flex flex-col items-center justify-center text-white gap-2 border-2 border-dashed border-[#4bc7f4]">
                <Upload className="w-6 h-6 text-[#7cddff]" />
                <span className="text-sm font-semibold">Drop PDF or Screenshot to OCR</span>
              </div>
            )}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-3">
              <div>
                <h1 className="text-xl font-bold text-[#091520]">
                  Turn any vague creative request into an evidence-grounded brief
                </h1>
                <p className="text-xs sm:text-sm text-[#3d5163] mt-0.5 max-w-[72ch]">
                  Works for Web, Design, Video, and Copywriting. Confirmed facts cite exact words; unclear
                  wording and missing decisions stay flagged as{" "}
                  <span className="font-semibold text-[#c92a35]">Missing</span>.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] text-[#5a6b7a] mr-1">Samples:</span>
                {SAMPLE_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    title={preset.text.slice(0, 110) + "..."}
                    onClick={() => {
                      setInputMode("text");
                      setRawText(preset.text);
                      void runAudit(preset.text);
                    }}
                    className="text-xs font-medium px-2.5 py-1 rounded-md bg-[#eef6fc] hover:bg-[#c8f1ff] text-[#091520] border border-[rgba(28,55,73,0.12)] btn-ease cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Input Method Switcher: Text / PDF / Screenshot OCR */}
            <div className="flex flex-wrap items-center gap-1.5 mb-2.5">
              {(
                [
                  { id: "text", label: "Text / Chat", icon: FileText },
                  { id: "pdf", label: "Upload PDF", icon: Upload },
                  { id: "ocr", label: "Screenshot OCR", icon: ImageIcon },
                ] as const
              ).map((mode) => {
                const Icon = mode.icon;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setInputMode(mode.id)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border btn-ease cursor-pointer ${
                      inputMode === mode.id
                        ? "bg-[#091520] text-white border-[#091520]"
                        : "bg-white/80 text-[#3d5163] border-[rgba(28,55,73,0.14)] hover:text-[#091520]"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {mode.label}
                  </button>
                );
              })}
            </div>

            {inputMode !== "text" && (
              <div className="mb-2.5 rounded-lg border border-dashed border-[#4bc7f4] bg-[#eef6fc]/70 p-4 text-center">
                <label className="cursor-pointer block">
                  <span className="text-xs font-semibold text-[#091520] block mb-1">
                    {inputMode === "pdf"
                      ? "Choose a client brief PDF (text extracted locally in browser)"
                      : "Choose a chat/email screenshot (PNG, JPG, WEBP — OCR runs locally)"}
                  </span>
                  <input
                    type="file"
                    accept={inputMode === "pdf" ? ".pdf,application/pdf,.txt,.md" : "image/*"}
                    onChange={(e) => void handleFileUpload(e.target.files?.[0])}
                    className="text-xs text-[#3d5163] file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-[#091520] file:text-white hover:file:bg-[#13293d] cursor-pointer"
                  />
                </label>
                {extractStatus && (
                  <p aria-live="polite" className="mt-2 text-xs font-medium text-[#091520]">
                    {extractStatus}
                  </p>
                )}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-2.5">
              <label htmlFor="client-request-input" className="sr-only">
                Client project request
              </label>
              <textarea
                id="client-request-input"
                rows={3}
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                    e.preventDefault();
                    void runAudit(rawText);
                  }
                }}
                placeholder="Paste a client email, WhatsApp message, or Slack request here... (Ctrl+Enter to review)"
                className="flex-1 rounded-lg bg-white border border-[rgba(28,55,73,0.16)] px-3.5 py-2.5 text-sm text-[#091520] placeholder:text-[#6b7c8c] focus:border-[#4bc7f4] focus:outline-none"
              />
              <div className="flex sm:flex-col gap-2 shrink-0">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => void runAudit(rawText)}
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#091520] text-white hover:bg-[#13293d] disabled:opacity-60 btn-ease cursor-pointer"
                >
                  {loading ? "Reviewing..." : "Review Brief"}
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRawText("");
                    setAudit(null);
                    setError(null);
                  }}
                  className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-white border border-[rgba(28,55,73,0.15)] text-[#3d5163] hover:bg-slate-50 btn-ease cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Clear
                </button>
              </div>
            </div>

            {error && (
              <p role="alert" className="mt-2 text-xs font-medium text-[#c92a35]">
                {error}
              </p>
            )}

            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#5a6b7a]">
              <span>
                {rawText.trim() ? rawText.trim().split(/\s+/).length : 0} words • {rawText.length} chars
              </span>
              {cleanupNotes.length > 0 && (
                <span className="text-[#0f9a6e]">
                  Normalized: {cleanupNotes.join(", ")}
                </span>
              )}
              <span>Tip: Press Ctrl+Enter to run audit</span>
            </div>

            {threadInfo?.isThread && (
              <div className="mt-2.5 rounded-lg bg-[#eef6fc]/80 border border-[rgba(28,55,73,0.12)] px-3 py-2 text-xs flex flex-wrap items-center gap-2">
                <span className="font-semibold text-[#091520]">
                  Thread Parsed ({threadInfo.messageCount} turns • {threadInfo.speakers.join(", ")})
                </span>
                {threadInfo.superseded.length > 0 ? (
                  threadInfo.superseded.map((s, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded-full bg-[#b7741a]/14 text-[#9a5b0c] border border-[#b7741a]/25 text-[11px] font-medium"
                    >
                      Superseded: &ldquo;{s.dropped}&rdquo; (Turn {s.turnIndex})
                    </span>
                  ))
                ) : (
                  <span className="text-[#5a6b7a] text-[11px]">No cancelled items detected.</span>
                )}
              </div>
            )}
          </section>

          {!audit && !loading && (
            <section className="workbench-surface rounded-xl p-8 text-center">
              <h2 className="text-base font-semibold text-[#091520] mb-1">
                Paste a client request, upload a PDF/screenshot, or pick a sample
              </h2>
              <p className="text-xs text-[#3d5163] max-w-md mx-auto">
                BriefReady supports Web, Branding, Video, and Copywriting briefs—highlighting exact quotes,
                flagging vague terms, surfacing missing decisions, and exporting a complete SOW PDF.
              </p>
            </section>
          )}

          {audit && (
            <>
              <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                <div id="source-pane" className="lg:col-span-5 lg:sticky lg:top-16 flex flex-col gap-4 scroll-mt-16 animate-panel-in">
                  <RedlineSourcePane
                    rawText={audit.rawText}
                    items={audit.items}
                    activeItemId={activeItemId}
                    onSelectItem={setActiveItemId}
                  />
                  <ScopeReadinessPanel audit={audit} onSelectItem={setActiveItemId} />
                  <div className="workbench-surface rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 text-[#091520] font-medium">
                      {(() => {
                        const DIcon = DISCIPLINE_ICON[audit.discipline];
                        return <DIcon className="w-3.5 h-3.5 text-[#0f9a6e]" />;
                      })()}
                      <span>{DISCIPLINE_LABELS[audit.discipline]}</span>
                    </div>
                    <div className="flex items-center gap-3 text-[11px] font-mono text-[#5a6b7a]">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#0f9a6e]" />
                      <span>{audit.summary.impliedDependencyCount} implied</span>
                      <span>•</span>
                      <span>{audit.questions.length} client Qs</span>
                    </div>
                  </div>
                </div>
                <div id="brief-pane" className="lg:col-span-7 scroll-mt-16 animate-panel-in">
                  <BriefEditorPane
                    audit={audit}
                    onChangeAudit={updateAuditWithHistory}
                    onSyncRawText={setRawText}
                    onSwitchDiscipline={(d) => void runAudit(rawText, d)}
                    activeItemId={activeItemId}
                    onSelectItem={setActiveItemId}
                    hourlyRate={studioProfile.defaultHourlyRate}
                    customExclusions={studioProfile.customExclusions}
                    roomSlug={roomSlug}
                    lockedHash={lockedHash}
                    onLockSow={handleLockSow}
                  />
                </div>
              </section>

              <div id="questions-pane" className="scroll-mt-16 animate-panel-in">
                <QuestionsAndMergeSection
                  audit={audit}
                  onChangeAudit={updateAuditWithHistory}
                  onSelectItem={setActiveItemId}
                />
              </div>

              <footer className="workbench-surface rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-[#3d5163]">
                <span>BriefReady • Deterministic Span-Verified Auditor • 221-Case Verified</span>
                <a
                  href="#top"
                  onClick={(e) => {
                    e.preventDefault();
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="font-semibold text-[#091520] hover:underline"
                >
                  Back to top ↑
                </a>
              </footer>
            </>
          )}
        </main>
      </div>

      {audit && showFloatingNav && (
        <div className="no-print fixed bottom-4 right-4 z-30 flex items-center gap-1.5 workbench-surface rounded-full px-3 py-1.5 text-xs shadow-lg animate-panel-in">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-full hover:bg-[#eef6fc] text-[#091520] font-medium cursor-pointer"
          >
            <ArrowUp className="w-3.5 h-3.5" /> Top
          </button>
          <span className="text-[#8e9cab]">•</span>
          <button
            type="button"
            onClick={() => downloadSowPdf(audit)}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#091520] text-white font-semibold cursor-pointer"
          >
            <FileDown className="w-3 h-3" /> Export SOW
          </button>
          <span className="text-[#8e9cab]">•</span>
          <span className="font-mono text-[11px] text-[#c92a35] pr-1">
            {audit.summary.unclearCount + audit.summary.missingCount} open
          </span>
        </div>
      )}

      {audit && exportToast && (
        <div
          role="status"
          className="no-print fixed bottom-16 right-4 z-30 workbench-surface rounded-xl px-3.5 py-2.5 text-xs shadow-lg flex items-center gap-2.5 animate-panel-in"
        >
          <CheckCircle2 className="w-4 h-4 text-[#0f9a6e] shrink-0" />
          <span className="font-medium text-[#091520]">BriefReady_Scope_of_Work.pdf downloaded</span>
          <button
            type="button"
            onClick={() => {
              const url = buildIntakeUrl(audit, window.location.origin);
              void navigator.clipboard.writeText(url);
            }}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#c8f1ff]/70 text-[#091520] font-semibold cursor-pointer"
          >
            <Link2 className="w-3 h-3" /> Share Intake
          </button>
        </div>
      )}

      {audit && <PrintableSow audit={audit} />}
      <AuthModal
        open={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        userEmail={userEmail}
        onAuthChange={(email, uid) => {
          setUserEmail(email);
          setUserId(uid);
        }}
      />
      <StudioRulesModal
        open={showStudioModal}
        onClose={() => setShowStudioModal(false)}
        profile={studioProfile}
        currentDiscipline={audit?.discipline ?? "web"}
        currentEstimatedHours={
          audit
            ? buildQuoteAndMilestones(
                estimateEffort(audit).totalMultiplier,
                12,
                studioProfile.defaultHourlyRate
              ).maxHours
            : 16
        }
        currentMultiplier={audit ? estimateEffort(audit).totalMultiplier : 1}
        onSaveProfile={handleSaveStudioProfile}
      />
    </>
  );
}
