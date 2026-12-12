import type { AuditResult } from "./types";

export interface EffortFactor {
  label: string;
  delta: number;
  deltaLabel: string;
  itemId?: string;
}

export interface EffortEstimate {
  totalMultiplier: number;
  riskTier: "Contained" | "Elevated" | "High Creep Risk";
  factors: EffortFactor[];
}

const EFFORT_RULES: Array<{
  pattern: RegExp;
  label: string;
  delta: number;
  onlyIfUnconfirmed?: boolean;
}> = [
  {
    pattern: /\b(immersive|3d|webgl|motion\s+graphics|lottie|custom\s+scroll)\b/i,
    label: "3D / WebGL / Motion Complexity",
    delta: 1.5,
  },
  {
    pattern: /\b(shared\s+template\s+vs|own\s+page|dedicated\s+page\s+per)\b/i,
    label: "Per-Service Bespoke Page Layouts",
    delta: 0.8,
  },
  {
    pattern: /\b(custom\s+illustrations?|custom\s+graphics|relative\s+graphics)\b/i,
    label: "Unscoped Custom Illustrations / Graphics",
    delta: 0.6,
    onlyIfUnconfirmed: true,
  },
  {
    pattern: /\b(payment\s+gateway|online\s+ordering|e-?commerce|checkout|stripe|razorpay|marketplace)\b/i,
    label: "Payment Gateway & Order Flow",
    delta: 0.5,
  },
  {
    pattern: /\b(authentication|login|admin\s+panel|dashboard|team\s+roles)\b/i,
    label: "Auth, Roles & Admin Logic",
    delta: 0.5,
  },
  {
    pattern: /\b(asap|urgently|quickly|rush|tomorrow)\b/i,
    label: "Rush Timeline Buffer",
    delta: 0.4,
  },
  {
    pattern: /\b(different\s+versions|multiple\s+versions|packaging|dieline)\b/i,
    label: "Multi-Variant / Print Production",
    delta: 0.3,
  },
  {
    pattern: /\b(negative\s+direction|missing\s+brand\s+name|concept)\b/i,
    label: "Open Concept Discovery",
    delta: 0.3,
    onlyIfUnconfirmed: true,
  },
];

export function estimateEffort(audit: AuditResult): EffortEstimate {
  const factors: EffortFactor[] = [];
  const combinedText = `${audit.rawText}\n${audit.items.map((i) => i.title).join("\n")}`;

  for (const rule of EFFORT_RULES) {
    const matchedItem = audit.items.find((i) => rule.pattern.test(i.title) || (i.exactQuote && rule.pattern.test(i.exactQuote)));
    const rawMatch = rule.pattern.test(combinedText);
    if (!rawMatch && !matchedItem) continue;
    if (rule.onlyIfUnconfirmed && matchedItem?.status === "confirmed") continue;

    factors.push({
      label: rule.label,
      delta: rule.delta,
      deltaLabel: `+${rule.delta.toFixed(1)}x`,
      itemId: matchedItem?.id,
    });
  }

  const totalMultiplier = Number(
    (1 + factors.reduce((sum, f) => sum + f.delta, 0)).toFixed(1)
  );
  const riskTier: EffortEstimate["riskTier"] =
    totalMultiplier >= 2.6 ? "High Creep Risk" : totalMultiplier >= 1.6 ? "Elevated" : "Contained";

  return { totalMultiplier, riskTier, factors };
}
