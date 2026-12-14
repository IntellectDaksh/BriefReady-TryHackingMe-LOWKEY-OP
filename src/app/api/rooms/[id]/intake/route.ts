import { NextResponse } from "next/server";
import { z } from "zod";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { runHybridAudit } from "@/lib/briefready/geminiExtractor";
import type { CreativeDiscipline } from "@/lib/briefready/types";

const IntakeSubmitSchema = z.object({
  answersText: z.string().trim().min(2).max(10000),
  responderName: z.string().trim().max(80).optional(),
});

export async function POST(req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const sb = getSupabaseServerClient();
  if (!sb) return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });

  try {
    const body = await req.json();
    const parsed = IntakeSubmitSchema.parse(body);

    const { data: room, error: roomErr } = await sb
      .from("briefready_project_rooms")
      .select("*")
      .eq("slug", id)
      .maybeSingle();

    if (roomErr || !room) {
      return NextResponse.json({ error: "Room not found" }, { status: 404 });
    }

    const mergedRequest = `${room.raw_request.trim()}\n\n[Client Intake Clarifications]\n${parsed.answersText}`;
    const updatedAudit = await runHybridAudit(mergedRequest, room.discipline as CreativeDiscipline);

    const { data: updatedRoom, error: upErr } = await sb
      .from("briefready_project_rooms")
      .update({
        raw_request: mergedRequest,
        audit_json: updatedAudit,
        status: "client_replied",
        updated_at: new Date().toISOString(),
      })
      .eq("id", room.id)
      .select()
      .single();

    if (upErr) {
      return NextResponse.json({ error: upErr.message }, { status: 500 });
    }

    await sb.from("briefready_room_events").insert({
      room_id: room.id,
      event_type: "intake_submitted",
      payload: {
        responderName: parsed.responderName || "Client",
        answersText: parsed.answersText,
      },
    });

    return NextResponse.json({ room: updatedRoom, audit: updatedAudit, source: "supabase" });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.errors[0]?.message || "Invalid intake payload" }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to record client intake" }, { status: 500 });
  }
}
