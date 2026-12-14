"use client";

import { useState } from "react";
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="w-full max-w-xl max-h-[88vh] overflow-y-auto rounded-2xl border border-white/20 bg-white dark:bg-[#0b1322] p-5 shadow-2xl text-[#091520] space-y-5">
        <div className="flex items-center justify-between border-b border-black/10 pb-3">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#0284c7]" />
            <h2 className="font-display font-bold text-base">Studio Lexicon &amp; Effort Calibration</h2>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-black/5 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Calibration */}
        <section className="space-y-2 p-3.5 rounded-xl bg-[#0284c7]/8 border border-[#0284c7]/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-bold">
              <TrendingUp className="w-3.5 h-3.5 text-[#0284c7]" />
              Effort Calibration ({DISCIPLINE_LABELS[currentDiscipline]})
            </div>
            <span className="font-mono text-[11px] font-semibold text-[#0284c7]">
              {cal.sampleCount > 0 ? `${cal.factor}x (${cal.sampleCount} logged)` : "1.0x (Baseline)"}
            </span>
          </div>
          <p className="text-[11.5px] text-[#5a6b7a]">
            Log actual hours spent after finishing a project (est. {currentEstimatedHours}h) to calibrate future quotes automatically.
          </p>
          <div className="flex gap-2">
            <input
              type="number"
              min={1}
              value={actualHoursInput}
              onChange={(e) => setActualHoursInput(e.target.value)}
              placeholder={`Actual hours spent (est. ${currentEstimatedHours}h)`}
              className="flex-1 rounded-lg border border-black/15 bg-white/90 px-3 py-1.5 text-xs"
            />
            <button
              type="button"
              onClick={logActual}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#091520] text-white cursor-pointer"
            >
              Log Actual
            </button>
          </div>
        </section>

        {/* Custom Lexicon */}
        <section className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold">
            <ShieldAlert className="w-3.5 h-3.5 text-[#b7741a]" />
            Custom Red-Flag Phrases
          </div>
          <div className="grid sm:grid-cols-2 gap-2">
            <input
              type="text"
              value={phrase}
              onChange={(e) => setPhrase(e.target.value)}
              placeholder='Trigger phrase (e.g. "ASAP", "unlimited")'
              className="rounded-lg border border-black/15 bg-white/90 px-3 py-1.5 text-xs"
            />
            <div className="flex gap-1.5">
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Question to ask client..."
                className="flex-1 rounded-lg border border-black/15 bg-white/90 px-3 py-1.5 text-xs"
              />
              <button
                type="button"
                onClick={addRule}
                className="px-2.5 py-1.5 rounded-lg bg-[#091520] text-white text-xs cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
          {profile.customLexicon.length > 0 && (
            <div className="space-y-1.5 pt-1">
              {profile.customLexicon.map((r) => (
                <div key={r.id} className="flex items-center justify-between text-xs px-3 py-1.5 rounded-lg bg-black/5">
                  <div>
                    <span className="font-semibold">&ldquo;{r.phrase}&rdquo;</span> &rarr;{" "}
                    <span className="text-[#5a6b7a]">{r.prompt}</span>
                  </div>
                  <button type="button" onClick={() => removeRule(r.id)} className="text-[#c92a35] cursor-pointer">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Custom Exclusions */}
        <section className="space-y-2">
          <div className="text-xs font-bold">Default Out-of-Scope Shield Clauses</div>
          <div className="flex gap-2">
            <input
              type="text"
              value={exclusion}
              onChange={(e) => setExclusion(e.target.value)}
              placeholder='e.g. "Paid font/stock licensing billed separately"'
              className="flex-1 rounded-lg border border-black/15 bg-white/90 px-3 py-1.5 text-xs"
            />
            <button
              type="button"
              onClick={addExclusion}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#091520] text-white cursor-pointer"
            >
              Add
            </button>
          </div>
          {profile.customExclusions.length > 0 && (
            <div className="space-y-1 pt-1">
              {profile.customExclusions.map((ex, i) => (
                <div key={`${ex}-${i}`} className="flex items-center justify-between text-xs px-3 py-1.5 rounded-lg bg-black/5">
                  <span>{ex}</span>
                  <button type="button" onClick={() => removeExclusion(i)} className="text-[#c92a35] cursor-pointer">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
