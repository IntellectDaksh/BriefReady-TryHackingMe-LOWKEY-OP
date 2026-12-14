"use client";

import { useEffect, useState } from "react";
import { X, Mail, Lock, LogOut, Cloud, CheckCircle2 } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  userEmail: string | null;
  onAuthChange: (email: string | null, userId: string | null) => void;
}

export function AuthModal({ open, onClose, userEmail, onAuthChange }: AuthModalProps) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  const sb = getSupabaseBrowserClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    if (!sb) {
      setError("Cloud sync requires Supabase keys; local session mode remains active.");
      return;
    }
    setLoading(true);
    try {
      if (mode === "signup") {
        const { data, error: err } = await sb.auth.signUp({ email, password });
        if (err) throw err;
        if (data.user && data.session) {
          onAuthChange(data.user.email ?? email, data.user.id);
          onClose();
        } else {
          setMessage("Check your inbox to confirm your account, then sign in.");
        }
      } else {
        const { data, error: err } = await sb.auth.signInWithPassword({ email, password });
        if (err) throw err;
        onAuthChange(data.user?.email ?? email, data.user?.id ?? null);
        onClose();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    if (!sb) return;
    await sb.auth.signOut();
    onAuthChange(null, null);
    onClose();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-black/10 dark:border-white/15 bg-white dark:bg-[#0d172a] p-6 shadow-2xl text-[#091520] dark:text-[#f1f5f9]"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Cloud className="w-4 h-4 text-[#0284c7] dark:text-[#38bdf8]" />
            <h2 className="font-display font-bold text-base text-[#091520] dark:text-[#f1f5f9]">
              {userEmail ? "Cloud Sync Account" : "Sign In for Cloud Sync"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close auth modal"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-[#091520] dark:text-[#f1f5f9] bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/20 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>Close</span>
          </button>
        </div>

        {userEmail ? (
          <div className="space-y-4">
            <div className="flex items-center gap-2.5 p-3 rounded-xl bg-[#0f9a6e]/10 border border-[#0f9a6e]/25 text-xs">
              <CheckCircle2 className="w-4 h-4 text-[#0f9a6e] shrink-0" />
              <div>
                <div className="font-semibold">Signed in as {userEmail}</div>
                <div className="text-[#5a6b7a]">Project rooms, studio lexicon &amp; effort calibration sync automatically.</div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#c92a35]/10 text-[#c92a35] border border-[#c92a35]/25 hover:bg-[#c92a35]/15 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <p className="text-xs text-[#4a5d6e] dark:text-[#cbd5e1]">
              BriefReady works locally without an account. Sign in to sync project rooms, SOW snapshots, and calibrated rates across devices.
            </p>
            <div className="flex gap-1 p-1 rounded-lg bg-black/5 dark:bg-white/8 text-xs font-medium">
              <button
                type="button"
                onClick={() => setMode("signin")}
                className={`flex-1 py-1.5 rounded-md cursor-pointer ${mode === "signin" ? "bg-white dark:bg-[#1e293b] text-[#091520] dark:text-[#f1f5f9] shadow-sm font-semibold" : "text-[#5a6b7a] dark:text-[#94a3b8]"}`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setMode("signup")}
                className={`flex-1 py-1.5 rounded-md cursor-pointer ${mode === "signup" ? "bg-white dark:bg-[#1e293b] text-[#091520] dark:text-[#f1f5f9] shadow-sm font-semibold" : "text-[#5a6b7a] dark:text-[#94a3b8]"}`}
              >
                Create Account
              </button>
            </div>
            <label className="block text-xs font-medium text-[#091520] dark:text-[#f1f5f9]">
              Email
              <div className="mt-1 flex items-center gap-2 px-3 py-2 rounded-xl border border-[rgba(28,55,73,0.18)] dark:border-white/15 bg-white dark:bg-[#132038]">
                <Mail className="w-3.5 h-3.5 text-[#5a6b7a] dark:text-[#94a3b8]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@studio.com"
                  className="w-full bg-transparent text-xs text-[#091520] dark:text-[#f1f5f9] placeholder:text-[#6b7c8c] dark:placeholder:text-[#94a3b8] outline-none"
                />
              </div>
            </label>
            <label className="block text-xs font-medium text-[#091520] dark:text-[#f1f5f9]">
              Password
              <div className="mt-1 flex items-center gap-2 px-3 py-2 rounded-xl border border-[rgba(28,55,73,0.18)] dark:border-white/15 bg-white dark:bg-[#132038]">
                <Lock className="w-3.5 h-3.5 text-[#5a6b7a] dark:text-[#94a3b8]" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="w-full bg-transparent text-xs text-[#091520] dark:text-[#f1f5f9] placeholder:text-[#6b7c8c] dark:placeholder:text-[#94a3b8] outline-none"
                />
              </div>
            </label>
            {error && <div className="text-xs text-[#c92a35] bg-[#c92a35]/10 px-3 py-2 rounded-lg">{error}</div>}
            {message && <div className="text-xs text-[#0f9a6e] bg-[#0f9a6e]/10 px-3 py-2 rounded-lg">{message}</div>}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl text-xs font-semibold bg-[#091520] dark:bg-[#38bdf8] text-white dark:text-[#091520] hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              {loading ? "Authenticating..." : mode === "signin" ? "Sign In" : "Create Account"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
