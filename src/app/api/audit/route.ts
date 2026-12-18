import { NextResponse } from "next/server";
import { z } from "zod";
import { runHybridAudit } from "@/lib/briefready/geminiExtractor";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

export const maxDuration = 25;

const AuditRequestSchema = z.object({
  rawText: z.string().trim().min(3, "Please paste a project request (at least 3 characters).").max(20000),
  discipline: z.enum(["web", "branding", "video", "copywriting", "general"]).optional(),
});

export async function POST(req: Request) {
  try {
    if (!checkRateLimit(`audit:${getClientIp(req)}`, 35, 60_000)) {
      return NextResponse.json({ error: "Rate limit exceeded. Please wait a moment." }, { status: 429 });
    }
    const body = await req.json();
    const { rawText, discipline } = AuditRequestSchema.parse(body);
    const result = await runHybridAudit(rawText, discipline);
    return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: err.errors[0]?.message || "Invalid request input." },
        { status: 400 }
      );
    }
    return NextResponse.json({ error: "Failed to audit project request." }, { status: 500 });
  }
}
