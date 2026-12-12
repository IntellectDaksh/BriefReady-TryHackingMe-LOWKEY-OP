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
  { pattern: /\bonline\s+order(?:ing)?\b/i, category: "feature", title: "Online Ordering" },
  { pattern: /\bcontact\s+form\b/i, category: "feature", title: "Contact Form" },
  { pattern: /\bbooking(?:\s+(?:system|form|page|flow|calendar))?\b/i, category: "feature", title: "Booking / Scheduling" },
  { pattern: /\bpayment(?:s)?\s+(?:integration|gateway|checkout)?\b/i, category: "feature", title: "Payment Integration" },
  { pattern: /\b(?:user\s+)?(?:login|auth|authentication|sign\s*in)\b/i, category: "feature", title: "User Authentication" },
  { pattern: /\bdashboard\b/i, category: "deliverable", title: "Admin / Analytics Dashboard" },
  { pattern: /\blanding\s+page\b/i, category: "deliverable", title: "Landing Page" },
  { pattern: /\b(?:mobile\s+app|ios\s+app|android\s+app)\b/i, category: "deliverable", title: "Mobile Application" },
  {
    pattern: /\bwebsite\b/i,
    category: "deliverable",
    title: "Website Build",
    guard: (rawText, match) => {
      const prefix = rawText.slice(Math.max(0, match.index - 65), match.index).toLowerCase();
      if (/\b(?:versions?\s+of\s+(?:it|the\s+logo)|for\s+(?:the\s+)?(?:packagings?|social\s+media)|on\s+(?:my|the))\b/.test(prefix)) {
        return /\b(?:build|make|create|design|develop|need)\s+(?:a|an|my|our)?\s*(?:[a-z]+\s+){0,2}website\b/i.test(rawText);
      }
      return true;
    },
  },
  { pattern: /\bblog\b/i, category: "feature", title: "Blog / Articles" },
  { pattern: /\bseo\b/i, category: "constraint", title: "SEO Optimization" },
  { pattern: /\bloyalty\s+(?:page|program|system)\b/i, category: "feature", title: "Loyalty Page / Program" },
  { pattern: /\badmin\s+panel\b/i, category: "deliverable", title: "Admin Panel" },
  { pattern: /\bemail\s+notifications?\b/i, category: "feature", title: "Email Notifications" },

  // Branding, Graphic Design, Video & Copywriting
  { pattern: /\bbrand\s+(?:identity|kit|guidelines)\b/i, category: "deliverable", title: "Brand Identity / Kit" },
  { pattern: /\blogo(?:\s+design)?\b/i, category: "deliverable", title: "Logo Design" },
  {
    pattern: /\bpackaging(?:\s+design)?\b/i,
    category: "deliverable",
    title: "Packaging Design",
    guard: (rawText, match) => {
      const prefix = rawText.slice(Math.max(0, match.index - 45), match.index).toLowerCase();
      return !/\bversions?\s+of\s+it\s+for\b|\bfor\s+(?:the\s+)?$/.test(prefix);
    },
  },
  { pattern: /\b(?:poster|flyer|brochure|banner)s?\b/i, category: "deliverable", title: "Print / Marketing Collateral" },
  { pattern: /\bpitch\s+deck\b/i, category: "deliverable", title: "Pitch Deck" },
  { pattern: /\billustrations?\b/i, category: "deliverable", title: "Custom Illustrations" },
  { pattern: /\b(?:asmr\s+sounds?|sound\s+effects?|sfx|foley)\b/i, category: "feature", title: "ASMR / Sound Design" },
  { pattern: /\b(?:raw\s+)?clips\b/i, category: "responsibility", title: "Video Clips / Footage" },
  { pattern: /\b(?:brand\s+collab(?:oration)?|collaboration)\b/i, category: "constraint", title: "Brand Collaboration Scope" },
  { pattern: /\b(?:promo\s+video|video\s+reel|reel|reels|short-form\s+video|youtube\s+video)\b/i, category: "deliverable", title: "Video / Reel Production" },
  { pattern: /\bthumbnails?\b/i, category: "deliverable", title: "Video Thumbnails" },
  { pattern: /\bcaptions?\b/i, category: "feature", title: "Animated Captions / Subtitles" },
  { pattern: /\bvoiceover\b/i, category: "feature", title: "Voiceover" },
  { pattern: /\bscript(?:ing)?\b/i, category: "deliverable", title: "Video / Ad Script" },
  { pattern: /\b(?:copywriting|ad\s+copy|sales\s+copy)\b/i, category: "deliverable", title: "Copywriting" },
  { pattern: /\b(?:social\s+media\s+posts?|linkedin\s+posts?|instagram\s+posts?)\b/i, category: "deliverable", title: "Social Media Posts" },
  { pattern: /\bnewsletter\b/i, category: "deliverable", title: "Email Newsletter" },
];

