import { jsPDF } from "jspdf";
import { runDeterministicAudit } from "./deterministicEngine";
import { estimateEffort, type EffortEstimate } from "./effortEstimator";
import { DISCIPLINE_LABELS, type AuditResult, type BriefItem } from "./types";

export interface ChangeOrderDiff {
  baselineGoal: string;
  followupText: string;
  discipline: AuditResult["discipline"];
  addedItems: BriefItem[];
  newRisks: BriefItem[];
  baselineEffort: EffortEstimate;
  newEffort: EffortEstimate;
  effortDelta: number;
}

export function generateChangeOrder(
  baseline: AuditResult,
  followupText: string
): ChangeOrderDiff {
  const followupAudit = runDeterministicAudit(followupText, baseline.discipline);
  const baseTitles = new Set(baseline.items.map((i) => i.title.toLowerCase()));

  const addedItems = followupAudit.items.filter(
    (i) => i.status === "confirmed" && !baseTitles.has(i.title.toLowerCase())
  );
  const newRisks = followupAudit.items.filter(
    (i) => i.status !== "confirmed" && !baseTitles.has(i.title.toLowerCase())
  );

  const baselineEffort = estimateEffort(baseline);
  const newEffort = estimateEffort({
    ...followupAudit,
    rawText: `${baseline.rawText}\n${followupText}`,
    items: [...baseline.items, ...addedItems, ...newRisks],
  });

  return {
    baselineGoal: baseline.projectGoal,
    followupText,
    discipline: baseline.discipline,
    addedItems,
    newRisks,
    baselineEffort,
    newEffort,
    effortDelta: Number((newEffort.totalMultiplier - baselineEffort.totalMultiplier).toFixed(1)),
  };
}

export function formatChangeOrderText(co: ChangeOrderDiff): string {
  const lines = [
    "CHANGE ORDER ADDENDUM (Post-Lock Scope Diff)",
    `Discipline: ${DISCIPLINE_LABELS[co.discipline]}`,
    `Effort Impact: ${co.baselineEffort.totalMultiplier}x -> ${co.newEffort.totalMultiplier}x (${co.effortDelta >= 0 ? "+" : ""}${co.effortDelta}x)`,
    "",
    "New Request:",
    `"${co.followupText.trim()}"`,
    "",
    `Added In-Scope Items (${co.addedItems.length}):`,
    ...(co.addedItems.length > 0
      ? co.addedItems.map((i) => `+ ${i.title}: ${i.detail}`)
      : ["(No new confirmed deliverables detected)"]),
    "",
    `New Unresolved Risks (${co.newRisks.length}):`,
    ...(co.newRisks.length > 0
      ? co.newRisks.map((i) => `? ${i.title}: ${i.needToKnow ?? i.detail}`)
      : ["(None)"]),
  ];
  return lines.join("\n");
}

export function downloadChangeOrderPdf(co: ChangeOrderDiff): void {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 46;
  const maxWidth = pageWidth - margin * 2;
  let y = 0;

  doc.setFillColor(12, 23, 40);
  doc.rect(0, 0, pageWidth, 76, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(255, 255, 255);
  doc.text("CHANGE ORDER ADDENDUM", margin, 36);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(148, 163, 184);
  doc.text(
    `Discipline: ${DISCIPLINE_LABELS[co.discipline]}   |   Effort Delta: ${co.baselineEffort.totalMultiplier}x -> ${co.newEffort.totalMultiplier}x`,
    margin,
    54
  );
  y = 100;

  const writeLines = (text: string, size = 9.5, bold = false, color: [number, number, number] = [30, 41, 59]) => {
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(size);
    doc.setTextColor(...color);
    const lines = doc.splitTextToSize(text, maxWidth) as string[];
    for (const line of lines) {
      doc.text(line, margin, y);
      y += size + 4;
    }
  };

  writeLines("1. BASELINE SOW REFERENCE", 10.5, true, [15, 23, 42]);
  y += 2;
  writeLines(co.baselineGoal, 9.2);
  y += 10;

  writeLines("2. REQUESTED ADDITION / CHANGE", 10.5, true, [15, 23, 42]);
  y += 2;
  writeLines(`"${co.followupText.trim()}"`, 9.2, false, [71, 85, 105]);
  y += 10;

  writeLines(`3. ADDED DELIVERABLES & SCOPE (${co.addedItems.length})`, 10.5, true, [15, 23, 42]);
  y += 2;
  if (co.addedItems.length === 0) {
    writeLines("No new confirmed deliverables added.", 9.2);
  } else {
    co.addedItems.forEach((i) => writeLines(`+ ${i.title} â€” ${i.detail}`, 9.2, false, [15, 154, 110]));
  }
  y += 10;

  writeLines(`4. NEW UNRESOLVED CLARIFICATIONS (${co.newRisks.length})`, 10.5, true, [15, 23, 42]);
  y += 2;
  if (co.newRisks.length === 0) {
    writeLines("None.", 9.2);
  } else {
    co.newRisks.forEach((i) => writeLines(`? ${i.title}: ${i.needToKnow ?? i.detail}`, 9.2, false, [154, 91, 12]));
  }

  y += 24;
  doc.setDrawColor(148, 163, 184);
  doc.line(margin, y, margin + 200, y);
  doc.line(pageWidth - margin - 200, y, pageWidth - margin, y);
  y += 13;
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text("Client Approval & Date", margin, y);
  doc.text("Service Provider Sign-Off & Date", pageWidth - margin - 200, y);

  doc.save("briefready_Change_Order.pdf");
}
