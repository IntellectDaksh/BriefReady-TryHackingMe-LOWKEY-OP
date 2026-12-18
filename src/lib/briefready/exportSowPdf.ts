"use client";

import { jsPDF } from "jspdf";
import { buildAcceptanceCriteria, buildOutOfScopeShield } from "./scopeShield";
import { DISCIPLINE_LABELS, type AuditResult } from "./types";

export function downloadSowPdf(audit: AuditResult): void {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 46;
  const maxWidth = pageWidth - margin * 2;
  const today = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
  let y = 0;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 54) {
      doc.addPage();
      y = margin;
    }
  };

  const addSectionTitle = (num: string, title: string) => {
    ensureSpace(34);
    y += 12;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text(`${num}. ${title.toUpperCase()}`, margin, y);
    y += 6;
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.75);
    doc.line(margin, y, pageWidth - margin, y);
    y += 14;
  };

  const addText = (
    text: string,
    opts?: {
      size?: number;
      bold?: boolean;
      color?: [number, number, number];
      indent?: number;
      gapAfter?: number;
    }
  ) => {
    const size = opts?.size ?? 9.5;
    const bold = opts?.bold ?? false;
    const color = opts?.color ?? [51, 65, 85];
    const indent = opts?.indent ?? 0;
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(size);
    doc.setTextColor(...color);
    const lines = doc.splitTextToSize(text, maxWidth - indent) as string[];
    for (const line of lines) {
      ensureSpace(size + 5);
      doc.text(line, margin + indent, y);
      y += size + 4;
    }
    if (opts?.gapAfter) y += opts.gapAfter;
  };

  // Top Header Band
  doc.setFillColor(12, 23, 40);
  doc.rect(0, 0, pageWidth, 84, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.setTextColor(255, 255, 255);
  doc.text("STATEMENT OF WORK (SOW)", margin, 36);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(148, 163, 184);
  doc.text(
    `Discipline: ${DISCIPLINE_LABELS[audit.discipline]}   |   Prepared: ${today}   |   Generated via Lockinn`,
    margin,
    56
  );
  y = 104;

  // Metadata Summary Strip
  const confirmed = audit.items.filter((i) => i.status === "confirmed");
  const deliverables = confirmed.filter((i) => i.category === "deliverable");
  const specs = confirmed.filter((i) => i.category !== "deliverable");
  const openItems = audit.items.filter((i) => i.status !== "confirmed");
  const readinessPct = Math.round((confirmed.length / Math.max(1, audit.items.length)) * 100);

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y - 10, maxWidth, 34, 4, 4, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(30, 41, 59);
  doc.text(
    `LOCKED DELIVERABLES: ${deliverables.length}     |     CONFIRMED SPECS: ${specs.length}     |     SCOPE READINESS: ${readinessPct}%`,
    margin + 12,
    y + 10
  );
  y += 38;

  // 1. Executive Summary
  addSectionTitle("1", "Project Objective & Executive Summary");
  addText(audit.projectGoal, { size: 10, bold: true, color: [15, 23, 42], gapAfter: 6 });
  addText(`Client Reference Brief: "${audit.rawText.trim()}"`, {
    size: 8.8,
    color: [71, 85, 105],
    gapAfter: 4,
  });

  // 2. Confirmed Deliverables
  addSectionTitle("2", "In-Scope Deliverables");
  if (deliverables.length === 0) {
    addText("Core deliverables are pending final confirmation from the client brief.", {
      size: 9.5,
      color: [100, 116, 139],
      gapAfter: 4,
    });
  } else {
    deliverables.forEach((item, idx) => {
      addText(`${idx + 1}. ${item.title}`, { size: 9.8, bold: true, color: [15, 23, 42] });
      addText(
        `${item.detail}${item.exactQuote ? ` (Ref: "${item.exactQuote}")` : ""}`,
        { size: 9, color: [71, 85, 105], indent: 14, gapAfter: 4 }
      );
    });
  }

  // 3. Confirmed Creative & Technical Specifications
  addSectionTitle("3", "Confirmed Specifications, Constraints & Timeline");
  if (specs.length === 0) {
    addText("Technical/creative constraints and timeline milestones will be locked upon kickoff.", {
      size: 9.5,
      color: [100, 116, 139],
      gapAfter: 4,
    });
  } else {
    specs.forEach((item) => {
      addText(`• [${item.category.toUpperCase()}] ${item.title}: ${item.detail}`, {
        size: 9.2,
        color: [30, 41, 59],
        indent: 6,
        gapAfter: 3,
      });
    });
  }

  // 4. Acceptance Criteria & Out-of-Scope Shield
  const criteria = buildAcceptanceCriteria(audit.items);
  const shield = buildOutOfScopeShield(audit);
  addSectionTitle("4", "Acceptance Criteria & Out-of-Scope Shield");
  if (criteria.length > 0) {
    addText("Definition of Done (Confirmed Deliverables):", {
      size: 9.2,
      bold: true,
      color: [15, 23, 42],
      gapAfter: 2,
    });
    criteria.slice(0, 6).forEach((c) => {
      addText(`• ${c.deliverableTitle}: ${c.criterion}`, {
        size: 8.8,
        color: [30, 41, 59],
        indent: 8,
        gapAfter: 2,
      });
    });
  }
  addText("Out-of-Scope / Excluded Until Written Change Order:", {
    size: 9.2,
    bold: true,
    color: [15, 23, 42],
    gapAfter: 2,
  });
  shield.forEach((clause) => {
    addText(`• ${clause}`, {
      size: 8.8,
      color: [71, 85, 105],
      indent: 8,
      gapAfter: 2,
    });
  });

  // 5. Approval & Sign-Off
  addSectionTitle("5", "Authorization & Sign-Off");
  addText(
    "By signing below, both parties agree to the deliverables, specifications, and scope boundaries outlined in this Statement of Work.",
    { size: 9, color: [71, 85, 105], gapAfter: 22 }
  );
  ensureSpace(64);
  doc.setDrawColor(148, 163, 184);
  doc.line(margin, y, margin + 210, y);
  doc.line(pageWidth - margin - 210, y, pageWidth - margin, y);
  y += 13;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(30, 41, 59);
  doc.text("Client Signature & Date", margin, y);
  doc.text("Service Provider Signature & Date", pageWidth - margin - 210, y);

  // Page numbers
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `Lockinn Statement of Work  •  Page ${p} of ${totalPages}`,
      margin,
      pageHeight - 24
    );
  }

  doc.save("lockinn_Scope_of_Work.pdf");
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("briefready:sow-exported"));
  }
}

