import { scanLexicon } from "./lexicon";
import type { AuditResult, BriefItem } from "./types";

/**
 * Locates a quote verbatim inside rawText (exact -> case-insensitive -> normalized whitespace).
 * Returns true [start, end] character offsets in rawText, or null if not found.
 */
export function locateExactSpan(rawText: string, quote?: string): [number, number] | null {
  if (!quote || !quote.trim()) return null;
  const trimmed = quote.trim();

  // 1. Exact match
  const exactIdx = rawText.indexOf(trimmed);
  if (exactIdx !== -1) {
    return [exactIdx, exactIdx + trimmed.length];
  }

  // 2. Case-insensitive match
  const lowerRaw = rawText.toLowerCase();
  const lowerQuote = trimmed.toLowerCase();
  const ciIdx = lowerRaw.indexOf(lowerQuote);
  if (ciIdx !== -1) {
    return [ciIdx, ciIdx + trimmed.length];
  }

  // 3. Whitespace-flexible regex match mapped back to rawText offsets
  const tokens = trimmed.split(/\s+/).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (tokens.length > 0) {
    const flexRegex = new RegExp(tokens.join("\\s+"), "i");
    const match = flexRegex.exec(rawText);
    if (match) {
      return [match.index, match.index + match[0].length];
    }
  }

  return null;
}

/**
 * Zero-Hallucination Gate:
 * - Every 'confirmed' item MUST have a verified verbatim span in rawText.
 * - If the quoted text contains a hedge ("maybe", "probably", "if possible"),
 *   or only a vague term, it is downgraded to 'unclear'.
 * - If no verbatim span exists in rawText, it is blocked from 'confirmed' and forced to 'missing'.
 */
export function verifyAndEnforceItems(rawText: string, items: BriefItem[]): BriefItem[] {
  const lexiconMatches = scanLexicon(rawText);

  return items.map((item) => {
    if (item.source === "dependency_graph" || item.status === "missing") {
      return {
        ...item,
        status: "missing",
        exactQuote: undefined,
        span: undefined,
      };
    }

    const span = locateExactSpan(rawText, item.exactQuote);
    if (!span) {
      // ponytail: block unverified LLM claims rather than silently trusting paraphrases
      return {
        ...item,
        status: "missing",
        exactQuote: undefined,
        span: undefined,
        riskReason:
          item.riskReason ||
          "Quote could not be verified verbatim in original request; marked To be confirmed.",
      };
    }

    const verbatim = rawText.slice(span[0], span[1]);
    const overlappingHedge = lexiconMatches.find(
      (lm) => lm.entry.kind === "hedge" && lm.span[0] < span[1] && lm.span[1] > span[0]
    );
    const overlappingVague = lexiconMatches.find(
      (lm) =>
        (lm.entry.kind === "vague" || lm.entry.kind === "temporal") &&
        lm.span[0] < span[1] &&
        lm.span[1] > span[0]
    );

    if (overlappingHedge) {
      return {
        ...item,
        status: "unclear",
        exactQuote: verbatim,
        span,
        riskReason:
          item.riskReason ||
          `Contains hedging ("${overlappingHedge.exactQuote}") — ${overlappingHedge.entry.riskReason}`,
      };
    }

    if (item.status === "unclear" || (overlappingVague && verbatim.length <= overlappingVague.exactQuote.length + 4)) {
      return {
        ...item,
        status: "unclear",
        exactQuote: verbatim,
        span,
        riskReason: item.riskReason || overlappingVague?.entry.riskReason,
      };
    }

    return {
      ...item,
      status: "confirmed",
      exactQuote: verbatim,
      span,
    };
  });
}

const NON_ANSWER_PATTERN = /^(?:yes|no|ok|okay|fine|sure|idk|tbd|na|n\/a|same|whatever|anything|maybe|later)$/i;

/**
 * Verifies user-typed inline answers before allowing them into Confirmed scope
 * or appending them to Original Client Request.
 */
