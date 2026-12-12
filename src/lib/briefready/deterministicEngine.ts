import { detectDiscipline, expandDependenciesAndGaps } from "./dependencyGraph";
import { scanLexicon } from "./lexicon";
import { verifyAndEnforceItems } from "./spanVerifier";
import type {
  AuditResult,
  BriefItem,
  ClientQuestion,
  CreativeDiscipline,
  RequirementCategory,
} from "./types";

const FEATURE_PATTERNS: Array<{
  pattern: RegExp;
  category: RequirementCategory;
  title: string;
  guard?: (rawText: string, match: RegExpExecArray) => boolean;
}> = [
  // Web & Product
  { pattern: /\bonline\s+order(?:ing)?|\bupsell\s+cart\b|\bwishlist\b|\bcheckout\b/i, category: "feature", title: "Online Ordering / Checkout" },
  { pattern: /\bcontact\s+form\b/i, category: "feature", title: "Contact Form" },
  { pattern: /\b(?:booking(?:\s+(?:system|form|page|flow|calendar))?|appointment\s+schedul(?:ing|e))\b/i, category: "feature", title: "Booking / Scheduling" },
  { pattern: /\bpayment(?:s)?\s+(?:integration|gateway|checkout)?\b/i, category: "feature", title: "Payment Integration" },
  { pattern: /\b(?:user\s+)?(?:login|auth|authentication|sign\s*in|role\s+permissions?|wallet\s+connect)\b/i, category: "feature", title: "User Authentication" },
  { pattern: /\b(?:dashboard|portal)\b/i, category: "deliverable", title: "Admin / Analytics Dashboard" },
  { pattern: /\blanding\s+page\b/i, category: "deliverable", title: "Landing Page" },
  { pattern: /\b(?:mobile\s+app|ios\s+app|android\s+app|(?:ios|android)[^.!?\n]{0,30}\bapp)\b/i, category: "deliverable", title: "Mobile Application" },
  {
    pattern: /\b(?:website|portfolio\s+site|agency\s+site|barbershop\s+site|shopify\s+store)\b/i,
    category: "deliverable",
    title: "Website Build",
    guard: (rawText, match) => {
      const prefix = rawText.slice(Math.max(0, match.index - 65), match.index).toLowerCase();
      if (/\b(?:versions?\s+of\s+(?:it|the\s+logo)|for\s+(?:the\s+)?(?:packagings?|social\s+media)|on\s+(?:my|the)\b)|for\s+(?:our|the|a|my)\s+(?:[a-z0-9-]+\s+){0,3}$/.test(prefix)) {
        return /\b(?:build|make|create|design|develop|need)\s+(?:a|an|my|our)?\s*(?:[a-z]+\s+){0,2}website\b/i.test(rawText);
      }
      return true;
    },
  },
  { pattern: /\b(?:blog|articles?)\b/i, category: "feature", title: "Blog / Articles" },
  { pattern: /\bseo(?:-friendly)?\b/i, category: "constraint", title: "SEO Optimization" },
  { pattern: /\bloyalty\s+(?:page|program|system)\b/i, category: "feature", title: "Loyalty Page / Program" },
  { pattern: /\badmin\s+panel\b/i, category: "deliverable", title: "Admin Panel" },
  { pattern: /\bemail\s+notifications?\b/i, category: "feature", title: "Email Notifications" },

  // Branding, Graphic Design, Video & Copywriting
  { pattern: /\bbrand\s+(?:identity|kit|guidelines)\b/i, category: "deliverable", title: "Brand Identity / Kit" },
  { pattern: /\blogo(?:\s+design)?\b/i, category: "deliverable", title: "Logo Design" },
  {
    pattern: /\b(?:packaging(?:\s+design)?|(?:wine\s+bottle\s+)?label)\b/i,
    category: "deliverable",
    title: "Packaging Design",
    guard: (rawText, match) => {
      const prefix = rawText.slice(Math.max(0, match.index - 45), match.index).toLowerCase();
      return !/\bversions?\s+of\s+it\s+for\b|\bfor\s+(?:the\s+)?$/.test(prefix);
    },
  },
  { pattern: /\b(?:poster|flyer|brochure|banner|album\s+cover(?:\s+art)?)s?\b/i, category: "deliverable", title: "Print / Marketing Collateral" },
  { pattern: /\bpitch\s+deck\b/i, category: "deliverable", title: "Pitch Deck" },
  { pattern: /\b(?:illustrate|illustrations?)\b/i, category: "deliverable", title: "Custom Illustrations" },
  { pattern: /\b(?:asmr(?:\s+sounds?)?|sound\s+effects?|sfx|foley)\b/i, category: "feature", title: "ASMR / Sound Design" },
  { pattern: /\b(?:raw\s+)?clips\b/i, category: "responsibility", title: "Video Clips / Footage" },
  { pattern: /\b(?:brand\s+collab(?:oration)?|collaboration)\b/i, category: "constraint", title: "Brand Collaboration Scope" },
  { pattern: /\b(?:promo\s+video|video\s+reel|reel|reels|short-form\s+video|youtube\s+(?:video|shorts?)|tiktok(?:\s+ugc)?\s+ads?|ugc\s+ads?|meta\s+video\s+ads?|video\s+podcast|drone\s+tour\s+video|travel\s+vlog|launch\s+trailer|book\s+trailer|aftermovie|recap\s+video|intro\s+video|impact\s+video|loop\s+video|highlight\s+film|video\s+edit)\b/i, category: "deliverable", title: "Video / Reel Production" },
  { pattern: /\bthumbnails?\b/i, category: "deliverable", title: "Video Thumbnails" },
  { pattern: /\bcaptions?\b/i, category: "feature", title: "Animated Captions / Subtitles" },
  { pattern: /\bvoiceover\b/i, category: "feature", title: "Voiceover" },
  {
    pattern: /\bscripts?(?:ing)?\b/i,
    category: "deliverable",
    title: "Video / Ad Script",
    guard: (rawText, match) => {
      const around = rawText.slice(Math.max(0, match.index - 2), match.index + match[0].length + 2);
      return !/[<>]/.test(around);
    },
  },
  { pattern: /\b(?:copywriting|ad\s+copy|sales\s+copy|landing\s+page\s+copy|about\s+page\s+copy)\b/i, category: "deliverable", title: "Copywriting" },
  { pattern: /\b(?:(?:welcome|cold|onboarding|winback)\s+)?(?:\d+-)?email(?:\s+\w+)?\s+sequences?\b/i, category: "deliverable", title: "Email Sequence" },
  { pattern: /\b(?:social\s+media\s+posts?|linkedin\s+(?:\w+\s+)?posts?|instagram\s+posts?|carousel\s+posts?|story\s+templates?|social\s+media\s+kit)\b/i, category: "deliverable", title: "Social Media Posts" },
  { pattern: /\bnewsletter\b/i, category: "deliverable", title: "Email Newsletter" },
];

