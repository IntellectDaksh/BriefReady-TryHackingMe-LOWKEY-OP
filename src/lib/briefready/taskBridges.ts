import type { AuditResult } from "./types";
import {
  buildAcceptanceCriteria,
  buildOutOfScopeShield,
  buildQuoteAndMilestones,
} from "./scopeShield";
import { estimateEffort } from "./effortEstimator";

function csvCell(val: string): string {
  const clean = (val ?? "").replace(/\r?\n/g, " ").replace(/"/g, '""');
  return `"${clean}"`;
}

export function exportLinearJson(
  audit: AuditResult,
  hourlyRate = 75,
  customExclusions: string[] = []
): string {
  const effort = estimateEffort(audit);
  const quote = buildQuoteAndMilestones(effort.totalMultiplier, 12, hourlyRate);
  const criteria = buildAcceptanceCriteria(audit.items);
  const exclusions = [...buildOutOfScopeShield(audit), ...customExclusions];

  const confirmedItems = audit.items.filter((i) => i.status === "confirmed");

  const payload = {
    schema: "briefready.linear.v1",
    project: {
      name: audit.projectGoal || "Verified Creative Brief",
      discipline: audit.discipline,
      estimatedHours: `${quote.minHours}-${quote.maxHours}h`,
      estimatedBudget: `$${quote.minCost}-$${quote.maxCost}`,
    },
    issues: [
      ...confirmedItems.map((item, idx) => ({
        title: item.title,
        state: "Todo",
        priority: 2,
        labels: ["Deliverable", audit.discipline],
        description: `${item.exactQuote ? `Evidence: "${item.exactQuote}"\n\n` : ""}Acceptance Criteria:\n- ${criteria[idx % Math.max(1, criteria.length)]?.criterion || "Client sign-off on deliverable."}`,
      })),
      ...audit.questions.map((q) => ({
        title: `[Blocker] Clarify ${q.topic}`,
        state: "Backlog",
        priority: q.priority,
        labels: ["Client-Blocker"],
        description: q.question,
      })),
    ],
    outOfScopeShield: exclusions,
  };

  return JSON.stringify(payload, null, 2);
}

export function exportJiraCsv(audit: AuditResult): string {
  const header = ["Summary", "Issue Type", "Priority", "Description", "Labels"].join(",");
  const rows: string[] = [header];

  for (const item of audit.items.filter((i) => i.status === "confirmed")) {
    rows.push(
      [
        csvCell(item.title),
        csvCell("Task"),
        csvCell("Medium"),
        csvCell(item.exactQuote ? `Source quote: "${item.exactQuote}"` : "Confirmed deliverable"),
        csvCell(`briefready,${audit.discipline}`),
      ].join(",")
    );
  }

  for (const q of audit.questions) {
    rows.push(
      [
        csvCell(`Clarify: ${q.topic}`),
        csvCell("Sub-task"),
        csvCell(q.priority === 1 ? "High" : "Medium"),
        csvCell(q.question),
        csvCell("client-blocker"),
      ].join(",")
    );
  }

  return rows.join("\n");
}

export function exportNotionMarkdown(
  audit: AuditResult,
  hourlyRate = 75,
  customExclusions: string[] = []
): string {
  const effort = estimateEffort(audit);
  const quote = buildQuoteAndMilestones(effort.totalMultiplier, 12, hourlyRate);
  const criteria = buildAcceptanceCriteria(audit.items);
  const exclusions = [...buildOutOfScopeShield(audit), ...customExclusions];

  return [
    `# ${audit.projectGoal || "Verified Project Brief"}`,
    `- **Discipline:** ${audit.discipline}`,
    `- **Effort Multiplier:** ${effort.totalMultiplier.toFixed(1)}x (${quote.minHours}–${quote.maxHours} hrs)`,
    `- **Quote Range:** $${quote.minCost} – $${quote.maxCost} (@ $${hourlyRate}/hr)`,
    ``,
    `## Deliverables Checklist`,
    ...audit.items
      .filter((i) => i.status === "confirmed")
      .map((c) => `- [ ] ${c.title}${c.exactQuote ? ` _(Ref: "${c.exactQuote}")_` : ""}`),
    ``,
    `## Acceptance Criteria`,
    ...criteria.map((c) => `- **${c.deliverableTitle}**: ${c.criterion}`),
    ``,
    `## Out-of-Scope ("Not Included") Shield`,
    ...exclusions.map((e) => `- ${e}`),
    ``,
    `## Milestones`,
    ...quote.milestones.map((m) => `- **${m.label}** (${m.pct}%): $${m.amountMin}–$${m.amountMax}`),
  ].join("\n");
}

export function exportContractPacketMarkdown(
  audit: AuditResult,
  hourlyRate = 75,
  customExclusions: string[] = [],
  signoffMeta?: { roomSlug?: string | null; contentHash?: string | null; signedBy?: string | null; signedAt?: string | null }
): string {
  const body = exportNotionMarkdown(audit, hourlyRate, customExclusions);
  const sigBlock = [
    ``,
    `---`,
    `## Scope-Lock & E-Signature Verification`,
    `- **Room ID:** ${signoffMeta?.roomSlug || "Local Draft"}`,
    `- **Scope SHA-256 Hash:** \`${signoffMeta?.contentHash || "Pending Lock"}\``,
    `- **Client Sign-Off:** ${signoffMeta?.signedBy ? `${signoffMeta.signedBy} (${signoffMeta.signedAt})` : "Pending Client Signature"}`,
    ``,
    `Client Signature: ___________________________    Date: _______________`,
    `Provider Signature: _________________________    Date: _______________`,
  ].join("\n");

  return `${body}\n${sigBlock}`;
}
