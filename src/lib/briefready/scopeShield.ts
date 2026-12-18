import type { AuditResult, BriefItem, CreativeDiscipline } from "./types";

export interface AcceptanceCriterion {
  deliverableTitle: string;
  criterion: string;
}

export interface QuoteEstimate {
  minHours: number;
  maxHours: number;
  minCost: number;
  maxCost: number;
  milestones: Array<{ label: string; pct: number; amountMin: number; amountMax: number }>;
}

const CRITERIA_MAP: Array<[RegExp, string]> = [
  [/website|landing\s+page/i, "Responsive desktop + mobile pages verified; all navigation links, forms, and CTAs tested live."],
  [/logo/i, "Delivered in vector (SVG/AI) + transparent PNG lockups; approved against light/dark backgrounds."],
  [/packaging/i, "Print-ready CMYK PDF with bleed/trim marks matching supplier dielines."],
  [/video|reel/i, "Final 1080p/4K MP4 exported in agreed aspect ratio with synced audio and verified captions."],
  [/copywriting|blog|email|script/i, "Edited final doc delivered matching agreed word count, tone, and CTA; 100% original copy."],
  [/booking/i, "End-to-end test booking confirmed with calendar sync and confirmation notification."],
  [/payment|checkout|ordering/i, "Test transaction verified in sandbox/live mode with order confirmation receipt."],
  [/dashboard|portal|auth/i, "Authenticated user flow tested with role permissions and sample data states."],
];

export function buildAcceptanceCriteria(items: BriefItem[]): AcceptanceCriterion[] {
  return items
    .filter((i) => i.status === "confirmed" && (i.category === "deliverable" || i.category === "feature"))
    .map((item) => {
      const hit = CRITERIA_MAP.find(([re]) => re.test(item.title));
      return {
        deliverableTitle: item.title,
        criterion: hit
          ? hit[1]
          : `Delivered per confirmed brief quote (${item.exactQuote ?? item.title}) and signed off within agreed revision rounds.`,
      };
    });
}

export function buildOutOfScopeShield(audit: AuditResult): string[] {
  const unresolved = audit.items.filter((i) => i.status !== "confirmed");
  const clauses = [
    "Any deliverable, page, variant, or revision beyond Sections 2–3 requires a written Change Order before work begins.",
  ];
  for (const item of unresolved.slice(0, 6)) {
    clauses.push(`Excluded until confirmed: ${item.title} (${item.needToKnow ?? item.detail})`);
  }
  return clauses;
}

export function buildQuoteAndMilestones(
  multiplier: number,
  baseHours = 12,
  hourlyRate = 50
): QuoteEstimate {
  const minHours = Math.round(baseHours * multiplier * 0.9);
  const maxHours = Math.round(baseHours * multiplier * 1.2);
  const minCost = Math.round(minHours * hourlyRate);
  const maxCost = Math.round(maxHours * hourlyRate);
  return {
    minHours,
    maxHours,
    minCost,
    maxCost,
    milestones: [
      { label: "Kickoff Deposit", pct: 40, amountMin: Math.round(minCost * 0.4), amountMax: Math.round(maxCost * 0.4) },
      { label: "First Draft / Staging", pct: 30, amountMin: Math.round(minCost * 0.3), amountMax: Math.round(maxCost * 0.3) },
      { label: "Final Handoff", pct: 30, amountMin: Math.round(minCost * 0.3), amountMax: Math.round(maxCost * 0.3) },
    ],
  };
}

export function suggestRevisionCap(
  discipline: CreativeDiscipline,
  totalHours: number,
  hourlyRate = 75
): { rounds: number; overageRate: number; summary: string } {
  const baseRounds = discipline === "video" || discipline === "branding" ? 2 : totalHours >= 24 ? 3 : 2;
  const overageRate = Math.round(hourlyRate * 1.15);
  return {
    rounds: baseRounds,
    overageRate,
    summary: `${baseRounds} revision rounds included; additional rounds billed at $${overageRate}/hr.`,
  };
}

export const STANDARD_CONTRACT_CLAUSES = {
  ipOwnership:
    "IP & Ownership: Full commercial rights transfer to Client only upon 100% receipt of final milestone payment. Pre-existing studio tools remain Studio property.",
  lateFee:
    "Late Payment & Pause: Invoices due within 7 days. Balances overdue by 10+ days incur a 1.5%/month fee and pause active delivery timelines.",
  killFee:
    "Cancellation / Kill Fee: If Client cancels after kickoff, all completed milestones plus a 25% kill fee on remaining balance apply.",
} as const;

export function detectOutOfScopeCreep(
  baseline: AuditResult,
  followupText: string,
  hourlyRate = 75
): {
  asks: Array<{ phrase: string; extraHours: number; extraCost: number }>;
  totalExtraHours: number;
  totalExtraCost: number;
} {
  const baseLower = baseline.rawText.toLowerCase();
  const candidates: Array<{ pattern: RegExp; label: string; hours: number }> = [
    { pattern: /\b(admin|dashboard|portal|cms)\b/i, label: "Admin / CMS Dashboard", hours: 8 },
    { pattern: /\b(stripe|payment|checkout|billing|subscription)\b/i, label: "Payment / Checkout Integration", hours: 6 },
    { pattern: /\b(auth|login|signup|oauth|sso)\b/i, label: "User Authentication", hours: 5 },
    { pattern: /\b(animation|motion|3d|lottie|parallax)\b/i, label: "Custom Motion / Animation", hours: 4 },
    { pattern: /\b(seo|analytics|pixel|tracking)\b/i, label: "SEO & Analytics Setup", hours: 3 },
    { pattern: /\b(social|instagram|reel|tiktok|youtube|shorts)\b/i, label: "Extra Social Deliverables", hours: 4 },
    { pattern: /\b(packaging|print|label|box|merch)\b/i, label: "Print / Packaging Production", hours: 6 },
    { pattern: /\b(multi[- ]?language|i18n|translation|rtl)\b/i, label: "Multi-language Support", hours: 5 },
    { pattern: /\b(rush|tomorrow|tonight|weekend|urgent)\b/i, label: "Rush Turnaround Surcharge", hours: 4 },
  ];

  const asks: Array<{ phrase: string; extraHours: number; extraCost: number }> = [];
  for (const c of candidates) {
    if (c.pattern.test(followupText) && !c.pattern.test(baseLower)) {
      asks.push({
        phrase: c.label,
        extraHours: c.hours,
        extraCost: Math.round(c.hours * hourlyRate),
      });
    }
  }
  const totalExtraHours = asks.reduce((s, a) => s + a.extraHours, 0);
  const totalExtraCost = asks.reduce((s, a) => s + a.extraCost, 0);
  return { asks, totalExtraHours, totalExtraCost };
}
