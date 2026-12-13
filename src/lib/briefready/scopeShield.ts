import type { AuditResult, BriefItem } from "./types";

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
