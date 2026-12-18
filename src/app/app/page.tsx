"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
  Mic,
  MicOff,
  Moon,
  NotebookPen,
  Palette,
  PanelLeft,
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
  X,
} from "lucide-react";
const AuthModal = dynamic(() => import("@/components/AuthModal").then((m) => m.AuthModal), { ssr: false });
const CouncilAndSuggestions = dynamic(() => import("@/components/CouncilAndSuggestions").then((m) => m.CouncilAndSuggestions), { ssr: false });
import { PAYMENT_KYC_SAMPLE_TEXT } from "@/lib/briefready/suggestedOptions";
import { BriefEditorPane } from "@/components/BriefEditorPane";
const PrintableSow = dynamic(() => import("@/components/PrintableSow").then((m) => m.PrintableSow), { ssr: false });
import { QuestionsAndMergeSection } from "@/components/QuestionsAndMergeSection";
import { RedlineSourcePane } from "@/components/RedlineSourcePane";
import { ScopeReadinessPanel } from "@/components/ScopeReadinessPanel";
import { SkyBackdrop } from "@/components/SkyBackdrop";
const StudioRulesModal = dynamic(() => import("@/components/StudioRulesModal").then((m) => m.StudioRulesModal), { ssr: false });
import { WorkspaceSidebar, type SidebarSession } from "@/components/WorkspaceSidebar";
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
import { filterClientOnlyThread, parseMessageThread, type ParsedThread } from "@/lib/briefready/threadParser";
import { cleanVoiceOrHinglish } from "@/lib/briefready/transcriptCleaner";
import { useVoiceDictation } from "@/lib/briefready/useVoiceDictation";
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
  {
    label: "Payment App & KYC",
    text: PAYMENT_KYC_SAMPLE_TEXT,
  },
];

type ClientSession = SidebarSession;

const THEME_KEY = "lockin_theme";