const DOMAIN_PATTERN = /\b(?:(?:for|with)\s+(?:a|an|our|the)\s+(?!few\b|strong\b|good\b|lot\b|bunch\b|couple\b|pair\b|set\b|bit\b)([a-z0-9][a-z0-9\s-]{2,35}?)(?=\s+(?:so|that|with|which|to|and|next)\b|[.,;:!?]|$)|(?:build|make|create)\s+a\s+([a-z0-9\s-]{2,25}?\s+(?:clinic|agency|studio|cafe|restaurant|salon))\b)/i;
const DURATION_PATTERN = /\b\d+(?:\s*[-–]\s*\d+)?\s*(?:s\b|sec|secs|seconds?|min|mins|minutes?)\b/i;
const SERVICES_LIST_PATTERN = /\b(?:services?\s+offered(?:\s+like)?|such\s+as|including)\s+([a-z0-9,\s/-]{4,90}?)(?=\s*(?:\.|!|\?|$|\betc\b))/i;
const OWN_PAGE_PATTERN = /\b(?:all\s+these\s+features|each\s+(?:service|feature)|services?)\s+should\s+have\s+their\s+own\s+page\b|\bown\s+page\b/i;

const UNSCOPED_ASSET_RULES: Array<{
  titleMatch: RegExp;
  riskReason: string;
  needToKnow: string;
}> = [
  {
    titleMatch: /^Video Clips \/ Footage$/i,
    riskReason: "Source unspecified — unclear if client provides raw clips or creator must shoot/source stock.",
    needToKnow: "Are raw clips already shot by the client, or must the editor film/source stock footage?",
  },
  {
    titleMatch: /^Custom Illustrations$/i,
    riskReason: "Style & quantity unspecified — unclear if 2D flat, hand-drawn, or animated, and how many.",
    needToKnow: "Which illustration style (2D, hand-drawn, 3D) and how many custom illustrations are needed?",
  },
];
const COLOR_DIRECTION_PATTERN =
  /\b(?:(?:[a-z]+\s+)?colou?r\s+pal+et+e(?:\s+all\s+different\s+shades\s+of\s+[a-z]+)?|(?:all\s+different\s+)?(?:shades|tints|tones)\s+of\s+[a-z]+(?:\s+or\s+[a-z]+(?:\s+[a-z]+)?)?|(?:earthy|warm|cool|pastel)\s+[a-z]+\s+shades?)\b/gi;
