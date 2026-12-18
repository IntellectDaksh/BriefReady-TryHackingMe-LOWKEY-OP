import { NextResponse } from "next/server";
import { z } from "zod";
import { cleanVoiceOrHinglish } from "@/lib/briefready/transcriptCleaner";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

export const maxDuration = 25;

const ImproveSchema = z.object({
  rawText: z.string().trim().min(3, "Enter at least a few words to improve.").max(12000),
});

const SYSTEM_PROMPT = `You are a concise, non-inventive client-brief editor for freelancers.
Your ONLY job is to rewrite the user's raw project request so it has clean grammar, punctuation, and clear professional phrasing.

STRICT RULES (NEVER VIOLATE):
1. NEVER invent new pages, features, deliverables, tech stacks, budgets, timelines, or audiences that were NOT in the original text.
2. Keep every original fact, number, brand detail, and constraint intact.
3. Fix run-on sentences, typos, voice-note fillers ("um", "basically", "like"), and Hinglish phrasing into clear English.
4. You may slightly expand awkward shorthand into natural, readable sentences without adding new scope.
5. Return ONLY the improved prompt text — no intro, no bullet commentary, no markdown quotes.

Examples:
Input: "hi need modern website quickly for my bakery maybe blog and contact form"
Output: "Hi, I need a modern website built quickly for my bakery. I would like a contact form, and possibly a blog as well."

Input: "bro ek bold minimalist logo aur packaging design chahiye cold brew coffee brand ke liye jaldi"
Output: "Hi, I need a bold, minimalist logo and packaging design for our cold-brew coffee brand as soon as possible."

Input: "edit 60 sec reel for instagram youtube shorts modern tech vibe subtle greenness for new ideas"
Output: "I need a 60-second video edited for Instagram Reels and YouTube Shorts with a modern, tech-forward vibe and subtle green tones."`;

function deterministicPolish(raw: string): string {
  const { cleaned } = cleanVoiceOrHinglish(raw);
  const expanded = cleaned
    .replace(/\s+/g, " ")
    .replace(/\bi\b/g, "I")
    .replace(/\bim\b/gi, "I'm")
    .replace(/\bdont\b/gi, "don't")
    .replace(/\bcant\b/gi, "can't")
    .replace(/\bwanna\b/gi, "want to")
    .replace(/\bgonna\b/gi, "going to")
    .replace(/\basap\b/gi, "as soon as possible")
    .replace(/\bpls\b|\bplz\b/gi, "please")
    .replace(/\bu\b/gi, "you")
    .replace(/\bur\b/gi, "your")
    .replace(/\bw\//gi, "with ")
    .replace(/\bb\/w\b/gi, "between")
    .replace(/\bpics?\b/gi, "images")
    .replace(/\becomm\b/gi, "e-commerce")
    .replace(/\big\b/gi, "Instagram")
    .replace(/\byt\b/gi, "YouTube")
    .replace(/\bfb\b/gi, "Facebook");

  const sentences = expanded
    .split(/(?<=[.!?])\s+|\s+and\s+(?=need|want|also|maybe)/i)
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => {
      const cap = s.charAt(0).toUpperCase() + s.slice(1);
      return /[.!?]$/.test(cap) ? cap : `${cap}.`;
    });
  return sentences.join(" ");
}

export async function POST(req: Request) {
  try {
    if (!checkRateLimit(`improve:${getClientIp(req)}`, 35, 60_000)) {
      return NextResponse.json({ error: "Rate limit exceeded. Please wait a moment." }, { status: 429 });
    }
    const body = await req.json();
    const { rawText } = ImproveSchema.parse(body);

    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            signal: controller.signal,
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
              contents: [{ role: "user", parts: [{ text: rawText }] }],
              generationConfig: { temperature: 0.2, maxOutputTokens: 600 },
            }),
          }
        );
        clearTimeout(timeout);
        if (res.ok) {
          const data = await res.json();
          const improved = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
          if (improved && improved.length >= 3) {
            return NextResponse.json({ improved, mode: "gemini" });
          }
        }
      } catch {
        clearTimeout(timeout);
      }
    }

    return NextResponse.json({
      improved: deterministicPolish(rawText),
      mode: "local",
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.errors[0]?.message || "Invalid input" }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to improve prompt" }, { status: 500 });
  }
}
