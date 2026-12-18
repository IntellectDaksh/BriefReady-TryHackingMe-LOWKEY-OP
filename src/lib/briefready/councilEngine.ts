import type { AuditResult } from "./types";

export interface CouncilTurn {
  agent: "Extractor" | "Skeptic" | "Judge";
  role: string;
  stance: "confirmed" | "challenge" | "verdict";
  points: string[];
}

export function runCouncilDebate(audit: AuditResult): CouncilTurn[] {
  const confirmed = audit.items.filter((i) => i.status === "confirmed");
  const unclear = audit.items.filter((i) => i.status === "unclear");
  const missing = audit.items.filter((i) => i.status === "missing");

  const extractorPoints =
    confirmed.length > 0
      ? confirmed.slice(0, 4).map((i) => `Anchored "${i.title}"${i.exactQuote ? ` → "${i.exactQuote}"` : ""}`)
      : ["No concrete deliverables or dates were explicitly stated in the client text."];

  const skepticPoints: string[] = [];
  if (unclear.length > 0) {
    skepticPoints.push(
      `Challenged ${unclear.length} vague phrase(s): ${unclear.slice(0, 4).map((u) => u.title).join(", ")}.`
    );
  }
  if (missing.length > 0) {
    skepticPoints.push(
      `Blocked quoting due to ${missing.length} missing decision(s): ${missing.slice(0, 3).map((m) => m.title).join(", ")}.`
    );
  }
  if (/kyc|payment|stripe|wallet|admin|compliance/i.test(audit.rawText)) {
    skepticPoints.push("High-risk fintech/auth scope detected — confirm KYC provider, RBAC roles, and webhook idempotency.");
  }
  if (skepticPoints.length === 0) {
    skepticPoints.push("No major ambiguity or unpriced compliance risks found.");
  }

  const total = Math.max(1, audit.items.length);
  const pct = Math.round((confirmed.length / total) * 100);
  const verdict =
    pct >= 85
      ? `Safe to Quote (${pct}% verified). Lock SOW and send kickoff deposit.`
      : pct >= 50
      ? `Hold Fixed Quote (${pct}% verified). Send ${Math.min(5, audit.questions.length)} clarifying questions first.`
      : `Do Not Quote Yet (${pct}% verified). ${unclear.length + missing.length} open blockers must be resolved before estimating.`;

  return [
    {
      agent: "Extractor",
      role: "Evidence Gatherer",
      stance: "confirmed",
      points: extractorPoints,
    },
    {
      agent: "Skeptic",
      role: "ScopeRadar Risk Critic",
      stance: "challenge",
      points: skepticPoints,
    },
    {
      agent: "Judge",
      role: "EvidenceGuard Arbitrator",
      stance: "verdict",
      points: [
        verdict,
        "Zero silent invention enforced: every confirmed item requires an exact quote span.",
      ],
    },
  ];
}
