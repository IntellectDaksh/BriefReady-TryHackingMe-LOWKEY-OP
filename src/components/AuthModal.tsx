"use client";

import { useEffect } from "react";
import { Cloud, X } from "lucide-react";
import { AuthFormCard } from "@/components/AuthFormCard";

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  userEmail: string | null;
  onAuthChange: (email: string | null, userId: string | null) => void;
}

export function AuthModal({ open, onClose, userEmail, onAuthChange }: AuthModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-black/10 dark:border-white/15 bg-white dark:bg-[#0d172a] p-6 shadow-2xl text-[#091520] dark:text-[#f1f5f9] space-y-4"
      >
        <div className="flex items-center justify-between">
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

        <AuthFormCard
          userEmail={userEmail}
          onAuthChange={onAuthChange}
          onSuccess={onClose}
          onEnterDemo={onClose}
        />
      </div>
    </div>
  );
}
