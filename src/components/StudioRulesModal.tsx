"use client";

import { useEffect, useState } from "react";
import { X, Plus, Trash2, Sliders, ShieldAlert, TrendingUp, DollarSign, FileText } from "lucide-react";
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
  onSaveProfile: (
    next: StudioProfile,
    actualEntry?: {
      discipline: CreativeDiscipline;
      estimatedHours: number;
      actualHours: number;
      multiplierUsed: number;
    }
  ) => void;
}

const FLAG_PRESETS: Array<{ phrase: string; prompt: string }> = [
  { phrase: "unlimited", prompt: "Cap revision rounds or define an hourly overage rate." },
  { phrase: "quick tweak", prompt: "Define what counts as a minor tweak vs a billed change request." },
  { phrase: "make it pop", prompt: "Ask for 2-3 visual references showing the exact style expected." },
];

const EXCLUSION_PRESETS = [
  "Paid fonts & stock licensing billed separately",
  "Hosting, domain & third-party API fees excluded",
  "Copywriting & photography provided by client",
];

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
  const [rateInput, setRateInput] = useState(String(profile.defaultHourlyRate));

  useEffect(() => {
    setRateInput(String(profile.defaultHourlyRate));
  }, [profile.defaultHourlyRate, open]);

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
  const deltaPct = Math.round((cal.factor - 1) * 100);
  const calBadge =
    cal.sampleCount === 0
      ? "1.0x — Default"
      : deltaPct === 0
        ? "1.0x — On target"
        : deltaPct > 0
          ? `${cal.factor}x — Adds +${deltaPct}% buffer`
          : `${cal.factor}x — Reduces ${deltaPct}%`;

  const disciplineActuals = profile.effortActuals.filter((a) => a.discipline === currentDiscipline);

  const saveRate = () => {
    const parsed = Number(rateInput);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setRateInput(String(profile.defaultHourlyRate));
      return;
    }
    const rounded = Math.round(parsed);
    if (rounded !== profile.defaultHourlyRate) {
      onSaveProfile({ ...profile, defaultHourlyRate: rounded });
    }
  };

  const addRule = (customPhrase?: string, customPrompt?: string) => {
    const cleanPhrase = (customPhrase ?? phrase).trim();
    if (!cleanPhrase) return;
    if (profile.customLexicon.some((r) => r.phrase.toLowerCase() === cleanPhrase.toLowerCase())) {
      return;
    }
    const rule: StudioLexiconRule = {
      id: `${Date.now()}`,
      phrase: cleanPhrase,
      prompt: (customPrompt ?? prompt).trim() || `Clarify exact requirements for "${cleanPhrase}".`,
      category: "scope",
    };
    onSaveProfile({ ...profile, customLexicon: [...profile.customLexicon, rule] });
    if (!customPhrase) {
      setPhrase("");
      setPrompt("");
    }
  };

  const removeRule = (id: string) => {
    onSaveProfile({
      ...profile,
      customLexicon: profile.customLexicon.filter((r) => r.id !== id),
    });
  };

  const addExclusion = (preset?: string) => {
    const clean = (preset ?? exclusion).trim();
    if (!clean) return;
    if (profile.customExclusions.some((ex) => ex.toLowerCase() === clean.toLowerCase())) return;
    onSaveProfile({
      ...profile,
      customExclusions: [...profile.customExclusions, clean],
    });
    if (!preset) setExclusion("");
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

  const removeActual = (id: string) => {
    onSaveProfile({
      ...profile,
      effortActuals: profile.effortActuals.filter((a) => a.id !== id),
    });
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
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-black/10 dark:border-white/12 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-[#0284c7] dark:text-[#38bdf8]" />
              <h2 className="font-display font-bold text-base text-[#091520] dark:text-[#f1f5f9]">
                Studio Settings
              </h2>
            </div>
            <p className="text-[11.5px] text-[#4a5d6e] dark:text-[#94a3b8] mt-0.5">
              Customize your default rate, auto-flagged client words, PDF exclusions, and branding.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close studio settings"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-[#091520] dark:text-[#f1f5f9] bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/20 cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
            <span>Close</span>
          </button>
        </div>

        {/* 1. Default Hourly Rate */}
        <section className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-black/[0.03] dark:bg-white/[0.04] border border-black/10 dark:border-white/10">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#091520] dark:text-[#f1f5f9]">
              <DollarSign className="w-3.5 h-3.5 text-[#0284c7] dark:text-[#38bdf8]" />
              Default Hourly Rate
            </div>
            <p className="text-[11px] text-[#4a5d6e] dark:text-[#94a3b8] mt-0.5">
              Used as the starting rate in Quote &amp; Milestones.
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-mono text-[#4a5d6e] dark:text-[#94a3b8]">$/hr</span>
            <input
              type="number"
              min={1}
              value={rateInput}
              onChange={(e) => setRateInput(e.target.value)}
              onBlur={saveRate}
              onKeyDown={(e) => e.key === "Enter" && saveRate()}
              className="w-20 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#132038] text-[#091520] dark:text-[#f1f5f9] px-2.5 py-1.5 text-xs font-mono text-right outline-none focus:border-[#38bdf8]"
            />
          </div>
        </section>

        {/* 2. Quote Accuracy (Effort Calibration) */}
        <section className="space-y-2.5 p-3.5 rounded-xl bg-[#0284c7]/10 dark:bg-[#38bdf8]/10 border border-[#0284c7]/25 dark:border-[#38bdf8]/25">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#091520] dark:text-[#f1f5f9]">
              <TrendingUp className="w-3.5 h-3.5 text-[#0284c7] dark:text-[#38bdf8]" />
              Quote Accuracy ({DISCIPLINE_LABELS[currentDiscipline]})
            </div>
            <span className="font-mono text-[11px] font-semibold text-[#0284c7] dark:text-[#38bdf8]">
              {calBadge}
            </span>
          </div>
          <p className="text-[11.5px] text-[#4a5d6e] dark:text-[#cbd5e1]">
            Optional: after finishing a project, log how many hours it actually took vs. the {currentEstimatedHours}h estimate so future quotes adjust to your real pace.
          </p>
          <div className="flex gap-2">
            <input
              type="number"
              min={1}
              value={actualHoursInput}
              onChange={(e) => setActualHoursInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && logActual()}
              placeholder={`Actual hours (vs. ${currentEstimatedHours}h est.)`}
              className="flex-1 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#132038] text-[#091520] dark:text-[#f1f5f9] placeholder:text-[#6b7c8c] dark:placeholder:text-[#94a3b8] px-3 py-1.5 text-xs outline-none focus:border-[#38bdf8]"
            />
            <button
              type="button"
              onClick={logActual}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#091520] dark:bg-[#38bdf8] text-white dark:text-[#091520] cursor-pointer"
            >
              Save
            </button>
          </div>
          {disciplineActuals.length > 0 && (
            <div className="space-y-1 pt-1">
              {disciplineActuals.slice(0, 4).map((a) => (
                <div
                  key={a.id}
                  className="flex items-center justify-between text-[11px] px-2.5 py-1 rounded-md bg-white/70 dark:bg-black/20"
                >
                  <span className="font-mono text-[#091520] dark:text-[#e2e8f0]">
                    Est. {a.estimatedHours}h &rarr; Actual {a.actualHours}h
                  </span>
                  <button
                    type="button"
                    onClick={() => removeActual(a.id)}
                    aria-label="Remove entry"
                    className="text-[#c92a35] dark:text-[#fb7185] cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 3. Custom Red-Flag Words */}
        <section className="space-y-2">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#091520] dark:text-[#f1f5f9]">
              <ShieldAlert className="w-3.5 h-3.5 text-[#b7741a] dark:text-[#fbcf7d]" />
              Words to Auto-Flag
            </div>
            <p className="text-[11px] text-[#4a5d6e] dark:text-[#94a3b8] mt-0.5">
              Whenever a client message contains these words, Lockinn highlights them and adds your question to the checklist.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {FLAG_PRESETS.map((preset) => {
              const exists = profile.customLexicon.some(
                (r) => r.phrase.toLowerCase() === preset.phrase.toLowerCase()
              );
              return (
                <button
                  key={preset.phrase}
                  type="button"
                  disabled={exists}
                  onClick={() => addRule(preset.phrase, preset.prompt)}
                  className={`px-2 py-0.5 rounded-full text-[11px] border transition-colors ${
                    exists
                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 cursor-default"
                      : "border-black/15 dark:border-white/15 bg-black/[0.03] dark:bg-white/[0.06] hover:bg-black/[0.08] dark:hover:bg-white/[0.12] cursor-pointer"
                  }`}
                >
                  {exists ? "Added: " : "+ "}
                  &ldquo;{preset.phrase}&rdquo;
                </button>
              );
            })}
          </div>
          <div className="grid sm:grid-cols-2 gap-2">
            <input
              type="text"
              value={phrase}
              onChange={(e) => setPhrase(e.target.value)}
              placeholder='Custom word (e.g. "ASAP")'
              className="rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#132038] text-[#091520] dark:text-[#f1f5f9] placeholder:text-[#6b7c8c] dark:placeholder:text-[#94a3b8] px-3 py-1.5 text-xs outline-none focus:border-[#38bdf8]"
            />
            <div className="flex gap-1.5">
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addRule()}
                placeholder="Question to ask client..."
                className="flex-1 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#132038] text-[#091520] dark:text-[#f1f5f9] placeholder:text-[#6b7c8c] dark:placeholder:text-[#94a3b8] px-3 py-1.5 text-xs outline-none focus:border-[#38bdf8]"
              />
              <button
                type="button"
                onClick={() => addRule()}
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
                <div
                  key={r.id}
                  className="flex items-center justify-between gap-2 text-xs px-3 py-1.5 rounded-lg bg-black/5 dark:bg-white/8 text-[#091520] dark:text-[#f1f5f9]"
                >
                  <div>
                    <span className="font-semibold">&ldquo;{r.phrase}&rdquo;</span> &rarr;{" "}
                    <span className="text-[#4a5d6e] dark:text-[#cbd5e1]">{r.prompt}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeRule(r.id)}
                    aria-label={`Remove ${r.phrase}`}
                    className="text-[#c92a35] dark:text-[#fb7185] cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 4. Auto-Included PDF Exclusions */}
        <section className="space-y-2">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#091520] dark:text-[#f1f5f9]">
              <FileText className="w-3.5 h-3.5 text-[#0284c7] dark:text-[#38bdf8]" />
              Default PDF Exclusions
            </div>
            <p className="text-[11px] text-[#4a5d6e] dark:text-[#94a3b8] mt-0.5">
              Automatically attached as &ldquo;Not Included&rdquo; in every SOW PDF you export.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {EXCLUSION_PRESETS.map((preset) => {
              const exists = profile.customExclusions.some(
                (ex) => ex.toLowerCase() === preset.toLowerCase()
              );
              return (
                <button
                  key={preset}
                  type="button"
                  disabled={exists}
                  onClick={() => addExclusion(preset)}
                  className={`px-2 py-0.5 rounded-full text-[11px] border transition-colors ${
                    exists
                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 cursor-default"
                      : "border-black/15 dark:border-white/15 bg-black/[0.03] dark:bg-white/[0.06] hover:bg-black/[0.08] dark:hover:bg-white/[0.12] cursor-pointer"
                  }`}
                >
                  {exists ? "Added: " : "+ "}
                  {preset}
                </button>
              );
            })}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={exclusion}
              onChange={(e) => setExclusion(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addExclusion()}
              placeholder='e.g. "Weekend support not included"'
              className="flex-1 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#132038] text-[#091520] dark:text-[#f1f5f9] placeholder:text-[#6b7c8c] dark:placeholder:text-[#94a3b8] px-3 py-1.5 text-xs outline-none focus:border-[#38bdf8]"
            />
            <button
              type="button"
              onClick={() => addExclusion()}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#091520] dark:bg-[#38bdf8] text-white dark:text-[#091520] cursor-pointer"
            >
              Add
            </button>
          </div>
          {profile.customExclusions.length > 0 && (
            <div className="space-y-1 pt-1">
              {profile.customExclusions.map((ex, i) => (
                <div
                  key={`${ex}-${i}`}
                  className="flex items-center justify-between gap-2 text-xs px-3 py-1.5 rounded-lg bg-black/5 dark:bg-white/8 text-[#091520] dark:text-[#f1f5f9]"
                >
                  <span>{ex}</span>
                  <button
                    type="button"
                    onClick={() => removeExclusion(i)}
                    aria-label="Remove exclusion"
                    className="text-[#c92a35] dark:text-[#fb7185] cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 5. Studio Logo */}
        <section className="space-y-2 pt-3 border-t border-black/10 dark:border-white/10">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-semibold text-[#091520] dark:text-[#f1f5f9]">
                Studio Logo (SOW PDF Header)
              </h3>
              <p className="text-[11px] text-[#4a5d6e] dark:text-[#94a3b8]">
                Shown at the top of every exported SOW PDF.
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