export function downloadBriefJson(audit: AuditResult): void {
  const payload = {
    schema: "lockinn.brief.v1",
    generatedAt: new Date().toISOString(),
    discipline: audit.discipline,
    projectGoal: audit.projectGoal,
    summary: audit.summary,
    items: audit.items,
    questions: audit.questions,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "lockinn_validated_brief.json";
  a.click();
  URL.revokeObjectURL(url);
}

export function downloadBriefWord(audit: AuditResult): void {
  const esc = (s: string) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const confirmed = audit.items
    .filter((i) => i.status === "confirmed")
    .map((i) => `<li><strong>${esc(i.title)}</strong>: ${esc(i.detail)}${i.exactQuote ? ` <em>(&ldquo;${esc(i.exactQuote)}&rdquo;)</em>` : ""}</li>`)
    .join("");
  const open = audit.items
    .filter((i) => i.status !== "confirmed")
    .map((i) => `<li><strong>[${i.status.toUpperCase()}] ${esc(i.title)}</strong>: ${esc(i.detail)}</li>`)
    .join("");
  const qs = audit.questions
    .map((q) => `<li><strong>${esc(q.topic)}</strong>: ${esc(q.question)}</li>`)
    .join("");
  const html = `<html><head><meta charset="utf-8"><title>Lockinn Scope Brief</title></head><body style="font-family:Segoe UI,sans-serif;line-height:1.5;">
    <h1>Lockinn — Scope of Work &amp; Brief Audit</h1>
    <p><strong>Goal:</strong> ${esc(audit.projectGoal)}</p>
    <h2>Confirmed Scope</h2><ul>${confirmed || "<li>None confirmed yet.</li>"}</ul>
    <h2>Open Risks &amp; Missing Details</h2><ul>${open || "<li>None.</li>"}</ul>
    <h2>Client Follow-Up Questions</h2><ol>${qs || "<li>None.</li>"}</ol>
  </body></html>`;
  const blob = new Blob([html], { type: "application/msword" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "lockinn_scope_brief.doc";
  a.click();
  URL.revokeObjectURL(url);
}
