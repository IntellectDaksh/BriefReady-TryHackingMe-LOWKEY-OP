export interface LexiconEntry {
  term: string;
  kind: "vague" | "temporal" | "hedge";
  riskReason: string;
  clarificationHint: string;
}

export const VAGUENESS_LEXICON: LexiconEntry[] = [
  // Sensory, mood, pacing & editorial buzzwords
  { term: "flowy", kind: "vague", riskReason: "Subjective pacing/transition feel — unclear cut rhythm or motion curves.", clarificationHint: "Share a reference reel showing the transition/cut speed you want." },
  { term: "smooth", kind: "vague", riskReason: "Undefined edit/UI feel — could mean 60fps speed-ramps, cross-dissolves, or easing.", clarificationHint: "Specify transition style or share 1–2 reference edits." },
  { term: "dewy", kind: "vague", riskReason: "Subjective visual/color mood — unclear lighting, color grading LUT, or skin/product texture.", clarificationHint: "Share moodboard images or color-grade references." },
  { term: "refreshing", kind: "vague", riskReason: "Subjective mood — does not define color palette, music tempo, or copy tone.", clarificationHint: "Share 2 visual/audio references that capture this mood." },
  { term: "bright sunny day", kind: "vague", riskReason: "Abstract audio/visual direction — unclear which exact SFX (birds, waves, breeze, chime) are needed.", clarificationHint: "Name specific ambient sounds or approve editor-selected SFX." },
  { term: "storyline", kind: "vague", riskReason: "Missing narrative — no scene-by-scene script, hook, or CTA sequence provided.", clarificationHint: "Send the storyline/script or confirm if creator must write it." },
  { term: "dreamy", kind: "vague", riskReason: "Subjective mood — unclear blur, grain, glow, or pacing expectations.", clarificationHint: "Share 2 visual references." },
  { term: "moody", kind: "vague", riskReason: "Subjective lighting/color tone — high risk of grade mismatch.", clarificationHint: "Confirm color palette or LUT reference." },
  { term: "edgy", kind: "vague", riskReason: "Subjective tone — unclear typography, cut speed, or copy boundaries.", clarificationHint: "Share 2 references and brand do-nots." },
  { term: "organic", kind: "vague", riskReason: "Subjective aesthetic — could mean hand-drawn textures, natural light, or casual UGC.", clarificationHint: "Clarify exact visual treatment." },
  { term: "luxury", kind: "vague", riskReason: "Implies high-craft polish, serif/minimal type, or studio lighting without budget bounds.", clarificationHint: "Share brand guidelines and budget tier." },
  { term: "upbeat", kind: "vague", riskReason: "Subjective audio/pacing feel — no BPM, track genre, or cut cadence defined.", clarificationHint: "Share 1–2 reference audio tracks." },
  { term: "energetic", kind: "vague", riskReason: "Subjective pacing — unclear cut frequency or motion intensity.", clarificationHint: "Share a reference reel for pacing." },
  { term: "chill", kind: "vague", riskReason: "Subjective mood/audio tone — unclear tempo or visual style.", clarificationHint: "Share a reference track or reel." },
  { term: "relaxing", kind: "vague", riskReason: "Subjective audio/pacing mood — unclear tempo, ASMR intensity, or ambient sound style.", clarificationHint: "Share 1–2 reference audio/ASMR clips." },
  { term: "authentic", kind: "vague", riskReason: "Subjective style — unclear if UGC smartphone look or polished studio.", clarificationHint: "Confirm UGC vs. studio production style." },
  { term: "high quality", kind: "vague", riskReason: "Unmeasurable quality bar — does not define resolution, fidelity, or acceptance criteria.", clarificationHint: "Define concrete resolution, format, or reference benchmarks." },
  { term: "world class", kind: "vague", riskReason: "Unmeasurable quality bar — subjective expectation without reference examples.", clarificationHint: "Share 2–3 benchmark examples." },
  { term: "cutting edge", kind: "vague", riskReason: "Subjective direction — unclear if this means experimental UI, 3D, or AI features.", clarificationHint: "Specify exact technical/visual expectations." },
  { term: "next gen", kind: "vague", riskReason: "Undefined buzzword — lacks concrete feature or visual specification.", clarificationHint: "Share concrete reference examples." },
  { term: "seamless", kind: "vague", riskReason: "Unmeasurable UX/edit goal — does not specify exact transitions, integrations, or latency.", clarificationHint: "Define the exact user flow or transition behavior." },
  { term: "intuitive", kind: "vague", riskReason: "Subjective UX claim — no user flows, onboarding, or navigation hierarchy defined.", clarificationHint: "Confirm primary user journeys and layout references." },
  { term: "stunning", kind: "vague", riskReason: "Subjective aesthetic — lacks visual references or asset budget.", clarificationHint: "Share 2–3 visual references." },
  { term: "creative", kind: "vague", riskReason: "Open-ended direction — unclear boundaries on style, tone, or originality.", clarificationHint: "Share moodboard or style dos/don'ts." },
  { term: "dynamic", kind: "vague", riskReason: "Ambiguous — could mean database-driven content OR animated motion graphics.", clarificationHint: "Clarify if this means CMS/live data or motion/animations." },
  { term: "or so", kind: "hedge", riskReason: "Approximate number/duration — hard upper/lower bounds not locked.", clarificationHint: "Lock an exact number or range (e.g., exactly 30s)." },
  { term: "around", kind: "hedge", riskReason: "Approximate constraint — creates ambiguity in duration, count, or budget.", clarificationHint: "Confirm an exact figure or hard cap." },
  { term: "new age", kind: "vague", riskReason: "Undefined visual direction — could mean brutalist, glassmorphism, 3D WebGL, or dark neon.", clarificationHint: "Share 2–3 reference examples that match this style." },
  { term: "techy", kind: "vague", riskReason: "Subjective aesthetic — unclear color palette, typography, or visual motifs.", clarificationHint: "Confirm preferred color mode (dark/light) and 2 visual references." },
  { term: "immersive", kind: "vague", riskReason: "High-risk scope multiplier — often implies WebGL/3D, motion graphics, or custom sound/effects (3x effort).", clarificationHint: "Confirm motion/production tier: subtle polish vs. custom 3D/VFX." },
  { term: "cinematic", kind: "vague", riskReason: "Undefined production bar — could mean simple color grading or heavy VFX, drone B-roll, and custom sound design.", clarificationHint: "Share 1–2 reference videos and confirm if B-roll/SFX are supplied." },
  { term: "punchy", kind: "vague", riskReason: "Subjective pacing/tone — unclear cut speed, caption style, or copy length.", clarificationHint: "Share a reference reel/post and confirm target pacing or word count." },
  { term: "viral", kind: "vague", riskReason: "Uncontrollable outcome metric — creative deliverables cannot guarantee algorithmic reach.", clarificationHint: "Define concrete deliverable specs (hook variations, length, format) instead of reach." },
  { term: "catchy", kind: "vague", riskReason: "Subjective tone — unclear if client wants witty, formal, provocative, or minimalist.", clarificationHint: "Confirm brand voice (e.g., playful vs. authoritative) and 2 examples." },
  { term: "high-converting", kind: "vague", riskReason: "Unmeasurable performance claim without existing baseline data or A/B testing scope.", clarificationHint: "Define primary CTA and whether conversion copy/testing is in scope." },
  { term: "scroll-stopping", kind: "vague", riskReason: "Subjective creative expectation — does not specify hook style, motion, or format.", clarificationHint: "Share 2 reference ads/reels you want to emulate." },
  { term: "bold", kind: "vague", riskReason: "Subjective visual/copy direction — unclear typography, color contrast, or messaging angle.", clarificationHint: "Share brand guidelines or 2 visual references." },
  { term: "pop", kind: "vague", riskReason: "Subjective styling ('make it pop') — lacks concrete color, contrast, or hierarchy direction.", clarificationHint: "Specify exact brand colors or elements to emphasize." },
  { term: "aesthetic", kind: "vague", riskReason: "Undefined visual mood — varies widely across industries.", clarificationHint: "Share a moodboard or 2–3 reference links." },
  { term: "vibrant", kind: "vague", riskReason: "Undefined color palette — could clash with existing brand colors.", clarificationHint: "Confirm hex codes or whether a new palette is needed." },
  { term: "corporate", kind: "vague", riskReason: "Broad tone/style — could mean conservative editorial or modern B2B SaaS.", clarificationHint: "Share 2 competitor or peer examples you like." },
  { term: "fun", kind: "vague", riskReason: "Subjective tone — unclear if this means playful illustrations, micro-interactions, or casual copy.", clarificationHint: "Confirm brand tone and whether custom illustrations/motion are expected." },
  { term: "interactive", kind: "vague", riskReason: "Undefined interactivity — could mean simple hover states or custom calculators/3D canvases.", clarificationHint: "Name the exact interactive elements needed." },
  { term: "futuristic", kind: "vague", riskReason: "Subjective aesthetic — no concrete visual references or asset budget defined.", clarificationHint: "Share 2–3 visual references." },
  { term: "eye-catching", kind: "vague", riskReason: "Unmeasurable visual goal — does not define hero layout or asset type.", clarificationHint: "Confirm hero/cover format (photo, custom graphic, or video)." },
  { term: "engaging", kind: "vague", riskReason: "Unmeasurable goal — no concrete call-to-action or retention target.", clarificationHint: "Define primary audience action (e.g., book call, click link, share)." },
  { term: "attractive", kind: "vague", riskReason: "Subjective aesthetic — no brand guidelines or references provided.", clarificationHint: "Share existing brand kit or reference links." },
  { term: "modern", kind: "vague", riskReason: "Subjective aesthetic — no reference work or design system specified.", clarificationHint: "Share 2–3 reference examples you like." },
  { term: "clean", kind: "vague", riskReason: "Subjective layout term — unclear density, typography, or whitespace.", clarificationHint: "Confirm preferred layout style or reference." },
  { term: "simple", kind: "vague", riskReason: "Undefined complexity — 'simple' to a client may still require custom production.", clarificationHint: "Confirm exact deliverables and constraints." },
  { term: "sleek", kind: "vague", riskReason: "Subjective styling — implies custom polish/motion without scope bounds.", clarificationHint: "Confirm whether animations or custom assets are needed." },
  { term: "minimal", kind: "vague", riskReason: "Subjective aesthetic — does not specify section, slide, or asset count.", clarificationHint: "Confirm exact deliverable count." },
  { term: "minimalist", kind: "vague", riskReason: "Subjective aesthetic — does not specify exact deliverable count or brand rules.", clarificationHint: "Confirm brand colors, typography, and deliverable list." },
  { term: "professional", kind: "vague", riskReason: "Subjective quality bar — no brand guidelines or copywriting owner stated.", clarificationHint: "Confirm if brand assets/logo already exist." },
  { term: "premium", kind: "vague", riskReason: "Implies high-craft custom work without budget or timeline bounds.", clarificationHint: "Confirm budget tier and production expectations." },
  { term: "user-friendly", kind: "vague", riskReason: "Unmeasurable UX goal — no target flows or accessibility bar defined.", clarificationHint: "Define top 2 user tasks and mobile support." },
  { term: "user friendly", kind: "vague", riskReason: "Unmeasurable UX goal — no target user flows, navigation structure, or mobile requirements defined.", clarificationHint: "Define top 2 user tasks and mobile responsiveness." },
  { term: "responsive", kind: "vague", riskReason: "Unclear device breakpoints (mobile-first vs. desktop-only vs. tablet).", clarificationHint: "Confirm mobile + desktop support." },
  { term: "fast", kind: "vague", riskReason: "Ambiguous — could mean delivery speed or runtime performance.", clarificationHint: "Clarify if this refers to launch date or technical performance." },
  { term: "good", kind: "vague", riskReason: "Unmeasurable quality expectation.", clarificationHint: "Define concrete acceptance criteria." },
  { term: "relative graphics", kind: "vague", riskReason: "Unscoped asset deliverable — unclear if client provides graphics or designer must illustrate custom art per page.", clarificationHint: "Confirm asset source: client-supplied, stock/icons, or bespoke illustrations." },

  // Temporal vagueness
  { term: "quickly", kind: "temporal", riskReason: "No calendar date — 'quickly' could mean 48 hours or 3 weeks.", clarificationHint: "Lock a target delivery/launch date." },
  { term: "as soon as possible", kind: "temporal", riskReason: "Open-ended urgency without a hard deadline or milestone schedule.", clarificationHint: "Lock a target delivery/launch date." },
  { term: "asap", kind: "temporal", riskReason: "Unbounded deadline — high risk of rush-delivery conflict.", clarificationHint: "Lock a specific calendar deadline." },
  { term: "soon", kind: "temporal", riskReason: "No specific date or week committed.", clarificationHint: "Confirm target delivery week or date." },
  { term: "urgently", kind: "temporal", riskReason: "Signals rush work without defining cut-off date or rush scope.", clarificationHint: "Confirm hard deadline and v1 must-haves." },
  { term: "this week", kind: "temporal", riskReason: "Ambiguous day/timezone and whether review cycles are included.", clarificationHint: "Confirm exact handoff day and review window." },

  // Linguistic hedging / open-ended scope
  { term: "maybe", kind: "hedge", riskReason: "Non-committal scope — client has not decided if this is in v1.", clarificationHint: "Confirm if included in v1 or deferred to Phase 2." },
  { term: "probably", kind: "hedge", riskReason: "Tentative requirement — cannot be quoted as fixed scope.", clarificationHint: "Confirm yes/no for v1 scope." },
  { term: "perhaps", kind: "hedge", riskReason: "Uncertain requirement — needs explicit inclusion decision.", clarificationHint: "Confirm if needed for launch." },
  { term: "if possible", kind: "hedge", riskReason: "Conditional ask — unclear if budget/timeline allows it.", clarificationHint: "Decide if required in v1 or optional." },
  { term: "something like", kind: "hedge", riskReason: "Approximate reference — exact deliverable behavior is undefined.", clarificationHint: "Specify exact deliverable expected." },
  { term: "kind of", kind: "hedge", riskReason: "Imprecise framing — hides exact functional/creative expectations.", clarificationHint: "Clarify exact deliverable." },
  { term: "sort of", kind: "hedge", riskReason: "Imprecise framing — hides exact functional/creative expectations.", clarificationHint: "Clarify exact deliverable." },
  { term: "etc", kind: "hedge", riskReason: "Open-ended list — creates unlimited implied deliverables.", clarificationHint: "List every required item explicitly—nothing open-ended." },
  { term: "stuff like that", kind: "hedge", riskReason: "Open-ended scope — high risk of mid-project scope creep.", clarificationHint: "Enumerate exact deliverables needed." },
];

export interface LexiconMatch {
  entry: LexiconEntry;
  exactQuote: string;
  span: [number, number];
}

export function scanLexicon(rawText: string): LexiconMatch[] {
  const matches: LexiconMatch[] = [];
  const usedRanges: Array<[number, number]> = [];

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
