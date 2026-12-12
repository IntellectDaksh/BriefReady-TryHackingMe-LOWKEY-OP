"use client";

import { jsPDF } from "jspdf";
import { DISCIPLINE_LABELS, type AuditResult } from "./types";

export function downloadSowPdf(audit: AuditResult): void {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 44;
  const maxWidth = pageWidth - margin * 2;
  let y = margin;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
  };

  const addHeading = (text: string) => {
    ensureSpace(28);
    y += 8;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(9, 21, 32);
    doc.text(text, margin, y);
    y += 5;
    doc.setDrawColor(203, 213, 225);
    doc.line(margin, y, pageWidth - margin, y);
    y += 14;
  };

  const addWrapped = (text: string, fontSize = 9.5, bold = false, color: [number, number, number] = [30, 41, 59]) => {
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(fontSize);
    doc.setTextColor(...color);
    const lines = doc.splitTextToSize(text, maxWidth) as string[];
    for (const line of lines) {
      ensureSpace(fontSize + 5);
      doc.text(line, margin, y);
      y += fontSize + 4;
    }
  };

  // Header
  doc.setFont("helvetica", "bold");
  doc.setFontSize(17);
  doc.setTextColor(9, 21, 32);
  doc.text("BriefReady — Scope of Work (SOW) & Brief Audit", margin, y);
  y += 16;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text(
    `Discipline: ${DISCIPLINE_LABELS[audit.discipline]}  |  Confirmed: ${audit.summary.confirmedCount}  |  Unclear: ${audit.summary.unclearCount}  |  To be confirmed: ${audit.summary.missingCount}`,
    margin,
    y
  );
  y += 10;
  doc.setDrawColor(9, 21, 32);
  doc.setLineWidth(1.2);
  doc.line(margin, y, pageWidth - margin, y);
  doc.setLineWidth(0.5);
  y += 12;

  // 1. Project Goal
  addHeading("1. Project Overview");
  addWrapped(audit.projectGoal, 10);

  // 2. Original Client Request
  addHeading("2. Original Client Request & Locked Addendums");
  addWrapped(audit.rawText.trim(), 9.2, false, [51, 65, 85]);

  // 3. Confirmed Scope
  addHeading("3. Confirmed Scope & Deliverables Checklist");
  const confirmed = audit.items.filter((i) => i.status === "confirmed");
  if (confirmed.length === 0) {
    addWrapped("No items confirmed yet.", 9.5);
  } else {
    for (const item of confirmed) {
      addWrapped(`[${item.checked ? "x" : " "}] ${item.title} (${item.category.toUpperCase()})`, 9.5, true, [15, 154, 110]);
      addWrapped(`    ${item.detail}${item.exactQuote ? ` — Quote: "${item.exactQuote}"` : ""}`, 9);
      y += 2;
    }
  }

  // 4. Unresolved Scope Errors & Open Decisions
  addHeading("4. Unresolved Ambiguities & Missing Decisions (Out of Scope Until Confirmed)");
  const unresolved = audit.items.filter((i) => i.status !== "confirmed");
  if (unresolved.length === 0) {
    addWrapped("All identified decisions have been confirmed.", 9.5);
  } else {
    for (const item of unresolved) {
      const tag = item.status === "unclear" ? "UNCLEAR" : "TO BE CONFIRMED";
      const color: [number, number, number] = item.status === "unclear" ? [154, 91, 12] : [201, 42, 53];
      addWrapped(`[${tag}] ${item.title}`, 9.5, true, color);
      addWrapped(`    ${item.detail}`, 9);
      if (item.needToKnow) {
        addWrapped(`    Need to know: ${item.needToKnow}`, 9, false, [9, 21, 32]);
      }
      y += 2;
    }
  }

  // 5. Pending Questions
  if (audit.questions.length > 0) {
    addHeading("5. Pending Questions for Client");
    audit.questions.forEach((q, idx) => {
      addWrapped(`${idx + 1}. ${q.topic}: ${q.question}`, 9.2, true);
      for (const opt of q.options) {
        addWrapped(`    ${opt}`, 8.8, false, [71, 85, 105]);
      }
      y += 2;
    });
  }

  // 6. Sign-Off
  ensureSpace(70);
  y += 18;
  doc.setDrawColor(148, 163, 184);
  doc.line(margin, y, margin + 210, y);
  doc.line(pageWidth - margin - 210, y, pageWidth - margin, y);
  y += 12;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text("Client Approval (Name & Date)", margin, y);
  doc.text("Creator / Builder Sign-Off (Name & Date)", pageWidth - margin - 210, y);

  doc.save("BriefReady_Scope_of_Work.pdf");
}
