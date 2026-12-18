import type { AuditResult, ClientQuestion, CreativeDiscipline } from "./types";

export interface IntakePayload {
  id: string;
  goal: string;
  discipline: CreativeDiscipline;
  questions: Array<Pick<ClientQuestion, "id" | "topic" | "question" | "options" | "priority">>;
  expiresAt?: string;
  pin?: string;
}

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let bin = "";
  bytes.forEach((b) => {
    bin += String.fromCharCode(b);
  });
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(b64: string): string {
  const pad = b64.length % 4 === 0 ? "" : "=".repeat(4 - (b64.length % 4));
  const bin = atob(b64.replace(/-/g, "+").replace(/_/g, "/") + pad);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

export function buildIntakeUrl(
  audit: AuditResult,
  origin = "",
  opts?: { expiresInDays?: number; pin?: string }
): string {
  const id = Math.random().toString(36).slice(2, 8);
  const payload: IntakePayload = {
    id,
    goal: audit.projectGoal,
    discipline: audit.discipline,
    questions: audit.questions.slice(0, 8).map((q) => ({
      id: q.id,
      topic: q.topic,
      question: q.question,
      options: q.options,
      priority: q.priority,
    })),
    ...(opts?.expiresInDays
      ? { expiresAt: new Date(Date.now() + opts.expiresInDays * 86_400_000).toISOString() }
      : {}),
    ...(opts?.pin && /^\d{4}$/.test(opts.pin) ? { pin: opts.pin } : {}),
  };
  const encoded = toBase64Url(JSON.stringify(payload));
  return `${origin}/intake/${id}?d=${encoded}`;
}

export function decodeIntakePayload(encoded: string | null): IntakePayload | null {
  if (!encoded) return null;
  try {
    return JSON.parse(fromBase64Url(encoded)) as IntakePayload;
  } catch {
    return null;
  }
}
