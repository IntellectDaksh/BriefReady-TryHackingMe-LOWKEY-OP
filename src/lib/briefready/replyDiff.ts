import type { AuditResult, BriefItem } from "./types";

const RESOLUTION_RULES: Array<{
  itemMatch: RegExp;
  replySignal: RegExp;
}> = [
  {
    itemMatch: /page|screen/i,
    replySignal: /\b(\d+\s*pages?|landing\s*page|home|about|menu|contact|single\s*page)\b/i,
  },
  {
    itemMatch: /payment|gateway|order/i,
    replySignal: /\b(stripe|razorpay|paypal|whatsapp|cash|cod|form\s*only|checkout)\b/i,
  },
  {
    itemMatch: /copy|photo|content|asset|menu\s*data/i,
    replySignal: /\b(we(?:'ll| will)\s*(?:send|provide)|client\s*provides|i(?:'ll| will)\s*send|placeholder|spreadsheet|photos?\s*ready)\b/i,
  },
  {
    itemMatch: /date|deadline|timeline|quickly|launch/i,
    replySignal: /\b(monday|tuesday|wednesday|thursday|friday|\d{1,2}[/-]\d{1,2}|next\s+week|\d+\s*(?:days?|weeks?)|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{1,2})\b/i,
  },
  {
    itemMatch: /done|hosting|domain|platform|figma/i,
    replySignal: /\b(vercel|netlify|domain|our\s*hosting|revisions?|handoff|figma|webflow|framer|wordpress|next\.?js)\b/i,
  },
  {
    itemMatch: /graphics|illustration|motion|animation/i,
    replySignal: /\b(stock|custom|bespoke|subtle|lottie|webgl|we(?:'ll| will)\s*provide|icon\s*pack)\b/i,
  },
  {
    itemMatch: /template|layout/i,
    replySignal: /\b(shared\s*template|reusable|unique\s*layout|custom\s*layout|one\s*template)\b/i,
  },
  {
    itemMatch: /loyalty/i,
    replySignal: /\b(yes|include|phase\s*2|skip|no\s*loyalty|drop)\b/i,
  },
];

/**
 * Diffs a client's follow-up reply against unresolved ('missing' / 'unclear') items,
 * flipping matched items to 'confirmed' with the client's reply quote.
 */
export function mergeClientReply(
  current: AuditResult,
  replyText: string
): { updated: AuditResult; resolvedIds: string[] } {
  const trimmed = replyText.trim();
  if (!trimmed) return { updated: current, resolvedIds: [] };

  const sentences = trimmed
    .split(/[\n.!?;]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const resolvedIds: string[] = [];

  const updatedItems: BriefItem[] = current.items.map((item) => {
    if (item.status === "confirmed") return item;

    for (const rule of RESOLUTION_RULES) {
      if (rule.itemMatch.test(item.title)) {
        const matchingSentence = sentences.find((s) => rule.replySignal.test(s));
        if (matchingSentence) {
          resolvedIds.push(item.id);
          return {
            ...item,
            status: "confirmed",
            detail: `Confirmed via client reply: "${matchingSentence}"`,
            exactQuote: matchingSentence,
            riskReason: undefined,
            source: "reply_diff",
            checked: true,
          };
        }
      }
    }
    return item;
  });

  const remainingQuestions = current.questions.filter(
    (q) => !q.linkedItemId || !resolvedIds.includes(q.linkedItemId)
  );

  return {
    resolvedIds,
    updated: {
      ...current,
      items: updatedItems,
      questions: remainingQuestions,
      summary: {
        confirmedCount: updatedItems.filter((i) => i.status === "confirmed").length,
        unclearCount: updatedItems.filter((i) => i.status === "unclear").length,
        missingCount: updatedItems.filter((i) => i.status === "missing").length,
        impliedDependencyCount: updatedItems.filter((i) => i.source === "dependency_graph").length,
      },
    },
  };
}
