export interface SupersededDecision {
  dropped: string;
  reason: string;
  turnIndex: number;
}

export interface ParsedThread {
  isThread: boolean;
  messageCount: number;
  speakers: string[];
  superseded: SupersededDecision[];
  effectiveText: string;
}

const TURN_LINE_RE =
  /^(?:\[?\d{1,2}[:.]\d{2}(?:\s*[ap]m)?\]?\s*(?:-\s*)?|\d{1,2}[/-]\d{1,2}(?:[/-]\d{2,4})?,?\s*\d{1,2}[:.]\d{2}(?:\s*[ap]m)?\s*-\s*)?([A-Z][a-zA-Z0-9 ._-]{1,24}):\s+(.+)$/;

const DROP_RE =
  /\b(?:actually\s+)?(?:skip|drop|forget|cancel|remove|no\s+need\s+for|cut)\s+(?:the\s+)?([a-z0-9\s-]{2,32}?)(?=\s*(?:,|and\b|instead\b|\.|!|\?|$))/gi;

const INSTEAD_RE =
  /\binstead\s+of\s+(?:the\s+)?([a-z0-9\s-]{2,28}?)\s*(?:,|\s+(?:add|do|use|build|make))\s+/gi;

export function parseMessageThread(rawText: string): ParsedThread {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const turns: Array<{ speaker: string; body: string }> = [];
  for (const line of lines) {
    const m = TURN_LINE_RE.exec(line);
    if (m) {
      turns.push({ speaker: m[1].trim(), body: m[2].trim() });
    } else if (turns.length > 0) {
      turns[turns.length - 1].body += ` ${line}`;
    }
  }

  const isThread = turns.length >= 2;
  if (!isThread) {
    return {
      isThread: false,
      messageCount: 1,
      speakers: [],
      superseded: [],
      effectiveText: rawText,
    };
  }

  const speakers = Array.from(new Set(turns.map((t) => t.speaker)));
  const superseded: SupersededDecision[] = [];
  const droppedTerms: string[] = [];

  turns.forEach((turn, idx) => {
    for (const m of turn.body.matchAll(DROP_RE)) {
      const term = m[1].trim();
      if (term.length >= 2) {
        droppedTerms.push(term);
        superseded.push({
          dropped: term,
          reason: `Superseded in turn ${idx + 1} (${turn.speaker}): "${m[0].trim()}"`,
          turnIndex: idx + 1,
        });
      }
    }
    for (const m of turn.body.matchAll(INSTEAD_RE)) {
      const term = m[1].trim();
      if (term.length >= 2) {
        droppedTerms.push(term);
        superseded.push({
          dropped: term,
          reason: `Replaced in turn ${idx + 1} (${turn.speaker}): "${m[0].trim()}"`,
          turnIndex: idx + 1,
        });
      }
    }
  });

  // Strip dropped terms from earlier turns so deterministic audit won't confirm cancelled items
  const cleanedTurns = turns.map((turn, idx) => {
    let body = turn.body;
    // Remove cancellation clauses themselves so e.g. "skip the blog" doesn't match "blog"
    body = body.replace(DROP_RE, "").replace(INSTEAD_RE, " ");
    // Remove dropped terms from earlier turns
    for (const sup of superseded) {
      if (idx + 1 < sup.turnIndex) {
        const esc = sup.dropped.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        body = body.replace(new RegExp(`\\b${esc}\\b`, "gi"), "");
      }
    }
    return body.replace(/\s{2,}/g, " ").trim();
  });

  return {
    isThread: true,
    messageCount: turns.length,
    speakers,
    superseded,
    effectiveText: cleanedTurns.filter(Boolean).join(". "),
  };
}

const WHATSAPP_TIMESTAMP_SPEAKER_RE =
  /^(?:\[?\d{1,2}[:.]\d{2}(?:\s*[ap]m)?(?:,\s*|\s*-\s*)|\d{1,2}[/-]\d{1,2}(?:[/-]\d{2,4})?,?\s*\d{1,2}[:.]\d{2}(?:\s*[ap]m)?\s*-\s*)([A-Za-z][A-Za-z0-9 ._-]{1,28}?)\]:?\s+(.+)$/i;

export function filterClientOnlyThread(rawText: string): {
  detected: boolean;
  filteredText: string;
  removedCount: number;
} {
  const lines = rawText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const clientLines: string[] = [];
  let removedCount = 0;
  let matchedAny = false;

  for (const line of lines) {
    const m = WHATSAPP_TIMESTAMP_SPEAKER_RE.exec(line) || TURN_LINE_RE.exec(line);
    if (m) {
      matchedAny = true;
      const speaker = m[1].trim().toLowerCase();
      const body = m[2].trim();
      if (speaker === "me" || speaker === "you" || speaker === "freelancer" || speaker === "studio") {
        removedCount += 1;
      } else {
        clientLines.push(body);
      }
    } else {
      clientLines.push(line);
    }
  }

  return {
    detected: matchedAny && removedCount > 0,
    filteredText: matchedAny ? clientLines.join("\n") : rawText,
    removedCount,
  };
}

export interface ConflictFinding {
  kind: "budget" | "timeline";
  values: string[];
  message: string;
}

export function detectMultiTurnConflicts(rawText: string): ConflictFinding[] {
  const conflicts: ConflictFinding[] = [];
  const moneyMatches = Array.from(
    new Set(
      (rawText.match(/(?:\$|₹|€|£)\s?\d[\d,]*(?:\.\d+)?|\b\d[\d,]*\s*(?:usd|inr|eur|gbp)\b/gi) ?? [])
        .map((m) => m.replace(/\s+/g, "").toLowerCase())
    )
  );
  if (moneyMatches.length >= 2) {
    conflicts.push({
      kind: "budget",
      values: moneyMatches,
      message: `Conflicting budget figures detected (${moneyMatches.join(" vs ")}). Confirm one budget before sharing.`,
    });
  }

  const deadlineMatches = Array.from(
    new Set(
      (rawText.match(/\b(?:by\s+(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|tomorrow|next\s+week|next\s+month|eod|end\s+of\s+week)|in\s+\d+\s+(?:days?|weeks?|months?))\b/gi) ?? [])
        .map((m) => m.toLowerCase().trim())
    )
  );
  if (deadlineMatches.length >= 2) {
    conflicts.push({
      kind: "timeline",
      values: deadlineMatches,
      message: `Conflicting timelines detected (${deadlineMatches.join(" vs ")}). Confirm one target date before sharing.`,
    });
  }

  return conflicts;
}