export default function HomePage() {
  const router = useRouter();
  const [authAllowed, setAuthAllowed] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [composerExpanded, setComposerExpanded] = useState(true);
  const [workspaceTab, setWorkspaceTab] = useState<"overview" | "checklist" | "questions" | "quote">("overview");
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [examplePreview, setExamplePreview] = useState<{
    label: string;
    text: string;
    audit: AuditResult;
  } | null>(null);
  const pdfInputRef = useRef<HTMLInputElement>(null);
  const ocrInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [rawText, setRawText] = useState("");
  const [inputMode, setInputMode] = useState<"text" | "pdf" | "ocr">("text");
  const [extractStatus, setExtractStatus] = useState<string | null>(null);
  const [audit, setAudit] = useState<AuditResult | null>(null);
  const [sessions, setSessions] = useState<ClientSession[]>(() => [
    {
      id: "sess-1",
      label: "New Brief",
      rawText: "",
      audit: null,
      pinned: false,
      updatedAt: Date.now(),
    },
  ]);
  const [activeSessionId, setActiveSessionId] = useState("sess-1");
  const [splitView, setSplitView] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [recordingCall, setRecordingCall] = useState(false);
  const callRecorderRef = useRef<MediaRecorder | null>(null);

  const toggleCallRecord = async () => {
    if (recordingCall && callRecorderRef.current) {
      callRecorderRef.current.stop();
      setRecordingCall(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({ audio: true, video: true });
      const recorder = new MediaRecorder(stream);
      callRecorderRef.current = recorder;
      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks, { type: "audio/webm" });
        const sizeMb = (blob.size / (1024 * 1024)).toFixed(2);
        try {
          const fd = new FormData();
          fd.append("audio", blob, "call.webm");
          const res = await fetch("/api/transcribe", { method: "POST", body: fd });
          const data = await res.json();
          if (res.ok && data?.transcript) {
            setRawText((prev) => `${prev ? prev + "\n\n" : ""}${data.transcript}`);
          } else {
            setRawText((prev) =>
              `${prev ? prev + "\n\n" : ""}[Recorded call audio (${sizeMb} MB, WebM) — ${data?.error || "paste key call points to audit."}]`
            );
          }
        } catch {
          setRawText((prev) =>
            `${prev ? prev + "\n\n" : ""}[Recorded call audio (${sizeMb} MB, WebM) — paste or dictate key call points to audit.]`
          );
        }
      };
      recorder.start();
      setRecordingCall(true);
    } catch {
      setError("Call capture was cancelled or browser tab audio permission was denied.");
    }
  };
  const [undoStack, setUndoStack] = useState<AuditResult[]>([]);
  const [redoStack, setRedoStack] = useState<AuditResult[]>([]);
  const [cleanupNotes, setCleanupNotes] = useState<string[]>([]);
  const [showTour, setShowTour] = useState(false);
  const [loading, setLoading] = useState(false);
  const [improving, setImproving] = useState(false);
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
  const { isListening, voiceError, start: startMic, stop: stopMic } = useVoiceDictation(setRawText);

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
      if (window.innerWidth < 768) setSidebarOpen(false);
      localStorage.removeItem("briefready_last_audit_v1");
      localStorage.removeItem("briefready_last_audit_v2");
      const savedTheme =
        localStorage.getItem(THEME_KEY) ??
        localStorage.getItem("briefready_theme") ??
        localStorage.getItem("theme");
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
        anonToken =
          typeof crypto !== "undefined" && crypto.randomUUID
            ? `anon-${crypto.randomUUID()}`
            : `anon-${Math.random().toString(36).slice(2, 14)}`;
        localStorage.setItem("briefready_anon_token", anonToken);
      }
      const isJudgeDemo = sessionStorage.getItem("lockin_judge_demo") === "1";
      const sb = getSupabaseBrowserClient();
      if (sb) {
        void sb.auth.getUser().then(({ data }) => {
          if (data.user) {
            setUserEmail(data.user.email ?? null);
            setUserId(data.user.id);
            setAuthAllowed(true);
          } else if (isJudgeDemo) {
            setAuthAllowed(true);
          } else {
            router.replace("/login");
          }
        });
      } else if (isJudgeDemo) {
        setAuthAllowed(true);
      } else {
        router.replace("/login");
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
    setExamplePreview(null);
    setActiveSessionId(id);
    setRawText(target.rawText);
    setAudit(target.audit);
    setComposerExpanded(!target.audit);
    setUndoStack([]);
    setRedoStack([]);
    setActiveItemId(null);
  };

  const addSession = () => {
    if (sessions.length >= 20) return;
    const id = `sess-${Date.now()}`;
    const nextSess: ClientSession = {
      id,
      label: `Brief ${sessions.length + 1}`,
      rawText: "",
      audit: null,
      updatedAt: Date.now(),
    };
    setExamplePreview(null);
    setSessions((prev) => [nextSess, ...prev]);
    setActiveSessionId(id);
    setRawText("");
    setAudit(null);
    setComposerExpanded(true);
    setUndoStack([]);
    setRedoStack([]);
  };

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 260)}px`;
  }, [rawText, composerExpanded, audit]);

  const togglePinSession = (id: string) => {
    setSessions((prev) => prev.map((s) => (s.id === id ? { ...s, pinned: !s.pinned } : s)));
  };

  const renameSession = (id: string, nextLabel: string) => {
    setSessions((prev) => prev.map((s) => (s.id === id ? { ...s, label: nextLabel } : s)));
  };

  const deleteSession = (id: string) => {
    setSessions((prev) => {
      if (prev.length <= 1) return prev;
      const next = prev.filter((s) => s.id !== id);
      if (id === activeSessionId && next[0]) {
        setActiveSessionId(next[0].id);
        setRawText(next[0].rawText);
        setAudit(next[0].audit);
      }
      return next;
    });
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
    const speakerFiltered = filterClientOnlyThread(cleaned);
    setCleanupNotes(
      speakerFiltered.detected
        ? [...notes, `Filtered ${speakerFiltered.removedCount} freelancer line(s)`]
        : notes
    );
    const parsedThread = parseMessageThread(speakerFiltered.filteredText);
    setThreadInfo(parsedThread.isThread ? parsedThread : null);
    const auditInput = parsedThread.isThread ? parsedThread.effectiveText : speakerFiltered.filteredText;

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
        setExamplePreview(null);
        updateAuditWithHistory(mergedAudit);
        setComposerExpanded(false);
        setLockedHash(null);

        const ownerToken =
          (typeof window !== "undefined" && localStorage.getItem("briefready_anon_token")) ||
          "anon-local";
        const sb = getSupabaseBrowserClient();
        const sessionRes = sb ? await sb.auth.getSession() : null;
        const accessToken = sessionRes?.data?.session?.access_token;
        const authHeaders: Record<string, string> = {
          "Content-Type": "application/json",
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        };
        void fetch("/api/rooms", {
          method: "POST",
          headers: authHeaders,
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
    const sb = getSupabaseBrowserClient();
    const saveStudio = async () => {
      const sessionRes = sb ? await sb.auth.getSession() : null;
      const accessToken = sessionRes?.data?.session?.access_token;
      void fetch("/api/studio", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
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
    void saveStudio();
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

  const handleImprovePrompt = async () => {
    const trimmed = rawText.trim();
    if (trimmed.length < 3 || improving) return;
    setImproving(true);
    setError(null);
    try {
      const res = await fetch("/api/improve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rawText: trimmed }),
      });
      const data = await res.json();
      if (res.ok && data?.improved) {
        setRawText(data.improved);
      }
    } catch {
      // Keep original text if network fails
    } finally {
      setImproving(false);
    }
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

  if (!authAllowed) {
    return (
      <div className="relative min-h-screen overflow-hidden">
        <SkyBackdrop isDark={isDark} />
      </div>
    );
  }

  return (
    <>
      <div className={`no-print relative flex flex-col ${!audit && !examplePreview ? "h-screen overflow-hidden" : "min-h-screen"}`}>
        <SkyBackdrop isDark={isDark} />

        <header
          className={`sticky top-0 z-20 border-b backdrop-blur-md transition-colors ${
            isDark
              ? "border-white/[0.06] bg-[#070d16]/40"
              : "border-black/[0.06] bg-white/35"
          }`}
        >
          <div className="w-full px-3 sm:px-5 h-14 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setSidebarOpen((v) => !v)}
                title={sidebarOpen ? "Hide sidebar" : "Open brief history sidebar"}
                aria-label="Toggle sidebar"
                className="p-1.5 rounded-lg border border-black/10 dark:border-white/15 bg-white/80 dark:bg-white/10 text-[#091520] dark:text-[#f1f5f9] hover:bg-black/5 dark:hover:bg-white/15 cursor-pointer"
              >
                <PanelLeft className="w-4 h-4" />
              </button>
              <Link href="/" className="flex items-center gap-2 shrink-0">
                <span className="font-display font-semibold text-base tracking-tight text-[#091520] dark:text-[#f1f5f9]">
                  Lockinn
                </span>
              </Link>
            </div>

            {audit ? (
              <nav aria-label="Workspace sections" className="hidden lg:flex items-center gap-1 text-xs font-medium shrink-0">
                {[
                  { id: "overview" as const, label: "Overview" },
                  { id: "checklist" as const, label: `Checklist (${audit.items.length})` },
                  { id: "questions" as const, label: `Questions (${audit.questions.length})` },
                  { id: "quote" as const, label: "Quote & Milestones" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setWorkspaceTab(tab.id)}
                    className={`whitespace-nowrap px-2.5 py-1.5 rounded-md btn-ease cursor-pointer ${
                      workspaceTab === tab.id
                        ? "bg-black/8 dark:bg-white/12 text-[#091520] dark:text-white font-semibold"
                        : "text-[#1c3749] dark:text-[#cbd5e1] hover:text-[#091520] dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/8"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </nav>
            ) : (
              <nav aria-label="App navigation" className="hidden md:flex items-center gap-1 text-xs font-medium shrink-0">
                <Link
                  href="/"
                  className="whitespace-nowrap px-3 py-1.5 rounded-md text-[#1c3749] dark:text-[#cbd5e1] hover:text-[#091520] dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/8 transition-colors"
                >
                  Home
                </Link>
                <button
                  type="button"
                  onClick={addSession}
                  className="whitespace-nowrap px-3 py-1.5 rounded-md text-[#1c3749] dark:text-[#cbd5e1] hover:text-[#091520] dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/8 transition-colors cursor-pointer"
                >
                  New Brief
                </button>
                <button
                  type="button"
                  onClick={() => setShowStudioModal(true)}
                  className="whitespace-nowrap px-3 py-1.5 rounded-md text-[#1c3749] dark:text-[#cbd5e1] hover:text-[#091520] dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/8 transition-colors cursor-pointer"
                >
                  Studio Rules
                </button>
                <button
                  type="button"
                  onClick={() => setShowTour((v) => !v)}
                  className="whitespace-nowrap px-3 py-1.5 rounded-md text-[#1c3749] dark:text-[#cbd5e1] hover:text-[#091520] dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/8 transition-colors cursor-pointer"
                >
                  Quick Guide
                </button>
                <Link
                  href="/about"
                  className="whitespace-nowrap px-3 py-1.5 rounded-md text-[#1c3749] dark:text-[#cbd5e1] hover:text-[#091520] dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/8 transition-colors"
                >
                  About
                </Link>
              </nav>
            )}

            <div className="flex items-center gap-2 text-xs text-[#1c3749] shrink-0">
              {audit && (() => {
                const readinessPct = Math.round(
                  (audit.summary.confirmedCount / Math.max(1, audit.items.length)) * 100
                );
                return (
                  <span
                    className={`hidden md:inline-flex items-center gap-1.5 whitespace-nowrap font-mono text-[11px] font-semibold px-2.5 py-1 rounded-full border ${
                      readinessPct >= 85
                        ? "text-[#0f9a6e] bg-[#0f9a6e]/10 border-[#0f9a6e]/25"
                        : "text-[#9a5b0c] bg-[#b7741a]/12 border-[#b7741a]/25"
                    }`}
                  >
                    <svg viewBox="0 0 20 20" className="w-3.5 h-3.5 -rotate-90" aria-hidden="true">
                      <circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" strokeOpacity="0.2" strokeWidth="2.5" />
                      <circle
                        cx="10"
                        cy="10"
                        r="7"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeDasharray={44}
                        strokeDashoffset={44 - (44 * readinessPct) / 100}
                        className="transition-all duration-500"
                      />
                    </svg>
                    {readinessPct}% Ready
                  </span>
                );
              })()}
              {audit && (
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
              </div>
              )}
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

        <div className="flex flex-1 min-w-0">
          <WorkspaceSidebar
            open={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
            examples={SAMPLE_PRESETS}
            onSelectExample={(ex) => {
              setExamplePreview({
                label: ex.label,
                text: ex.text,
                audit: runDeterministicAudit(ex.text),
              });
              setActiveItemId(null);
              setError(null);
            }}
            sessions={sessions}
            activeSessionId={activeSessionId}
            onSelect={(id) => {
              switchSession(id);
              if (window.innerWidth < 768) setSidebarOpen(false);
            }}
            onCreate={() => {
              addSession();
              if (window.innerWidth < 768) setSidebarOpen(false);
            }}
            onRename={renameSession}
            onTogglePin={togglePinSession}
            onDelete={deleteSession}
            onOpenStudio={() => setShowStudioModal(true)}
            onToggleTour={() => setShowTour((v) => !v)}
            onOpenAuth={() => setShowAuthModal(true)}
            userEmail={userEmail}
          />
          <main className={`max-w-7xl w-full mx-auto px-3 sm:px-6 flex flex-col gap-5 flex-1 min-w-0 ${!audit && !examplePreview ? "justify-center py-4 overflow-y-auto" : "pt-5 pb-16"}`}>

          {showTour && (
            <div
              onClick={() => setShowTour(false)}
              className="fixed inset-0 z-50 bg-black/30 backdrop-blur-md flex items-center justify-center p-4 animate-panel-in"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-2xl rounded-2xl border border-black/10 dark:border-white/15 bg-white/95 dark:bg-[#0d172a]/95 backdrop-blur-xl shadow-2xl p-6 text-left"
              >
                <div className="flex items-center justify-between pb-4 border-b border-black/10 dark:border-white/10">
                  <div>
                    <h2 className="text-base font-semibold text-[#091520] dark:text-white">
                      How Lockinn Works
                    </h2>
                    <p className="text-xs text-[#4a5d6e] dark:text-[#94a3b8] mt-0.5">
                      Turn messy client messages into locked, quote-ready scope in 4 steps.
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="Close quick guide"
                    onClick={() => setShowTour(false)}
                    className="p-1.5 rounded-lg text-[#4a5d6e] dark:text-[#94a3b8] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 py-5 text-xs">
                  <div className="p-3.5 rounded-xl border border-black/8 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.03]">
                    <div className="font-semibold text-[#091520] dark:text-white mb-1">
                      1. Drop Anything In
                    </div>
                    <p className="text-[#3d5163] dark:text-[#cbd5e1] leading-relaxed">
                      Paste WhatsApp chats or emails, dictate with the Voice Mic, or attach PDFs and screenshots (OCR). Use <strong>Improve</strong> to clean grammar without inventing scope.
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl border border-black/8 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.03]">
                    <div className="font-semibold text-[#091520] dark:text-white mb-1">
                      2. Spot Confirmed vs. Missing
                    </div>
                    <p className="text-[#3d5163] dark:text-[#cbd5e1] leading-relaxed">
                      Green highlights link to exact client quotes. Yellow and red flags expose vague buzzwords, missing deadlines, and unconfirmed deliverables.
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl border border-black/8 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.03]">
                    <div className="font-semibold text-[#091520] dark:text-white mb-1">
                      3. Ask &amp; Align Fast
                    </div>
                    <p className="text-[#3d5163] dark:text-[#cbd5e1] leading-relaxed">
                      Copy formatted follow-up questions for WhatsApp, Slack, or Email—or share a live <strong>/intake</strong> link so clients fill gaps directly.
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl border border-black/8 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.03]">
                    <div className="font-semibold text-[#091520] dark:text-white mb-1">
                      4. Quote &amp; Lock SOW
                    </div>
                    <p className="text-[#3d5163] dark:text-[#cbd5e1] leading-relaxed">
                      Adjust hours and 40/30/30 milestones in Quote &amp; Milestones, calibrate your rates in <strong>Studio Rules</strong>, and export a SHA-256 locked SOW PDF.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-black/10 dark:border-white/10 text-[11px] text-[#4a5d6e] dark:text-[#94a3b8]">
                  <div className="flex flex-wrap items-center gap-3">
                    <span><kbd className="px-1.5 py-0.5 rounded bg-black/5 dark:bg-white/10 font-mono">Ctrl+Enter</kbd> Run audit</span>
                    <span><kbd className="px-1.5 py-0.5 rounded bg-black/5 dark:bg-white/10 font-mono">Double-click</kbd> Rename brief</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowTour(false)}
                    className="px-4 py-1.5 rounded-lg bg-[#091520] dark:bg-white text-white dark:text-[#091520] font-semibold cursor-pointer"
                  >
                    Got it
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Centered Prompt Box (dissolves smoothly once audit runs) */}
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
            className={`relative scroll-mt-16 transition-opacity duration-200 ease-out ${
              !audit && !examplePreview
                ? "max-w-3xl w-full mx-auto"
                : "workbench-surface rounded-xl p-3.5 sm:p-4"
            }`}
          >
            {isDraggingFile && (
              <div className="absolute inset-0 z-20 rounded-xl bg-[#091520]/85 backdrop-blur-sm flex flex-col items-center justify-center text-white gap-2 border-2 border-dashed border-[#4bc7f4]">
                <Upload className="w-6 h-6 text-[#7cddff]" />
                <span className="text-sm font-semibold">Drop PDF or Screenshot to OCR</span>
              </div>
            )}
            {examplePreview ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0 flex-1 flex items-center gap-2.5">
                  <span className="shrink-0 text-[10.5px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-[#b7741a]/15 text-[#9a5b0c] dark:text-[#fbcf7d]">
                    Example • {examplePreview.label}
                  </span>
                  <p className="text-xs text-[#091520] dark:text-[#f1f5f9] truncate">
                    {examplePreview.text}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setExamplePreview(null)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#091520] dark:bg-[#38bdf8] text-white dark:text-[#091520] cursor-pointer shrink-0"
                >
                  Back to My Brief
                </button>
              </div>
            ) : !composerExpanded && audit ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0 flex-1 flex items-center gap-2.5">
                  <span className="shrink-0 text-[10.5px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-[#091520]/8 dark:bg-white/10 text-[#3d5163] dark:text-[#cbd5e1]">
                    Request
                  </span>
                  <p className="text-xs text-[#091520] dark:text-[#f1f5f9] truncate">
                    {rawText}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setComposerExpanded(true);
                      if (!isListening) startMic(rawText);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white/80 dark:bg-white/10 text-[#091520] dark:text-[#f1f5f9] border border-[rgba(28,55,73,0.14)] dark:border-white/15 cursor-pointer"
                  >
                    <Mic className="w-3.5 h-3.5" />
                    Voice
                  </button>
                  <button
                    type="button"
                    onClick={() => setComposerExpanded(true)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#091520] dark:bg-[#38bdf8] text-white dark:text-[#091520] cursor-pointer"
                  >
                    Edit / New
                  </button>
                </div>
              </div>
            ) : (
              <div className={!audit ? "space-y-5" : "space-y-2.5"}>
                {!audit && (
                  <h1
                    style={{ fontFamily: '"SF Pro Display", -apple-system, BlinkMacSystemFont, sans-serif' }}
                    className="text-center text-3xl sm:text-4xl font-normal tracking-[-0.02em] text-[#1b3042]/90 dark:text-[#e8eef5]/95"
                  >
                    What did the client send?
                  </h1>
                )}

                <input
                  ref={pdfInputRef}
                  type="file"
                  accept=".pdf,application/pdf,.txt,.md"
                  className="hidden"
                  onChange={(e) => {
                    setShowAttachMenu(false);
                    void handleFileUpload(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
                <input
                  ref={ocrInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    setShowAttachMenu(false);
                    void handleFileUpload(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />

                <div className="rounded-3xl bg-white/95 dark:bg-[#0d172a]/92 backdrop-blur-xl border border-black/10 dark:border-white/15 shadow-2xl focus-within:border-[#4bc7f4] transition-all">
                  <label htmlFor="client-request-input" className="sr-only">
                    Client project request
                  </label>
                  <textarea
                    ref={textareaRef}
                    id="client-request-input"
                    rows={3}
                    value={rawText}
                    onChange={(e) => setRawText(e.target.value)}
                    onKeyDown={(e) => {
                      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                        e.preventDefault();
                        if (isListening) stopMic();
                        void runAudit(rawText);
                      }
                    }}
                    placeholder="Paste a client email, WhatsApp chat, or project brief..."
                    className="w-full max-h-[260px] overflow-y-auto resize-none bg-transparent px-4 pt-3.5 pb-2 text-sm text-[#091520] dark:text-[#f1f5f9] placeholder:text-[#7c8e9e] dark:placeholder:text-[#94a3b8] focus:outline-none leading-relaxed"
                  />

                  <div className="px-3 pb-2.5 pt-1 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 relative">
                      <button
                        type="button"
                        onClick={() => setShowAttachMenu((v) => !v)}
                        title="Attach PDF, document, or screenshot"
                        aria-label="Attach file"
                        className="w-8 h-8 rounded-full inline-flex items-center justify-center border border-black/12 dark:border-white/15 text-[#2c3f50] dark:text-[#cbd5e1] hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                      </button>

                      {showAttachMenu && (
                        <>
                          <div
                            className="fixed inset-0 z-20"
                            onClick={() => setShowAttachMenu(false)}
                          />
                          <div className="absolute left-0 bottom-10 w-52 rounded-xl border border-black/12 dark:border-white/15 bg-white dark:bg-[#0d172a] text-[#091520] dark:text-[#f1f5f9] shadow-xl z-30 py-1 text-xs">
                            <button
                              type="button"
                              onClick={() => {
                                setShowAttachMenu(false);
                                pdfInputRef.current?.click();
                              }}
                              className="w-full flex items-center gap-2 px-3 py-2 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                            >
                              <FileText className="w-3.5 h-3.5 text-[#0284c7] dark:text-[#38bdf8]" />
                              Upload PDF / Document
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setShowAttachMenu(false);
                                ocrInputRef.current?.click();
                              }}
                              className="w-full flex items-center gap-2 px-3 py-2 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                            >
                              <ImageIcon className="w-3.5 h-3.5 text-[#0f9a6e] dark:text-[#34d399]" />
                              Upload Screenshot (OCR)
                            </button>
                          </div>
                        </>
                      )}

                      <button
                        type="button"
                        onClick={() => (isListening ? stopMic() : startMic(rawText))}
                        title={isListening ? "Stop voice dictation" : "Speak with Voice Mic"}
                        aria-label="Voice dictation"
                        className={`w-8 h-8 rounded-full inline-flex items-center justify-center border transition-colors cursor-pointer ${
                          isListening
                            ? "bg-[#c92a35] text-white border-[#c92a35] animate-pulse"
                            : "border-black/12 dark:border-white/15 text-[#2c3f50] dark:text-[#cbd5e1] hover:bg-black/5 dark:hover:bg-white/10"
                        }`}
                      >
                        {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                      </button>
                      {isListening && (
                        <div className="flex items-center gap-0.5 h-5 px-1" aria-label="Listening audio">
                          {[0, 1, 2, 3, 4].map((bar) => (
                            <span
                              key={bar}
                              style={{ animationDelay: `${bar * 0.12}s` }}
                              className="w-0.5 h-4 rounded-full bg-[#c92a35] animate-mic-wave"
                            />
                          ))}
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => void toggleCallRecord()}
                        title="Record Discord / Meet / Zoom tab audio"
                        className={`px-2.5 h-8 rounded-full inline-flex items-center gap-1 border text-[11px] font-semibold transition-colors cursor-pointer ${
                          recordingCall
                            ? "bg-[#c92a35] text-white border-[#c92a35]"
                            : "border-black/12 dark:border-white/15 text-[#2c3f50] dark:text-[#cbd5e1] hover:bg-black/5 dark:hover:bg-white/10"
                        }`}
                      >
                        {recordingCall ? "Stop Call" : "Record Call"}
                      </button>

                      <button
                        type="button"
                        disabled={improving || rawText.trim().length < 3}
                        onClick={() => void handleImprovePrompt()}
                        title="Polish grammar & clarity with AI (no invented scope)"
                        className="h-8 px-2.5 rounded-full inline-flex items-center gap-1.5 border border-black/12 dark:border-white/15 text-xs font-medium text-[#2c3f50] dark:text-[#cbd5e1] hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-40 transition-colors cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-[#0284c7] dark:text-[#38bdf8]" />
                        <span>{improving ? "Polishing..." : "Improve"}</span>
                      </button>

                      {extractStatus && (
                        <span aria-live="polite" className="text-xs font-medium text-[#0284c7] dark:text-[#38bdf8] pl-1">
                          {extractStatus}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {audit && (
                        <button
                          type="button"
                          onClick={() => setComposerExpanded(false)}
                          className="text-xs font-medium text-[#5a6b7a] hover:text-[#091520] dark:hover:text-white cursor-pointer"
                        >
                          Cancel
                        </button>
                      )}
                      {rawText && (
                        <button
                          type="button"
                          onClick={() => {
                            setRawText("");
                            setError(null);
                          }}
                          title="Clear text"
                          className="p-1.5 rounded-lg text-[#5a6b7a] hover:text-[#091520] dark:hover:text-white cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={loading || !rawText.trim()}
                        onClick={() => {
                          if (isListening) stopMic();
                          void runAudit(rawText);
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold bg-[#091520] dark:bg-[#38bdf8] text-white dark:text-[#091520] hover:opacity-90 disabled:opacity-40 btn-ease cursor-pointer"
                      >
                        {loading ? "Reviewing..." : "Review Brief"}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                {voiceError && (
                  <p className="text-xs text-[#c92a35] dark:text-[#fda4af]">{voiceError}</p>
                )}

                {error && (
                  <p role="alert" className="text-xs font-medium text-[#c92a35] dark:text-[#fda4af]">
                    {error}
                  </p>
                )}

            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#5a6b7a]">
              <span>
                {rawText.trim() ? rawText.trim().split(/\s+/).length : 0} words &bull; {rawText.length} chars
              </span>
              {cleanupNotes.length > 0 && (
                <span className="text-[#0f9a6e]">
                  Normalized: {cleanupNotes.join(", ")}
                </span>
              )}
              <span>Tip: Press Ctrl+Enter to run audit</span>
              <button
                type="button"
                onClick={() => setShowShortcuts((v) => !v)}
                className="underline underline-offset-2 hover:text-[#091520] dark:hover:text-white cursor-pointer"
              >
                {showShortcuts ? "Hide shortcuts" : "Shortcuts"}
              </button>
            </div>
            {showShortcuts && (
              <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px] text-[#4a5d6e] dark:text-[#94a3b8]">
                <span><kbd className="px-1.5 py-0.5 rounded bg-black/5 dark:bg-white/10 font-mono">Ctrl+Enter</kbd> Run Audit</span>
                <span><kbd className="px-1.5 py-0.5 rounded bg-black/5 dark:bg-white/10 font-mono">Double-click</kbd> Rename brief</span>
                <span><kbd className="px-1.5 py-0.5 rounded bg-black/5 dark:bg-white/10 font-mono">Drop File</kbd> PDF / Image OCR</span>
              </div>
            )}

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
              </div>
            )}
          </section>

          {((audit) => audit && (
            <div className="w-full flex flex-col gap-4 animate-panel-in">
              {/* Clean 4-Tab Workspace Navigation (Zero Side Gaps, Zero Overload) */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl workbench-surface text-xs font-medium">
                  {(
                    [
                      { id: "overview", label: "Overview" },
                      { id: "checklist", label: `Checklist (${audit.items.length})` },
                      { id: "questions", label: `Questions (${audit.questions.length})` },
                      { id: "quote", label: "Quote & Milestones" },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setWorkspaceTab(tab.id)}
                      className={`px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer ${
                        workspaceTab === tab.id
                          ? "bg-[#091520] dark:bg-[#38bdf8] text-white dark:text-[#091520] font-semibold"
                          : "text-[#3d5163] dark:text-[#cbd5e1] hover:text-[#091520] dark:hover:text-white"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs text-[#3d5163] dark:text-[#cbd5e1]">
                  {workspaceTab === "overview" && (
                    <button
                      type="button"
                      onClick={() => setSplitView((v) => !v)}
                      className={`hidden lg:inline-flex items-center px-2.5 py-1 rounded-full font-semibold border cursor-pointer transition-colors ${
                        splitView
                          ? "bg-[#091520] text-white border-[#091520] dark:bg-white dark:text-[#091520]"
                          : "bg-white/75 dark:bg-white/10 border-black/10 dark:border-white/15"
                      }`}
                    >
                      {splitView ? "Single View" : "Split View"}
                    </button>
                  )}
                  <span className="px-2.5 py-1 rounded-full bg-[#0f9a6e]/12 text-[#0f9a6e] dark:text-[#34d399] font-medium">
                    {audit.summary.confirmedCount} Confirmed
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-[#b7741a]/14 text-[#9a5b0c] dark:text-[#fbcf7d] font-medium">
                    {audit.summary.unclearCount} Unclear
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-[#c92a35]/12 text-[#c92a35] dark:text-[#fda4af] font-medium">
                    {audit.summary.missingCount} Missing
                  </span>
                </div>
              </div>

              {workspaceTab === "overview" && (
                <div className="flex flex-col gap-4">
                  <div className={splitView ? "grid grid-cols-1 lg:grid-cols-2 gap-4 items-start" : ""}>
                    <RedlineSourcePane
                      rawText={audit.rawText}
                      items={audit.items}
                      activeItemId={activeItemId}
                      onSelectItem={(id) => {
                        setActiveItemId(id);
                        if (!splitView) setWorkspaceTab("checklist");
                      }}
                    />
                    {splitView && (
                      <BriefEditorPane
                        audit={audit}
                        hourlyRate={studioProfile.defaultHourlyRate}
                        customExclusions={studioProfile.customExclusions}
                        activeItemId={activeItemId}
                        onSelectItem={setActiveItemId}
                        onChangeAudit={updateAuditWithHistory}
                        onSyncRawText={setRawText}
                        onSwitchDiscipline={(d) => void runAudit(rawText, d)}
                      />
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="workbench-surface rounded-xl p-4 sm:p-5 space-y-2.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#091520] dark:text-[#f1f5f9]">
                          Confirmed from Client
                        </span>
                        <span className="font-mono text-[11px] text-[#0f9a6e] dark:text-[#34d399]">
                          {audit.summary.confirmedCount} locked
                        </span>
                      </div>
                      {audit.items.filter((i) => i.status === "confirmed").length > 0 ? (
                        <ul className="space-y-1.5 text-xs">
                          {audit.items
                            .filter((i) => i.status === "confirmed")
                            .slice(0, 5)
                            .map((item) => (
                              <li
                                key={item.id}
                                onClick={() => {
                                  setActiveItemId(item.id);
                                  setWorkspaceTab("checklist");
                                }}
                                className="flex items-start gap-2 text-[#1c3749] dark:text-[#e2e8f0] hover:text-[#091520] dark:hover:text-white cursor-pointer"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5 text-[#0f9a6e] shrink-0 mt-0.5" />
                                <span>
                                  <strong className="font-medium">{item.title}</strong>
                                  {item.exactQuote ? (
                                    <span className="text-[#5a6b7a] dark:text-[#94a3b8]"> &ldquo;{item.exactQuote}&rdquo;</span>
                                  ) : null}
                                </span>
                              </li>
                            ))}
                        </ul>
                      ) : (
                        <p className="text-xs text-[#5a6b7a] dark:text-[#94a3b8]">
                          No concrete deliverables or deadlines confirmed yet.
                        </p>
                      )}
                    </div>

                    <div className="workbench-surface rounded-xl p-4 sm:p-5 space-y-2.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#091520] dark:text-[#f1f5f9]">
                          Top Blockers Before Quoting
                        </span>
                        <span className="font-mono text-[11px] text-[#c92a35] dark:text-[#fda4af]">
                          {audit.summary.unclearCount + audit.summary.missingCount} open
                        </span>
                      </div>
                      {audit.items.filter((i) => i.status !== "confirmed").length > 0 ? (
                        <ul className="space-y-1.5 text-xs">
                          {audit.items
                            .filter((i) => i.status !== "confirmed")
                            .slice(0, 5)
                            .map((item) => (
                              <li
                                key={item.id}
                                onClick={() => {
                                  setActiveItemId(item.id);
                                  setWorkspaceTab("checklist");
                                }}
                                className="flex items-start justify-between gap-2 text-[#1c3749] dark:text-[#e2e8f0] hover:text-[#091520] dark:hover:text-white cursor-pointer"
                              >
                                <span className="truncate">&bull; {item.title}</span>
                                <span
                                  className={`shrink-0 text-[10.5px] font-medium px-1.5 py-0.5 rounded ${
                                    item.status === "missing"
                                      ? "bg-[#c92a35]/10 text-[#c92a35] dark:text-[#fda4af]"
                                      : "bg-[#b7741a]/12 text-[#9a5b0c] dark:text-[#fbcf7d]"
                                  }`}
                                >
                                  {item.status === "missing" ? "Missing" : "Unclear"}
                                </span>
                              </li>
                            ))}
                        </ul>
                      ) : (
                        <p className="text-xs text-[#0f9a6e] dark:text-[#34d399]">
                          All blockers resolved — ready to lock SOW!
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="workbench-surface rounded-xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-0.5">
                      <div className="text-sm font-semibold text-[#091520] dark:text-[#f1f5f9]">
                        {audit.summary.unclearCount + audit.summary.missingCount === 0
                          ? "Brief is ready to quote and lock"
                          : `${audit.summary.unclearCount + audit.summary.missingCount} details need clarification before quoting`}
                      </div>
                      <p className="text-xs text-[#3d5163] dark:text-[#cbd5e1]">
                        Review the checklist to fill answers inline, or copy prioritized questions for your client.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setWorkspaceTab("checklist")}
                        className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#091520] dark:bg-[#38bdf8] text-white dark:text-[#091520] cursor-pointer"
                      >
                        Review Checklist &rarr;
                      </button>
                      <button
                        type="button"
                        onClick={() => setWorkspaceTab("questions")}
                        className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-white/80 dark:bg-white/10 text-[#091520] dark:text-[#f1f5f9] border border-black/12 dark:border-white/15 cursor-pointer"
                      >
                        Client Questions ({audit.questions.length})
                      </button>
                    </div>
                  </div>

                  <CouncilAndSuggestions audit={audit} />
                </div>
              )}

              {workspaceTab === "checklist" && (
                <div id="brief-pane" className="scroll-mt-16">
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
              )}

              {workspaceTab === "questions" && (
                <div id="questions-pane" className="scroll-mt-16">
                  <QuestionsAndMergeSection
                    audit={audit}
                    onChangeAudit={updateAuditWithHistory}
                    onSelectItem={(id) => {
                      setActiveItemId(id);
                      setWorkspaceTab("checklist");
                    }}
                  />
                </div>
              )}

              {workspaceTab === "quote" && (
                <ScopeReadinessPanel
                  audit={audit}
                  onSelectItem={(id) => {
                    setActiveItemId(id);
                    setWorkspaceTab("checklist");
                  }}
                />
              )}

              <footer className="workbench-surface rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-[#3d5163]">
                <span>Lockinn • Span-Verified Brief Auditor • 221-Case Verified</span>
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
            </div>
          ))(examplePreview?.audit ?? audit)}
          </main>
        </div>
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
          <span className="font-medium text-[#091520]">briefready_Scope_of_Work.pdf downloaded</span>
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

      {audit && (
        <div className="no-print md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-black/10 dark:border-white/15 bg-white/90 dark:bg-[#0b1120]/90 backdrop-blur-md px-3 py-2 flex items-center justify-between gap-2 text-xs">
          <button
            type="button"
            onClick={() => setWorkspaceTab("questions")}
            className="flex-1 py-2 rounded-lg border border-black/15 dark:border-white/15 font-semibold text-[#091520] dark:text-white cursor-pointer"
          >
            Questions ({audit.questions.length})
          </button>
          <button
            type="button"
            onClick={() => downloadSowPdf(audit)}
            className="flex-1 py-2 rounded-lg bg-[#091520] dark:bg-white text-white dark:text-[#091520] font-semibold cursor-pointer"
          >
            Export SOW
          </button>
        </div>
      )}

      {audit && <PrintableSow audit={audit} studioLogoDataUrl={studioProfile.studioLogoDataUrl} />}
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