const PLACEMENT_VARIANTS_PATTERN =
  /\b(?:for\s+(?:my|the)\s+main\s+page|different\s+versions(?:\s+of\s+it)?\s+for\s+[^.!?\n]+)\b/gi;

const HARDENED_AMBIGUITY_RULES: Array<{
  pattern: RegExp;
  category: RequirementCategory;
  title: string;
  riskReason: string;
  needToKnow: string;
  guard?: (rawText: string) => boolean;
}> = [
  {
    pattern: /\b(?:(?:involve|include|engrave|use|feature|show)\s+(?:the\s+)?(?:name\s+of\s+(?:the\s+)?(?:[a-z]+\s+)?brand|brand\s+name|initials(?:\s+of\s+(?:the\s+)?brand)?|tagline|slogan)|(?:name|initials)\s+of\s+the\s+(?:[a-z]+\s+)?brand)\b/i,
    category: "constraint",
    title: "Missing Brand Name & Initials",
    riskReason: "Brand name/initials referenced but exact spelling, monogram letters, or tagline were not provided.",
    needToKnow: "What is the exact brand name spelling, initials/monogram letters, and tagline (if any)?",
  },
  {
    pattern: /\b(?:not\s+the\s+usual|avoid\s+(?:the\s+)?(?:usual|typical|boring|generic|clich[eé]s?)|no\s+clich[eé]s?|don'?t\s+use)\s+[^.,;!?\n]{3,65}/i,
    category: "constraint",
    title: "Negative Direction Only (Missing Concept)",
    riskReason: "Client stated what symbols/tropes to avoid, without defining what visual concept or metaphor to use instead.",
    needToKnow: "You stated what to avoid — what positive visual symbol, metaphor, or typography direction should replace it?",
  },
  {
    pattern: /\b(?:simple|1-page|one-page|minimalist)\b[^.!?\n]{0,120}\b(?:marketplace|3d\s+webgl|webgl|ai\s+chatbot|multi-tenant|saas)\b/i,
    category: "constraint",
    title: "Scope vs. Complexity Contradiction",
    riskReason: "Client asks for a 'simple/1-page' build while requesting high-effort systems (WebGL/3D, marketplace, AI, or auth).",
    needToKnow: "Which features are truly v1 must-haves vs. Phase 2, and does budget/timeline match enterprise complexity?",
  },
  {
    pattern: /\b(?:which\s+is\s+)?(?:not\s+(?:shit|crap|trash|garbage|bad|ugly|boring|terrible|awful|broken|generic)|doesn'?t\s+suck|don'?t\s+suck)\b/i,
    category: "constraint",
    title: "Unmeasurable Negative Quality Bar",
    riskReason: "Client rejected bad outcomes without defining concrete design, UX, or functional standards.",
    needToKnow: "What does success look like? Share 2–3 reference examples you like, your target audience, and must-have features.",
  },
];

const DATE_PATTERN =
  /\b(?:(?:by\s+)?(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|next\s+(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|week|month)|\d{1,2}[/-]\d{1,2}(?:[/-]\d{2,4})?|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{1,2})|by\s+(?:end\s+of\s+\w+|next\s+\w+)|\d+\s*(?:days?|weeks?|months?))\b/i;

const BUDGET_PATTERN = /(?:[$₹€£]\s?\d[\d,]*(?:k)?|\bbudget\s+(?:is|of)\s+[^.;\n]+)/i;

function buildProjectGoal(rawText: string, verifiedItems: BriefItem[]): string {
  const confirmedDeliverables = verifiedItems
    .filter((i) => i.status === "confirmed" && i.category === "deliverable")
    .map((i) => i.title);
  const firstSentence = rawText.split(/[\n.!?]/)[0]?.trim() || rawText.trim();
  if (confirmedDeliverables.length > 0) {
    return `${confirmedDeliverables.join(" + ")} — extracted from client request: "${
      firstSentence.length > 120 ? firstSentence.slice(0, 117) + "..." : firstSentence
    }"`;
  }
  return firstSentence.length > 140 ? firstSentence.slice(0, 137) + "..." : firstSentence;
}

export function runDeterministicAudit(
  rawText: string,
  overrideDiscipline?: CreativeDiscipline
): AuditResult {
  const discipline = overrideDiscipline ?? detectDiscipline(rawText);
  const candidates: BriefItem[] = [];

  const seenTitles = new Set<string>();
  for (const fp of FEATURE_PATTERNS) {
    const match = fp.pattern.exec(rawText);
    if (match && !seenTitles.has(fp.title) && (!fp.guard || fp.guard(rawText, match))) {
      seenTitles.add(fp.title);
      const prefix = rawText.slice(Math.max(0, match.index - 65), match.index).toLowerCase();
      const isHedgedPrefix =
        /\b(?:maybe|perhaps|probably|if\s+possible|might)\b[^.!?\n]{0,60}$/.test(prefix);
      const unscopedRule = UNSCOPED_ASSET_RULES.find((r) => r.titleMatch.test(fp.title));
      const isUnclear = Boolean(unscopedRule) || isHedgedPrefix;
      candidates.push({
        id: `ext-${candidates.length + 1}`,
        category: fp.category,
        status: isUnclear ? "unclear" : "confirmed",
        title: fp.title,
        detail: unscopedRule
          ? unscopedRule.riskReason
          : isHedgedPrefix
            ? `Tentative / hedged mention: "${match[0]}" — confirm if included in v1.`
            : `Explicitly requested in brief: "${match[0]}"`,
        exactQuote: match[0],
        riskReason: unscopedRule?.riskReason ?? (isHedgedPrefix ? "Hedged phrasing before deliverable — not committed for v1." : undefined),
        needToKnow: unscopedRule?.needToKnow ?? (isHedgedPrefix ? `Confirm whether "${match[0]}" is required in v1 or deferred.` : undefined),
        source: "explicit",
        checked: !isUnclear,
      });
    }
  }

  const domainMatch = DOMAIN_PATTERN.exec(rawText);
  if (domainMatch) {
    const rawDomainPhrase = domainMatch[0].trim();
    const domainName = (domainMatch[1] ?? domainMatch[2] ?? "").trim();
    const isUnnamedBrand = /\b(?:for|with|build|make|create)\s+(?:a|an)\s+/i.test(rawDomainPhrase);
    candidates.push({
      id: `ext-domain-${candidates.length + 1}`,
      category: "constraint",
      status: isUnnamedBrand ? "unclear" : "confirmed",
      title: isUnnamedBrand
        ? `Clarify Brand / Client Identity (${domainName})`
        : `Target Domain: ${domainName}`,
      detail: isUnnamedBrand
        ? `Unnamed brand/client ("${rawDomainPhrase}") — no brand name, URL, or style guidelines provided.`
        : `Business context stated: "${rawDomainPhrase}"`,
      exactQuote: rawDomainPhrase,
      riskReason: isUnnamedBrand
        ? `No specific brand name, website/social handle, or brand guidelines provided for "${domainName}".`
        : undefined,
      needToKnow: isUnnamedBrand
        ? "Which exact brand is this? Share brand name, website/IG handle, brand guidelines (logo, colors, fonts), and visual references."
        : undefined,
      source: "explicit",
      checked: !isUnnamedBrand,
    });
  }

  const servicesMatch = SERVICES_LIST_PATTERN.exec(rawText);
  if (servicesMatch) {
    candidates.push({
      id: `ext-services-${candidates.length + 1}`,
      category: "feature",
      status: "confirmed",
      title: "Service Showcase List",
      detail: `Named services/items: "${servicesMatch[1].trim()}"`,
      exactQuote: servicesMatch[0].trim(),
      source: "explicit",
      checked: true,
    });
  }

  const ownPageMatch = OWN_PAGE_PATTERN.exec(rawText);
  if (ownPageMatch) {
    candidates.push({
      id: `ext-ownpage-${candidates.length + 1}`,
      category: "deliverable",
      status: "confirmed",
      title: "Dedicated Page Per Service / Feature",
      detail: `Individual sub-pages requested: "${ownPageMatch[0].trim()}"`,
      exactQuote: ownPageMatch[0].trim(),
      source: "explicit",
      checked: true,
    });
  }

  const dateMatch = DATE_PATTERN.exec(rawText);
  if (dateMatch) {
    candidates.push({
      id: `ext-date-${candidates.length + 1}`,
      category: "date",
      status: "confirmed",
      title: "Timeline / Target Date",
      detail: `Stated timeline: "${dateMatch[0]}"`,
      exactQuote: dateMatch[0],
      source: "explicit",
      checked: true,
    });
  }

  const budgetMatch = BUDGET_PATTERN.exec(rawText);
  if (budgetMatch) {
    candidates.push({
      id: `ext-budget-${candidates.length + 1}`,
      category: "constraint",
      status: "confirmed",
      title: "Budget Constraint",
      detail: `Stated budget: "${budgetMatch[0]}"`,
      exactQuote: budgetMatch[0],
      source: "explicit",
      checked: true,
    });
  }

  const durationMatch = DURATION_PATTERN.exec(rawText);
  if (durationMatch) {
    candidates.push({
      id: `ext-duration-${candidates.length + 1}`,
      category: "constraint",
      status: "confirmed",
      title: `Target Duration: ${durationMatch[0]}`,
      detail: `Stated runtime: "${durationMatch[0]}"`,
      exactQuote: durationMatch[0],
      source: "explicit",
      checked: true,
    });
  }

  for (const colorMatch of rawText.matchAll(COLOR_DIRECTION_PATTERN)) {
    const quote = colorMatch[0].trim();
    if (!quote) continue;
    candidates.push({
      id: `ext-color-${candidates.length + 1}`,
      category: "constraint",
      status: "confirmed",
      title: `Color Direction: ${quote}`,
      detail: `Requested color palette/shades: "${quote}"`,
      exactQuote: quote,
      source: "explicit",
      checked: true,
    });
  }

  for (const placeMatch of rawText.matchAll(PLACEMENT_VARIANTS_PATTERN)) {
    const quote = placeMatch[0].trim().replace(/\s+\betc\.?$/i, "").trim();
    if (!quote) continue;
    candidates.push({
      id: `ext-place-${candidates.length + 1}`,
      category: "deliverable",
      status: "confirmed",
      title: `Usage & Placements: ${quote}`,
      detail: `Requested placement/version scope: "${quote}"`,
      exactQuote: quote,
      source: "explicit",
      checked: true,
    });
  }

  // Clause-level fallback extractor for requirements not in FEATURE_PATTERNS
  const lexiconHits = scanLexicon(rawText);
  const clauses = rawText
    .split(/[\n.!?;]+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 12);

  for (const clause of clauses) {
    const reqMatch = /\b(?:must\s+include|needs?\s+to\s+have|should\s+(?:have|include)|with\s+a)\s+(?!few\b|lot\b|bunch\b|couple\b)([^,.;\n]{4,45})/i.exec(
      clause
    );
    if (reqMatch) {
      const phrase = reqMatch[1].trim();
      const hasVagueWord = lexiconHits.some((h) =>
        phrase.toLowerCase().includes(h.exactQuote.toLowerCase())
      );
      const alreadyCaptured = candidates.some(
        (c) =>
          c.exactQuote &&
          (phrase.toLowerCase().includes(c.exactQuote.toLowerCase()) ||
            c.exactQuote.toLowerCase().includes(phrase.toLowerCase()))
      );
      if (!hasVagueWord && !alreadyCaptured) {
        candidates.push({
          id: `cls-${candidates.length + 1}`,
          category: "feature",
          status: "confirmed",
          title: `Requirement: ${phrase.slice(0, 42)}`,
          detail: `Stated in brief: "${reqMatch[0].trim()}"`,
          exactQuote: reqMatch[0].trim(),
          source: "explicit",
          checked: true,
        });
      }
    }
  }

  for (const rule of HARDENED_AMBIGUITY_RULES) {
    if (rule.guard && !rule.guard(rawText)) continue;
    const match = rule.pattern.exec(rawText);
    if (match && !seenTitles.has(rule.title)) {
      seenTitles.add(rule.title);
      candidates.push({
        id: `amb-${candidates.length + 1}`,
        category: rule.category,
        status: "unclear",
        title: rule.title,
        detail: rule.riskReason,
        exactQuote: match[0].trim(),
        riskReason: rule.riskReason,
        needToKnow: rule.needToKnow,
        source: "explicit",
        checked: false,
      });
    }
  }

  for (const hit of lexiconHits) {
    const alreadyCovered = candidates.some((c) => {
      if (!c.exactQuote || c.title.includes("Contradiction")) return false;
      return c.exactQuote.toLowerCase().includes(hit.exactQuote.toLowerCase());
    });
    if (!alreadyCovered) {
      candidates.push({
        id: `lex-${candidates.length + 1}`,
        category: hit.entry.kind === "temporal" ? "date" : "constraint",
        status: "unclear",
        title: `Clarify "${hit.exactQuote}"`,
        detail: hit.entry.riskReason,
        exactQuote: hit.exactQuote,
        riskReason: hit.entry.riskReason,
        needToKnow: hit.entry.clarificationHint,
        source: "explicit",
        checked: false,
      });
    }
  }

  const verifiedItems = verifyAndEnforceItems(rawText, candidates);
  const { extraItems, extraQuestions } = expandDependenciesAndGaps(
    rawText,
    verifiedItems,
    discipline
  );
  const allItems = [...verifiedItems, ...extraItems];

  const questions: ClientQuestion[] = [];
  for (const item of verifiedItems) {
    if (item.status === "unclear") {
      const hit = lexiconHits.find((h) =>
        item.exactQuote?.toLowerCase().includes(h.exactQuote.toLowerCase())
      );
      questions.push({
        id: `q-unc-${questions.length + 1}`,
        priority: !hit || hit.entry.kind === "temporal" || hit.entry.term === "etc" ? 1 : 2,
        topic: item.title,
        question: hit
          ? `You mentioned "${hit.exactQuote}" — ${hit.entry.clarificationHint}`
          : item.needToKnow
            ? `You mentioned "${item.exactQuote}" — ${item.needToKnow}`
            : `Could you clarify what "${item.exactQuote}" means for v1?`,
        options:
          hit?.entry.kind === "hedge" && hit.entry.term !== "etc"
            ? ["A) Include in v1 scope", "B) Defer to Phase 2"]
            : [],
        linkedItemId: item.id,
      });
    }
  }

  const combinedQuestions = [...questions, ...extraQuestions]
    .sort((a, b) => a.priority - b.priority)
    .slice(0, 8);

  return {
    rawText,
    discipline,
    projectGoal: buildProjectGoal(rawText, verifiedItems),
    items: allItems,
    questions: combinedQuestions,
    engineMode: "deterministic-engine",
    summary: {
      confirmedCount: allItems.filter((i) => i.status === "confirmed").length,
      unclearCount: allItems.filter((i) => i.status === "unclear").length,
      missingCount: allItems.filter((i) => i.status === "missing").length,
      impliedDependencyCount: allItems.filter((i) => i.source === "dependency_graph").length,
    },
  };
}