export function validateInlineAnswer(
  item: BriefItem,
  rawAnswer: string
): { ok: boolean; reason?: string } {
  const answer = rawAnswer.trim();
  if (answer.length < 4 || NON_ANSWER_PATTERN.test(answer)) {
    return {
      ok: false,
      reason: "Too vague — enter a concrete specification, format, date, or reference.",
    };
  }

  // Reject obvious keyboard mash / repeated characters (e.g. "aaaa", "ghgh")
  const alphaOnly = answer.replace(/[^a-z]/gi, "");
  if (
    /^(.)\1{2,}$/i.test(alphaOnly) ||
    (alphaOnly.length >= 4 && !/[aeiouy]/i.test(alphaOnly) && !/\d/.test(answer))
  ) {
    return {
      ok: false,
      reason: "Enter a readable specification (e.g., '5 pages', 'May 20', or 'Figma + Webflow').",
    };
  }

  const hits = scanLexicon(answer);
  if (hits.length > 0) {
    const first = hits[0];
    return {
      ok: false,
      reason: `Still unclear ("${first.exactQuote}"): ${first.entry.clarificationHint}`,
    };
  }

  if (
    item.category === "date" &&
    !/\b(?:\d|monday|tuesday|wednesday|thursday|friday|saturday|sunday|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|tomorrow|week|day|month)\b/i.test(
      answer
    )
  ) {
    return {
      ok: false,
      reason: "Include a concrete date or duration (e.g., 'May 20' or '14 days').",
    };
  }

  return { ok: true };
}

/**
 * Inserts the verified answer inline in brackets right beside the original span
 * (e.g. `new age [dark glass UI]`), shifting all downstream spans cleanly.
 * For missing items without a source span, appends `[Title: answer]`.
 */
export function applyInlineBracketLock(
  audit: AuditResult,
  targetItem: BriefItem,
  answer: string
): AuditResult {
  let nextRawText = audit.rawText;
  let newSpan: [number, number];
  let insertAt = audit.rawText.length;
  let delta = 0;

  if (targetItem.span) {
    const [, end] = targetItem.span;
    const insertion = ` [${answer}]`;
    insertAt = end;
    delta = insertion.length;
    nextRawText = audit.rawText.slice(0, end) + insertion + audit.rawText.slice(end);
    // Highlight the bracketed answer itself
    newSpan = [end + 2, end + 2 + answer.length];
  } else {
    const prefix = nextRawText.trimEnd().length > 0 ? `\n[${targetItem.title}: ` : `[${targetItem.title}: `;
    const base = nextRawText.trimEnd();
    nextRawText = `${base}${prefix}${answer}]`;
    const ansStart = base.length + prefix.length;
    newSpan = [ansStart, ansStart + answer.length];
  }

  const nextItems: BriefItem[] = audit.items.map((it) => {
    if (it.id === targetItem.id) {
      return {
        ...it,
        status: "confirmed",
        detail: answer,
        exactQuote: answer,
        span: newSpan,
        riskReason: undefined,
        needToKnow: undefined,
        source: "user_filled",
        checked: true,
      };
    }

    if (targetItem.span && it.span && it.span[0] >= insertAt) {
      return {
        ...it,
        span: [it.span[0] + delta, it.span[1] + delta],
      };
    }

    return it;
  });

  const nextQuestions = audit.questions.filter((q) => q.linkedItemId !== targetItem.id);

  return {
    ...audit,
    rawText: nextRawText,
    items: nextItems,
    questions: nextQuestions,
    summary: {
      confirmedCount: nextItems.filter((i) => i.status === "confirmed").length,
      unclearCount: nextItems.filter((i) => i.status === "unclear").length,
      missingCount: nextItems.filter((i) => i.status === "missing").length,
      impliedDependencyCount: nextItems.filter((i) => i.source === "dependency_graph").length,
    },
  };
}
