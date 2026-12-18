import type { BriefItem, CreativeDiscipline } from "./types";

export interface StudioLexiconRule {
  id: string;
  phrase: string;
  prompt: string;
  category: "scope" | "timeline" | "quality" | "commercial";
}

export interface EffortActualEntry {
  id: string;
  discipline: CreativeDiscipline;
  estimatedHours: number;
  actualHours: number;
  multiplierUsed: number;
  createdAt: string;
}

export interface StudioProfile {
  defaultHourlyRate: number;
  customLexicon: StudioLexiconRule[];
  customExclusions: string[];
  effortActuals: EffortActualEntry[];
  studioLogoDataUrl?: string;
}

export const DEFAULT_STUDIO_PROFILE: StudioProfile = {
  defaultHourlyRate: 75,
  customLexicon: [],
  customExclusions: [],
  effortActuals: [],
};

export function computeCalibratedFactor(
  actuals: EffortActualEntry[],
  discipline: CreativeDiscipline
): { factor: number; sampleCount: number } {
  const matching = actuals.filter(
    (a) => a.discipline === discipline && a.estimatedHours > 0 && a.actualHours > 0
  );
  if (matching.length === 0) return { factor: 1, sampleCount: 0 };

  const ratioSum = matching.reduce((sum, entry) => {
    const ratio = entry.actualHours / entry.estimatedHours;
    return sum + Math.min(2.2, Math.max(0.65, ratio));
  }, 0);

  const avg = Number((ratioSum / matching.length).toFixed(2));
  return {
    factor: Math.min(1.85, Math.max(0.75, avg)),
    sampleCount: matching.length,
  };
}

export function scanCustomLexicon(
  rawText: string,
  rules: StudioLexiconRule[],
  existingSpans: BriefItem[]
): BriefItem[] {
  if (!rules.length) return [];
  const lower = rawText.toLowerCase();
  const additions: BriefItem[] = [];

  for (const rule of rules) {
    const phrase = rule.phrase.trim();
    if (phrase.length < 2) continue;
    const idx = lower.indexOf(phrase.toLowerCase());
    if (idx === -1) continue;
    const end = idx + phrase.length;
    const overlaps = existingSpans.some(
      (item) =>
        item.span != null && !(end <= item.span[0] || idx >= item.span[1])
    );
    if (overlaps) continue;
    additions.push({
      id: `studio-${rule.id}`,
      category:
        rule.category === "timeline"
          ? "date"
          : rule.category === "scope"
          ? "feature"
          : "constraint",
      status: "unclear",
      title: `Studio Rule: "${rawText.slice(idx, end)}"`,
      detail: rule.prompt || "Flagged by custom studio lexicon rule.",
      exactQuote: rawText.slice(idx, end),
      span: [idx, end],
      riskReason: "Matched custom studio red-flag phrase.",
      needToKnow: rule.prompt || `Clarify exact scope for "${rawText.slice(idx, end)}".`,
      source: "explicit",
      checked: false,
    });
  }
  return additions;
}
