export interface LexiconEntry {
  term: string;
  kind: "vague" | "temporal" | "hedge";
  riskReason: string;
  clarificationHint: string;
}

export const VAGUENESS_LEXICON: LexiconEntry[] = [
  // Design, aesthetic & motion buzzwords
  { term: "new age", kind: "vague", riskReason: "Undefined visual direction — could mean brutalist, glassmorphism, 3D WebGL, or dark neon.", clarificationHint: "Share 2–3 reference sites that match this style." },
  { term: "techy", kind: "vague", riskReason: "Subjective aesthetic — unclear color palette, typography, or visual motifs.", clarificationHint: "Confirm preferred color mode (dark/light) and 2 visual references." },
  { term: "immersive", kind: "vague", riskReason: "High-risk scope multiplier — often implies WebGL/3D, Lottie, or scroll-jacking animations (3x dev time).", clarificationHint: "Confirm motion tier: subtle hover transitions vs. custom scroll/3D animations." },
  { term: "fun", kind: "vague", riskReason: "Subjective tone — unclear if this means playful illustrations, micro-interactions, or casual copy.", clarificationHint: "Confirm brand tone and whether custom illustrations/motion are expected." },
  { term: "interactive", kind: "vague", riskReason: "Undefined interactivity — could mean simple hover states or custom calculators/3D canvases.", clarificationHint: "Name the exact interactive elements needed." },
  { term: "futuristic", kind: "vague", riskReason: "Subjective aesthetic — no concrete visual references or asset budget defined.", clarificationHint: "Share 2–3 visual references." },
  { term: "eye-catching", kind: "vague", riskReason: "Unmeasurable visual goal — does not define hero layout or asset type.", clarificationHint: "Confirm hero format (static photo, custom graphic, or video)." },
  { term: "engaging", kind: "vague", riskReason: "Unmeasurable UX goal — no concrete interaction or conversion target.", clarificationHint: "Define primary user action (e.g., book call, submit form)." },
  { term: "attractive", kind: "vague", riskReason: "Subjective aesthetic — no brand guidelines or references provided.", clarificationHint: "Share existing brand kit or reference sites." },
  { term: "modern", kind: "vague", riskReason: "Subjective aesthetic — no reference sites or design system specified.", clarificationHint: "Share 2–3 reference websites you like." },
  { term: "clean", kind: "vague", riskReason: "Subjective layout term — unclear density, typography, or whitespace.", clarificationHint: "Confirm preferred layout style or reference." },
  { term: "simple", kind: "vague", riskReason: "Undefined complexity — 'simple' to a client may still require custom backend logic.", clarificationHint: "Confirm exact pages and user actions required." },
  { term: "sleek", kind: "vague", riskReason: "Subjective styling — implies custom animations or polish without scope bounds.", clarificationHint: "Confirm whether animations/custom graphics are needed." },
  { term: "minimal", kind: "vague", riskReason: "Subjective aesthetic — does not specify section or page count.", clarificationHint: "Confirm exact page/section list." },
  { term: "professional", kind: "vague", riskReason: "Subjective quality bar — no brand guidelines or copywriting owner stated.", clarificationHint: "Confirm if brand assets/logo already exist." },
  { term: "premium", kind: "vague", riskReason: "Implies high-craft custom UI/motion without budget or timeline bounds.", clarificationHint: "Confirm budget tier and motion expectations." },
  { term: "user-friendly", kind: "vague", riskReason: "Unmeasurable UX goal — no target user flows or accessibility bar defined.", clarificationHint: "Define top 2 user tasks and mobile support." },
  { term: "user friendly", kind: "vague", riskReason: "Unmeasurable UX goal — no target user flows, navigation structure, or mobile requirements defined.", clarificationHint: "Define top 2 user tasks and mobile responsiveness." },
  { term: "responsive", kind: "vague", riskReason: "Unclear device breakpoints (mobile-first vs. desktop-only vs. tablet).", clarificationHint: "Confirm mobile + desktop support." },
  { term: "fast", kind: "vague", riskReason: "Ambiguous — could mean delivery speed or page-load performance SLA.", clarificationHint: "Clarify if this refers to launch date or site speed." },
  { term: "good", kind: "vague", riskReason: "Unmeasurable quality expectation.", clarificationHint: "Define concrete acceptance criteria." },
  { term: "relative graphics", kind: "vague", riskReason: "Unscoped asset deliverable — unclear if client provides graphics or designer must illustrate custom art per page.", clarificationHint: "Confirm asset source: client-supplied, stock/icons, or bespoke illustrations." },

  // Temporal vagueness
  { term: "quickly", kind: "temporal", riskReason: "No calendar date — 'quickly' could mean 48 hours or 3 weeks.", clarificationHint: "Lock a target launch date." },
  { term: "as soon as possible", kind: "temporal", riskReason: "Open-ended urgency without a hard deadline or milestone schedule.", clarificationHint: "Lock a target launch date." },
  { term: "asap", kind: "temporal", riskReason: "Unbounded deadline — high risk of rush-delivery conflict.", clarificationHint: "Lock a specific calendar deadline." },
  { term: "soon", kind: "temporal", riskReason: "No specific date or week committed.", clarificationHint: "Confirm target launch week or date." },
  { term: "urgently", kind: "temporal", riskReason: "Signals rush work without defining cut-off date or rush scope.", clarificationHint: "Confirm hard deadline and v1 must-haves." },
  { term: "this week", kind: "temporal", riskReason: "Ambiguous day/timezone and whether review cycles are included.", clarificationHint: "Confirm exact handoff day and review window." },

  // Linguistic hedging / open-ended scope
  { term: "maybe", kind: "hedge", riskReason: "Non-committal scope — client has not decided if this is in v1.", clarificationHint: "Confirm if included in v1 or deferred to Phase 2." },
  { term: "probably", kind: "hedge", riskReason: "Tentative requirement — cannot be quoted as fixed scope.", clarificationHint: "Confirm yes/no for v1 scope." },
  { term: "perhaps", kind: "hedge", riskReason: "Uncertain requirement — needs explicit inclusion decision.", clarificationHint: "Confirm if needed for launch." },
  { term: "if possible", kind: "hedge", riskReason: "Conditional ask — unclear if budget/timeline allows it.", clarificationHint: "Decide if required in v1 or optional." },
  { term: "something like", kind: "hedge", riskReason: "Approximate reference — exact feature behavior is undefined.", clarificationHint: "Specify exact behavior expected." },
  { term: "kind of", kind: "hedge", riskReason: "Imprecise framing — hides exact functional expectations.", clarificationHint: "Clarify exact deliverable." },
  { term: "sort of", kind: "hedge", riskReason: "Imprecise framing — hides exact functional expectations.", clarificationHint: "Clarify exact deliverable." },
  { term: "etc", kind: "hedge", riskReason: "Open-ended list — creates unlimited implied pages/deliverables.", clarificationHint: "List every required service/page explicitly—nothing open-ended." },
  { term: "stuff like that", kind: "hedge", riskReason: "Open-ended scope — high risk of mid-project scope creep.", clarificationHint: "Enumerate exact features needed." },
];

export interface LexiconMatch {
  entry: LexiconEntry;
  exactQuote: string;
  span: [number, number];
}

export function scanLexicon(rawText: string): LexiconMatch[] {
  const matches: LexiconMatch[] = [];
  const usedRanges: Array<[number, number]> = [];

  // Longest terms first so "as soon as possible" or "relative graphics" wins over shorter terms
  const sorted = [...VAGUENESS_LEXICON].sort((a, b) => b.term.length - a.term.length);

  for (const entry of sorted) {
    const escaped = entry.term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`\\b${escaped}\\b`, "gi");
    let m: RegExpExecArray | null;
    while ((m = regex.exec(rawText)) !== null) {
      const start = m.index;
      const end = start + m[0].length;
      const overlaps = usedRanges.some(([s, e]) => start < e && end > s);
      if (!overlaps) {
        usedRanges.push([start, end]);
        matches.push({ entry, exactQuote: m[0], span: [start, end] });
      }
    }
  }

  return matches.sort((a, b) => a.span[0] - b.span[0]);
}
