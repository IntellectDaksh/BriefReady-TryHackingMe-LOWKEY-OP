import { expandDependenciesAndGaps } from "./dependencyGraph";
import { scanLexicon } from "./lexicon";
import { verifyAndEnforceItems } from "./spanVerifier";
import type { AuditResult, BriefItem, ClientQuestion, RequirementCategory } from "./types";

const FEATURE_PATTERNS: Array<{ pattern: RegExp; category: RequirementCategory; title: string }> = [
  { pattern: /\bonline\s+order(?:ing)?\b/i, category: "feature", title: "Online Ordering" },
  { pattern: /\bcontact\s+form\b/i, category: "feature", title: "Contact Form" },
  { pattern: /\bbooking(?:\s+(?:system|form|page|flow|calendar))?\b/i, category: "feature", title: "Booking / Scheduling" },
  { pattern: /\bpayment(?:s)?\s+(?:integration|gateway|checkout)?\b/i, category: "feature", title: "Payment Integration" },
  { pattern: /\b(?:user\s+)?(?:login|auth|authentication|sign\s*in)\b/i, category: "feature", title: "User Authentication" },
  { pattern: /\bdashboard\b/i, category: "deliverable", title: "Admin / Analytics Dashboard" },
  { pattern: /\blanding\s+page\b/i, category: "deliverable", title: "Landing Page" },
  { pattern: /\b(?:mobile\s+app|ios\s+app|android\s+app)\b/i, category: "deliverable", title: "Mobile Application" },
  { pattern: /\bwebsite\b/i, category: "deliverable", title: "Website Build" },
  { pattern: /\bblog\b/i, category: "feature", title: "Blog / Articles" },
  { pattern: /\bseo\b/i, category: "constraint", title: "SEO Optimization" },
  { pattern: /\bloyalty\s+(?:page|program|system)\b/i, category: "feature", title: "Loyalty Page / Program" },
  { pattern: /\badmin\s+panel\b/i, category: "deliverable", title: "Admin Panel" },
  { pattern: /\bemail\s+notifications?\b/i, category: "feature", title: "Email Notifications" },
];

const DOMAIN_PATTERN = /\bfor\s+(?:a|an|our|the)\s+([a-z0-9][a-z0-9\s-]{2,35}?)(?=\s+(?:so|that|with|which|to|and|,|\.|$))/i;
const SERVICES_LIST_PATTERN = /\b(?:services?\s+offered(?:\s+like)?|such\s+as|including)\s+([a-z0-9,\s/-]{4,90}?)(?=\s*(?:\.|!|\?|$|\betc\b))/i;
const OWN_PAGE_PATTERN = /\b(?:all\s+these\s+features|each\s+(?:service|feature)|services?)\s+should\s+have\s+their\s+own\s+page\b|\bown\s+page\b/i;

const DATE_PATTERN =
  /\b(?:by\s+(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|next\s+\w+|end\s+of\s+\w+|\d{1,2}[/-]\d{1,2}(?:[/-]\d{2,4})?|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{1,2})|\d+\s*(?:days?|weeks?|months?))\b/i;

const BUDGET_PATTERN = /(?:[$₹€£]\s?\d[\d,]*(?:k)?|\bbudget\s+(?:is|of)\s+[^.;\n]+)/i;

export function runDeterministicAudit(rawText: string): AuditResult {
  const candidates: BriefItem[] = [];

  // 1. Extract explicit features & deliverables with verbatim phrase quotes
  const seenTitles = new Set<string>();
  for (const fp of FEATURE_PATTERNS) {
    const match = fp.pattern.exec(rawText);
    if (match && !seenTitles.has(fp.title)) {
      seenTitles.add(fp.title);
      candidates.push({
        id: `ext-${candidates.length + 1}`,
        category: fp.category,
        status: "confirmed",
        title: fp.title,
        detail: `Explicitly requested in brief: "${match[0]}"`,
        exactQuote: match[0],
        source: "explicit",
        checked: true,
      });
    }
  }

  // 2. Extract business/domain context (e.g. "for a marketing agency")
  const domainMatch = DOMAIN_PATTERN.exec(rawText);
  if (domainMatch) {
    candidates.push({
      id: `ext-domain-${candidates.length + 1}`,
      category: "constraint",
      status: "confirmed",
      title: `Target Domain: ${domainMatch[1].trim()}`,
      detail: `Business context stated: "${domainMatch[0].trim()}"`,
      exactQuote: domainMatch[0].trim(),
      source: "explicit",
      checked: true,
    });
  }

  // 3. Extract enumerated services / deliverables list (e.g. "services offered like print tv radio magazine digital ott")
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

  // 4. Extract dedicated sub-page requirement (e.g. "should have their own page")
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

  // 5. Extract explicit concrete dates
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

  // 6. Extract explicit budget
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

  // 7. Add standalone unclear items for vague/temporal/hedging lexicon hits
  const lexiconHits = scanLexicon(rawText);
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

  // 8. Run Zero-Hallucination Span Gate
  const verifiedItems = verifyAndEnforceItems(rawText, candidates);

  // 9. Expand core missing dimensions & implied hidden dependencies
  const { extraItems, extraQuestions } = expandDependenciesAndGaps(rawText, verifiedItems);
  const allItems = [...verifiedItems, ...extraItems];

  // 10. Build questions for Unclear items + Merge with Gap/Dependency questions
  const questions: ClientQuestion[] = [];
  for (const item of verifiedItems) {
    if (item.status === "unclear") {
      const hit = lexiconHits.find((h) =>
        item.exactQuote?.toLowerCase().includes(h.exactQuote.toLowerCase())
      );
      questions.push({
        id: `q-unc-${questions.length + 1}`,
        priority: hit?.entry.kind === "temporal" || hit?.entry.term === "etc" ? 1 : 2,
        topic: item.title,
        question: hit
          ? `You mentioned "${hit.exactQuote}" — ${hit.entry.clarificationHint}`
          : `Could you clarify what "${item.exactQuote}" means for v1?`,
        options:
          hit?.entry.kind === "hedge" && hit.entry.term !== "etc"
            ? ["A) Include in v1 scope", "B) Defer to Phase 2 after launch"]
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
