import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

export const maxDuration = 25;

export async function POST(req: Request) {
  try {
    if (!checkRateLimit(`transcribe:${getClientIp(req)}`, 15, 60_000)) {
      return NextResponse.json({ error: "Rate limit exceeded. Please wait a moment." }, { status: 429 });
    }

    const formData = await req.formData();
    const audio = formData.get("audio");
    if (!(audio instanceof File)) {
      return NextResponse.json({ error: "No audio file provided." }, { status: 400 });
    }
    if (audio.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: "Audio exceeds 10 MB limit." }, { status: 413 });
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY not configured on server; paste or dictate key call notes manually." },
        { status: 503 }
      );
    }

    const bytes = new Uint8Array(await audio.arrayBuffer());
    const base64 = Buffer.from(bytes).toString("base64");
    const mimeType = audio.type && audio.type.startsWith("audio/") ? audio.type : "audio/webm";

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: "Transcribe this client project call verbatim in plain text. Preserve English, Hinglish, and Hindi words accurately. Do not summarize or invent anything.",
                },
                { inlineData: { mimeType, data: base64 } },
              ],
            },
          ],
          generationConfig: { temperature: 0, maxOutputTokens: 1200 },
        }),
      }
    );

    if (!res.ok) {
      return NextResponse.json({ error: "Transcription provider error." }, { status: 502 });
    }
    const data = await res.json();
    const transcript = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!transcript) {
      return NextResponse.json({ error: "No speech detected in recording." }, { status: 422 });
    }
    return NextResponse.json({ transcript }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Failed to transcribe call recording." }, { status: 500 });
  }
}
