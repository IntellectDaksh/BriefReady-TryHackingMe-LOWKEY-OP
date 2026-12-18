"use client";

import { useEffect, useState } from "react";
import { X, Plus, Trash2, Sliders, ShieldAlert, TrendingUp } from "lucide-react";
import { DISCIPLINE_LABELS, type CreativeDiscipline } from "@/lib/briefready/types";
import {
  computeCalibratedFactor,
  type StudioLexiconRule,
  type StudioProfile,
} from "@/lib/briefready/studioProfile";

interface StudioRulesModalProps {
  open: boolean;
  onClose: () => void;
  profile: StudioProfile;
  currentDiscipline: CreativeDiscipline;
  currentEstimatedHours: number;
  currentMultiplier: number;
  onSaveProfile: (next: StudioProfile, actualEntry?: { discipline: CreativeDiscipline; estimatedHours: number; actualHours: number; multiplierUsed: number }) => void;
}

export function StudioRulesModal({
  open,
  onClose,
  profile,
  currentDiscipline,
  currentEstimatedHours,
  currentMultiplier,
  onSaveProfile,
}: StudioRulesModalProps) {
  const [phrase, setPhrase] = useState("");
  const [prompt, setPrompt] = useState("");
  const [exclusion, setExclusion] = useState("");
  const [actualHoursInput, setActualHoursInput] = useState("");

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const cal = computeCalibratedFactor(profile.effortActuals, currentDiscipline);

  const addRule = () => {
    if (!phrase.trim()) return;
    const rule: StudioLexiconRule = {
      id: `${Date.now()}`,
      phrase: phrase.trim(),
      prompt: prompt.trim() || `Clarify exact requirements for "${phrase.trim()}".`,
      category: "scope",
    };
    onSaveProfile({ ...profile, customLexicon: [...profile.customLexicon, rule] });
    setPhrase("");
    setPrompt("");
  };

  const removeRule = (id: string) => {
    onSaveProfile({
      ...profile,
      customLexicon: profile.customLexicon.filter((r) => r.id !== id),
    });
  };

  const addExclusion = () => {
    if (!exclusion.trim()) return;
    onSaveProfile({
      ...profile,
      customExclusions: [...profile.customExclusions, exclusion.trim()],
    });
    setExclusion("");
  };

  const removeExclusion = (idx: number) => {
    onSaveProfile({
      ...profile,
      customExclusions: profile.customExclusions.filter((_, i) => i !== idx),
    });
  };

  const logActual = () => {
    const actual = Number(actualHoursInput);
    if (!actual || actual <= 0) return;
    const entry = {
      id: `${Date.now()}`,
      discipline: currentDiscipline,
      estimatedHours: Math.max(1, currentEstimatedHours),
      actualHours: actual,
      multiplierUsed: currentMultiplier,
      createdAt: new Date().toISOString(),
    };
    onSaveProfile(
      { ...profile, effortActuals: [entry, ...profile.effortActuals] },
      {
        discipline: currentDiscipline,
        estimatedHours: entry.estimatedHours,
        actualHours: actual,
        multiplierUsed: currentMultiplier,
      }
    );
    setActualHoursInput("");
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl max-h-[88vh] overflow-y-auto rounded-2xl border border-black/10 dark:border-white/15 bg-white dark:bg-[#0d172a] p-5 shadow-2xl text-[#091520] dark:text-[#f1f5f9] space-y-5"
      >
        <div className="flex items-center justify-between border-b border-black/10 dark:border-white/12 pb-3">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#0284c7] dark:text-[#38bdf8]" />
            <h2 className="font-display font-bold text-base text-[#091520] dark:text-[#f1f5f9]">
              Studio Lexicon &amp; Effort Calibration
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close studio rules"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-[#091520] dark:text-[#f1f5f9] bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/20 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>Close</span>
          </button>
        </div>

        {/* Calibration */}
        <section className="space-y-2 p-3.5 rounded-xl bg-[#0284c7]/10 dark:bg-[#38bdf8]/10 border border-[#0284c7]/25 dark:border-[#38bdf8]/25">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#091520] dark:text-[#f1f5f9]">
              <TrendingUp className="w-3.5 h-3.5 text-[#0284c7] dark:text-[#38bdf8]" />
              Effort Calibration ({DISCIPLINE_LABELS[currentDiscipline]})
            </div>
            <span className="font-mono text-[11px] font-semibold text-[#0284c7] dark:text-[#38bdf8]">
              {cal.sampleCount > 0 ? `${cal.factor}x (${cal.sampleCount} logged)` : "1.0x (Baseline)"}
            </span>
          </div>
          <p className="text-[11.5px] text-[#4a5d6e] dark:text-[#cbd5e1]">
            Log actual hours spent after finishing a project (est. {currentEstimatedHours}h) to calibrate future quotes automatically.
          </p>
          <div className="flex gap-2">
            <input
              type="number"
              min={1}
              value={actualHoursInput}
              onChange={(e) => setActualHoursInput(e.target.value)}
              placeholder={`Actual hours spent (est. ${currentEstimatedHours}h)`}
              className="flex-1 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#132038] text-[#091520] dark:text-[#f1f5f9] placeholder:text-[#6b7c8c] dark:placeholder:text-[#94a3b8] px-3 py-1.5 text-xs outline-none focus:border-[#38bdf8]"
            />
            <button
              type="button"
              onClick={logActual}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#091520] dark:bg-[#38bdf8] text-white dark:text-[#091520] cursor-pointer"
            >
              Log Actual
            </button>
          </div>
        </section>

        {/* Custom Lexicon */}
        <section className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#091520] dark:text-[#f1f5f9]">
            <ShieldAlert className="w-3.5 h-3.5 text-[#b7741a] dark:text-[#fbcf7d]" />
            Custom Red-Flag Phrases
          </div>
          <div className="grid sm:grid-cols-2 gap-2">
            <input
              type="text"
              value={phrase}
              onChange={(e) => setPhrase(e.target.value)}
              placeholder='Trigger phrase (e.g. "ASAP", "unlimited")'
              className="rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#132038] text-[#091520] dark:text-[#f1f5f9] placeholder:text-[#6b7c8c] dark:placeholder:text-[#94a3b8] px-3 py-1.5 text-xs outline-none focus:border-[#38bdf8]"
            />
            <div className="flex gap-1.5">
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Question to ask client..."
                className="flex-1 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#132038] text-[#091520] dark:text-[#f1f5f9] placeholder:text-[#6b7c8c] dark:placeholder:text-[#94a3b8] px-3 py-1.5 text-xs outline-none focus:border-[#38bdf8]"
              />
              <button
                type="button"
                onClick={addRule}
                aria-label="Add rule"
                className="px-2.5 py-1.5 rounded-lg bg-[#091520] dark:bg-[#38bdf8] text-white dark:text-[#091520] text-xs cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
          {profile.customLexicon.length > 0 && (
            <div className="space-y-1.5 pt-1">
              {profile.customLexicon.map((r) => (
                <div key={r.id} className="flex items-center justify-between text-xs px-3 py-1.5 rounded-lg bg-black/5 dark:bg-white/8 text-[#091520] dark:text-[#f1f5f9]">
                  <div>
                    <span className="font-semibold">&ldquo;{r.phrase}&rdquo;</span> &rarr;{" "}
                    <span className="text-[#4a5d6e] dark:text-[#cbd5e1]">{r.prompt}</span>
                  </div>
                  <button type="button" onClick={() => removeRule(r.id)} className="text-[#c92a35] dark:text-[#fb7185] cursor-pointer">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Custom Exclusions */}
        <section className="space-y-2">
          <div className="text-xs font-bold text-[#091520] dark:text-[#f1f5f9]">Default Out-of-Scope Shield Clauses</div>
          <div className="flex gap-2">
            <input
              type="text"
              value={exclusion}
              onChange={(e) => setExclusion(e.target.value)}
              placeholder='e.g. "Paid font/stock licensing billed separately"'
              className="flex-1 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#132038] text-[#091520] dark:text-[#f1f5f9] placeholder:text-[#6b7c8c] dark:placeholder:text-[#94a3b8] px-3 py-1.5 text-xs outline-none focus:border-[#38bdf8]"
            />
            <button
              type="button"
              onClick={addExclusion}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#091520] dark:bg-[#38bdf8] text-white dark:text-[#091520] cursor-pointer"
            >
              Add
            </button>
          </div>
          {profile.customExclusions.length > 0 && (
            <div className="space-y-1 pt-1">
              {profile.customExclusions.map((ex, i) => (
                <div key={`${ex}-${i}`} className="flex items-center justify-between text-xs px-3 py-1.5 rounded-lg bg-black/5 dark:bg-white/8 text-[#091520] dark:text-[#f1f5f9]">
                  <span>{ex}</span>
                  <button type="button" onClick={() => removeExclusion(i)} className="text-[#c92a35] dark:text-[#fb7185] cursor-pointer">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 4. Studio Logo for Branded SOW PDF */}
        <section className="space-y-2 pt-3 border-t border-black/10 dark:border-white/10">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-semibold text-[#091520] dark:text-[#f1f5f9]">
                Studio Logo (SOW Cover Branding)
              </h3>
              <p className="text-[11px] text-[#4a5d6e] dark:text-[#94a3b8]">
                Optional PNG/JPG shown on exported SOW PDF headers.
              </p>
            </div>
            <div className="flex items-center gap-2">
              {profile.studioLogoDataUrl && (
                <>
                  <img
                    src={profile.studioLogoDataUrl}
                    alt="Studio logo"
                    className="h-7 w-auto rounded border border-black/10 dark:border-white/15 bg-white p-0.5"
                  />
                  <button
                    type="button"
                    onClick={() => onSaveProfile({ ...profile, studioLogoDataUrl: undefined })}
                    className="text-[11px] text-[#c92a35] dark:text-[#fb7185] hover:underline cursor-pointer"
                  >
                    Remove
                  </button>
                </>
              )}
              <label className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-black/15 dark:border-white/15 bg-black/5 dark:bg-white/10 text-[#091520] dark:text-[#f1f5f9] hover:bg-black/10 cursor-pointer">
                Upload Logo
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => {
                      if (typeof reader.result === "string") {
                        onSaveProfile({ ...profile, studioLogoDataUrl: reader.result });
                      }
                    };
                    reader.readAsDataURL(file);
                  }}
                />
              </label>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