const DOMAIN_PATTERN = /\b(?:for|with)\s+(?:a|an|our|the)\s+([a-z0-9][a-z0-9\s-]{2,35}?)(?=\s+(?:so|that|with|which|to|and)|[.,;!?]|$)/i;
const DURATION_PATTERN = /\b\d+\s*(?:sec|secs|seconds?|min|mins|minutes?)\b/i;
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
    pattern: /\b(?:not\s+the\s+usual|avoid\s+(?:the\s+)?(?:usual|typical|clich[eé])|no\s+clich[eé]s?|don'?t\s+use)\s+[^.!?\n]{3,65}/i,
    category: "constraint",
    title: "Negative Direction Only (Missing Concept)",
    riskReason: "Client stated what symbols/tropes to avoid, without defining what visual concept or metaphor to use instead.",
    needToKnow: "You stated what to avoid — what positive visual symbol, metaphor, or typography direction should replace it?",
  },
  {
    pattern: /\b(?:[a-z]+\s+colou?r\s+pal+et+e|colou?r\s+pal+et+e|all\s+different\s+shades\s+of\s+[a-z]+|shades?\s+of\s+[a-z]+|tints?\s+of\s+[a-z\s]+)\b/i,
    category: "constraint",
    title: "Unpinned Color Palette (No Hex / Pantone)",
    riskReason: "Descriptive color words used without exact Hex, Pantone, RGB, or CMYK codes or primary/accent ratios.",
    needToKnow: "Provide exact Hex/Pantone/CMYK codes and confirm primary vs. accent color ratio.",
    guard: (raw) => !/(?:#(?:[0-9a-f]{3}|[0-9a-f]{6})\b|\bpantone\b|\bcmyk\b|\brgb\()/i.test(raw),
  },
  {
    pattern: /\b(?:different\s+versions(?:\s+of\s+it)?|multiple\s+versions|logo\s+variations?|variations?)\b/i,
    category: "deliverable",
    title: "Unspecified Deliverable Variants / Lockups",
    riskReason: "Exact number and types of variants (horizontal, stacked, icon/favicon, monochrome, inverted) are not listed.",
    needToKnow: "List exact required lockups/variants (e.g., horizontal, stacked, icon-only, monochrome, dark/light).",
  },
  {
    pattern: /\bsocial\s+media\s+page\b|\bfor\s+(?:the\s+)?social\s+media\b/i,
    category: "deliverable",
    title: "Unspecified Social Platforms & Sizes",
    riskReason: "Social media platforms (Instagram, LinkedIn, X, YouTube) and asset formats (profile avatar vs. banner) not named.",
    needToKnow: "Which exact social platforms and asset dimensions (avatar, cover banner, post template) are needed?",
    guard: (raw) => !/\b(instagram|tiktok|linkedin|youtube|twitter|x\.com|facebook)\b/i.test(raw),
  },
  {
    pattern: /\bmain\s+page\b/i,
    category: "constraint",
    title: "Unspecified Main Page Placement",
    riskReason: "Unclear if placement is navbar header, hero banner, or app home, and what aspect ratio/size is required.",
    needToKnow: "Where on the main page will this appear (navbar, hero, footer) and at what pixel/aspect ratio?",
  },
  {
    pattern: /\bfor\s+(?:the\s+)?packagings?\b/i,
    category: "deliverable",
    title: "Unspecified Packaging Formats & Print Specs",
    riskReason: "Exact packaging types (bag, pouch, cup, box, label), dimensions, and printer dielines/CMYK specs missing.",
    needToKnow: "Which exact packaging formats (pouch, cup, box, label), dimensions, and print specs (CMYK/bleed/foil) are required?",
  },
];

const DATE_PATTERN =
  /\b(?:by\s+(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|next\s+\w+|end\s+of\s+\w+|\d{1,2}[/-]\d{1,2}(?:[/-]\d{2,4})?|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{1,2})|\d+\s*(?:days?|weeks?|months?))\b/i;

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
      const unscopedRule = UNSCOPED_ASSET_RULES.find((r) => r.titleMatch.test(fp.title));
      candidates.push({
        id: `ext-${candidates.length + 1}`,
        category: fp.category,
        status: unscopedRule ? "unclear" : "confirmed",
        title: fp.title,
        detail: unscopedRule ? unscopedRule.riskReason : `Explicitly requested in brief: "${match[0]}"`,
        exactQuote: match[0],
        riskReason: unscopedRule?.riskReason,
        needToKnow: unscopedRule?.needToKnow,
        source: "explicit",
        checked: !unscopedRule,
      });
    }
  }

  const domainMatch = DOMAIN_PATTERN.exec(rawText);
  if (domainMatch) {
    const rawDomainPhrase = domainMatch[0].trim();
    const isUnnamedBrand = /\b(?:for|with)\s+(?:a|an)\s+/i.test(rawDomainPhrase);
    candidates.push({
      id: `ext-domain-${candidates.length + 1}`,
      category: "constraint",
      status: isUnnamedBrand ? "unclear" : "confirmed",
      title: isUnnamedBrand
        ? `Clarify Brand / Client Identity (${domainMatch[1].trim()})`
        : `Target Domain: ${domainMatch[1].trim()}`,
      detail: isUnnamedBrand
        ? `Unnamed brand/client ("${rawDomainPhrase}") — no brand name, URL, or style guidelines provided.`
        : `Business context stated: "${rawDomainPhrase}"`,
      exactQuote: rawDomainPhrase,
      riskReason: isUnnamedBrand
        ? `No specific brand name, website/social handle, or brand guidelines provided for "${domainMatch[1].trim()}".`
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

  // Clause-level fallback extractor for requirements not in FEATURE_PATTERNS
  const lexiconHits = scanLexicon(rawText);
  const clauses = rawText
    .split(/[\n.!?;]+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 12);

  for (const clause of clauses) {
    const reqMatch = /\b(?:must\s+include|needs?\s+to\s+have|should\s+(?:have|include)|with\s+a)\s+([^,.;\n]{4,45})/i.exec(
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
      if (!c.exactQuote) return false;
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
