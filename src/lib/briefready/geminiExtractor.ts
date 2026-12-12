import { z } from "zod";
import { detectDiscipline, expandDependenciesAndGaps } from "./dependencyGraph";
import { runDeterministicAudit } from "./deterministicEngine";
import { verifyAndEnforceItems } from "./spanVerifier";
import type {
  AuditResult,
  BriefItem,
  ClientQuestion,
  CreativeDiscipline,
} from "./types";

const GeminiResponseSchema = z.object({
  projectGoal: z.string().optional(),
  items: z.array(
    z.object({
      category: z.enum(["deliverable", "feature", "constraint", "date", "responsibility"]),
      status: z.enum(["confirmed", "unclear", "missing"]),
      title: z.string().min(2),
      detail: z.string().min(2),
      exactQuote: z.string().optional(),
      riskReason: z.string().optional(),
      needToKnow: z.string().optional(),
    })
  ),
  questions: z.array(
    z.object({
      priority: z.number().int().min(1).max(3),
      topic: z.string(),
      question: z.string(),
      options: z.array(z.string()).default([]),
    })
  ),
});

export async function runHybridAudit(
  rawText: string,
  overrideDiscipline?: CreativeDiscipline
): Promise<AuditResult> {
  const discipline = overrideDiscipline ?? detectDiscipline(rawText);
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return runDeterministicAudit(rawText, discipline);
  }

  try {
    const prompt = `You are BriefReady, an adversarial brief auditor for ANY creative discipline (Web/App, Branding/Graphic Design, Video/Motion, Copywriting/Content).
Analyze the pasted client request below (detected discipline: ${discipline}). NEVER invent unstated deliverables, dimensions, deadlines, or specs.
Rules:
1. Extract explicit deliverables, features, constraints, dates, and responsibilities.
2. Every 'confirmed' or 'unclear' item MUST include exactQuote copied character-for-character from the client request.
3. Mark vague words ("modern", "new age", "punchy", "immersive", "quickly", "ASAP", "decent"), negative-only specs ("not shit", "avoid clichés"), unnamed indefinite brands ("a coffee brand"), or hedged prefixes ("maybe write blog posts") as 'unclear' with riskReason and needToKnow.
4. POSITIVE PRECISION: Do NOT over-flag concrete color directions ("shades of brown", "#3E2723"), explicit usage placements ("for packaging, social media"), or specs the client already supplied ("Stripe checkout", "client supplies copy").
5. Generate 3-6 prioritized client questions (priority 1 = highest scope risk) with short A/B/C options.

Client Request:
"""
${rawText}
"""`;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.1,
            responseMimeType: "application/json",
          },
        }),
        signal: AbortSignal.timeout(12000),
      }
    );

    if (!res.ok) {
      return runDeterministicAudit(rawText, discipline);
    }

    const data = await res.json();
    const rawJson = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawJson) {
      return runDeterministicAudit(rawText, discipline);
    }

    const parsed = GeminiResponseSchema.parse(JSON.parse(rawJson));
    const candidateItems: BriefItem[] = parsed.items.map((it, idx) => ({
      id: `ai-${idx + 1}`,
      category: it.category,
      status: it.status,
      title: it.title,
      detail: it.detail,
      exactQuote: it.exactQuote,
      riskReason: it.riskReason,
      needToKnow: it.needToKnow,
      source: "explicit",
      checked: it.status === "confirmed",
    }));

    const verifiedItems = verifyAndEnforceItems(rawText, candidateItems);
    const { extraItems, extraQuestions } = expandDependenciesAndGaps(
      rawText,
      verifiedItems,
      discipline
    );
    const allItems = [...verifiedItems, ...extraItems];

    const aiQuestions: ClientQuestion[] = parsed.questions.map((q, idx) => ({
      id: `ai-q-${idx + 1}`,
      priority: (q.priority === 1 || q.priority === 2 || q.priority === 3 ? q.priority : 2) as 1 | 2 | 3,
      topic: q.topic,
      question: q.question,
      options: q.options,
    }));

    const mergedQuestions = [...aiQuestions, ...extraQuestions]
      .filter((q, i, arr) => arr.findIndex((x) => x.topic.toLowerCase() === q.topic.toLowerCase()) === i)
      .sort((a, b) => a.priority - b.priority)
      .slice(0, 8);

    return {
      rawText,
      discipline,
      projectGoal: parsed.projectGoal || rawText.split(/[\n.!?]/)[0]?.trim() || rawText,
      items: allItems,
      questions: mergedQuestions,
      engineMode: "gemini+verifier",
      summary: {
        confirmedCount: allItems.filter((i) => i.status === "confirmed").length,
        unclearCount: allItems.filter((i) => i.status === "unclear").length,
        missingCount: allItems.filter((i) => i.status === "missing").length,
        impliedDependencyCount: allItems.filter((i) => i.source === "dependency_graph").length,
      },
    };
  } catch {
    return runDeterministicAudit(rawText, discipline);
  }
}
