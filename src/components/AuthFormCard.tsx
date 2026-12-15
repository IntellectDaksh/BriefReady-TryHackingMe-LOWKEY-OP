"use client";

import { useState } from "react";
import { CheckCircle2, Eye, EyeOff, Lock, LogOut, Mail, Sparkles } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

interface AuthFormCardProps {
  userEmail: string | null;
  onAuthChange: (email: string | null, userId: string | null) => void;
  onSuccess?: () => void;
  onEnterDemo?: () => void;
  prefillEmail?: string;
  prefillPassword?: string;
}

export function AuthFormCard({
  userEmail,
  onAuthChange,
  onSuccess,
  onEnterDemo,
  prefillEmail = "",
  prefillPassword = "",
}: AuthFormCardProps) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState(prefillEmail);
  const [password, setPassword] = useState(prefillPassword);
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const sb = getSupabaseBrowserClient();

  const handleGoogle = async () => {
    setError(null);
    if (!sb) {
      setError("Supabase not configured in this environment. Use Demo Workspace below.");
      return;
    }
    setLoading(true);
    const redirectTo = `${window.location.origin}/app`;
    const { error: err } = await sb.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo },
    });
    if (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    if (!sb) {
      setError("Cloud sync requires Supabase; use Demo Workspace for instant local access.");
      return;
    }
    setLoading(true);
    try {
      if (mode === "signup") {
        const { data, error: err } = await sb.auth.signUp({
          email: email.trim().toLowerCase(),
          password,
          options: { emailRedirectTo: `${window.location.origin}/app` },
        });
        if (err) throw err;
        if (data.user && data.session) {
          onAuthChange(data.user.email ?? email, data.user.id);
          onSuccess?.();
        } else {
          setMessage("Check your inbox to confirm your email, then sign in.");
        }
      } else {
        const { data, error: err } = await sb.auth.signInWithPassword({
          email: email.trim().toLowerCase(),
          password,
        });
        if (err) throw err;
        onAuthChange(data.user?.email ?? email, data.user?.id ?? null);
        onSuccess?.();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    if (!sb) return;
    await sb.auth.signOut();
    onAuthChange(null, null);
    onSuccess?.();
  };

  if (userEmail) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3 p-3.5 rounded-xl bg-[#0f9a6e]/12 border border-[#0f9a6e]/30 text-xs">
          <CheckCircle2 className="w-4 h-4 text-[#0f9a6e] shrink-0" />
          <div>
            <div className="font-semibold text-[#091520] dark:text-[#f1f5f9]">
              Signed in as {userEmail}
            </div>
            <div className="text-[#4a5d6e] dark:text-[#cbd5e1] mt-0.5">
              Project rooms, SHA-256 SOW locks &amp; calibrated rates sync automatically.
            </div>
          </div>
        </div>
        <a
          href="/app"
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#4F46E5] text-white hover:bg-[#4338CA] transition-colors cursor-pointer"
        >
          Go to Workbench &rarr;
        </a>
        <button
          type="button"
          onClick={handleSignOut}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#c92a35]/10 text-[#c92a35] dark:text-[#fda4af] border border-[#c92a35]/25 hover:bg-[#c92a35]/15 cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <button
        type="button"
        disabled={loading}
        onClick={handleGoogle}
        className="w-full h-11 inline-flex items-center justify-center gap-2.5 rounded-xl border border-black/15 dark:border-white/15 bg-white dark:bg-[#132038] text-[#091520] dark:text-[#f1f5f9] text-xs font-semibold hover:bg-black/[0.03] dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
          <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
          <path fill="#34A853" d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.09.73-2.49 1.16-4.22 1.16-3.24 0-5.99-2.19-6.97-5.13H1.03v3.14C3.04 21.14 7.21 24 12 24Z" />
          <path fill="#FBBC05" d="M5.03 14.02A7.18 7.18 0 0 1 4.65 12c0-.7.13-1.38.38-2.02V6.84H1.03A11.98 11.98 0 0 0 0 12c0 1.94.46 3.77 1.03 5.16l4-3.14Z" />
          <path fill="#EA4335" d="M12 4.85c1.8 0 3.41.62 4.68 1.83l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.04 2.86 1.03 6.84l4 3.14c.98-2.94 3.73-5.13 6.97-5.13Z" />
        </svg>
        Continue with Google
      </button>

      <div className="flex items-center gap-3 text-[11px] text-[#5a6b7a] dark:text-[#94a3b8]">
        <div className="h-px flex-1 bg-black/10 dark:bg-white/12" />
        <span>or continue with email</span>
        <div className="h-px flex-1 bg-black/10 dark:bg-white/12" />
      </div>

      <div className="flex gap-1 p-1 rounded-xl bg-black/5 dark:bg-white/8 text-xs font-medium">
        <button
          type="button"
          onClick={() => setMode("signin")}
          className={`flex-1 py-1.5 rounded-lg cursor-pointer ${
            mode === "signin"
              ? "bg-white dark:bg-[#1e293b] text-[#091520] dark:text-[#f1f5f9] shadow-sm font-semibold"
              : "text-[#5a6b7a] dark:text-[#94a3b8]"
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => setMode("signup")}
          className={`flex-1 py-1.5 rounded-lg cursor-pointer ${
            mode === "signup"
              ? "bg-white dark:bg-[#1e293b] text-[#091520] dark:text-[#f1f5f9] shadow-sm font-semibold"
              : "text-[#5a6b7a] dark:text-[#94a3b8]"
          }`}
        >
          Create Account
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <label className="block text-xs font-medium text-[#091520] dark:text-[#f1f5f9]">
          Email address
          <div className="mt-1 flex items-center gap-2 px-3 h-10 rounded-xl border border-black/15 dark:border-white/15 bg-white dark:bg-[#132038] focus-within:border-[#0284c7] dark:focus-within:border-[#38bdf8]">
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
          <div className="mt-1 flex items-center gap-2 px-3 h-10 rounded-xl border border-black/15 dark:border-white/15 bg-white dark:bg-[#132038] focus-within:border-[#0284c7] dark:focus-within:border-[#38bdf8]">
            <Lock className="w-3.5 h-3.5 text-[#5a6b7a] dark:text-[#94a3b8]" />
            <input
              type={showPass ? "text" : "password"}
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min 6 characters"
              className="w-full bg-transparent text-xs text-[#091520] dark:text-[#f1f5f9] placeholder:text-[#6b7c8c] dark:placeholder:text-[#94a3b8] outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPass((v) => !v)}
              aria-label={showPass ? "Hide password" : "Show password"}
              className="text-[#5a6b7a] dark:text-[#94a3b8] hover:text-[#091520] dark:hover:text-[#f1f5f9] cursor-pointer"
            >
              {showPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            </button>
          </div>
        </label>

        {error && (
          <div className="text-xs text-[#c92a35] dark:text-[#fda4af] bg-[#c92a35]/10 px-3 py-2 rounded-lg border border-[#c92a35]/20">
            {error}
          </div>
        )}
        {message && (
          <div className="text-xs text-[#0f9a6e] dark:text-[#34d399] bg-[#0f9a6e]/10 px-3 py-2 rounded-lg border border-[#0f9a6e]/20">
            {message}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full h-10 rounded-xl text-xs font-semibold bg-[#091520] dark:bg-[#38bdf8] text-white dark:text-[#091520] hover:opacity-90 disabled:opacity-50 cursor-pointer"
        >
          {loading ? "Authenticating..." : mode === "signin" ? "Sign In" : "Create Account"}
        </button>
      </form>

      {onEnterDemo && (
        <button
          type="button"
          onClick={onEnterDemo}
          className="w-full h-9 inline-flex items-center justify-center gap-1.5 rounded-xl text-xs font-semibold border border-[#0f9a6e]/30 bg-[#0f9a6e]/10 text-[#0f9a6e] dark:text-[#34d399] hover:bg-[#0f9a6e]/15 cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          Open Judge Demo Workspace (No Login Needed)
        </button>
      )}
    </div>
  );
}
