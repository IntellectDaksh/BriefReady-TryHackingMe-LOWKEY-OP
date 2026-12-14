import { NextResponse } from "next/server";
import { z } from "zod";
import { getSupabaseServerClient } from "@/lib/supabase/server";

const PatchRoomSchema = z.object({
  title: z.string().min(1).max(120).optional(),
  rawRequest: z.string().min(1).optional(),
  audit: z.any().optional(),
  hourlyRate: z.number().min(1).max(10000).optional(),
  status: z.enum(["draft", "intake_sent", "client_replied", "locked"]).optional(),
});

export async function GET(_req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const sb = getSupabaseServerClient();
  if (!sb) return NextResponse.json({ error: "Supabase not configured", source: "local" }, { status: 404 });

  try {
    const { data: room, error } = await sb
      .from("briefready_project_rooms")
      .select("*")
      .eq("slug", id)
      .maybeSingle();

    if (error || !room) {
      return NextResponse.json({ error: "Room not found", source: "local" }, { status: 404 });
    }

    const [snapshotsRes, signoffsRes, eventsRes] = await Promise.all([
      sb.from("briefready_sow_snapshots").select("*").eq("room_id", room.id).order("version", { ascending: false }),
      sb.from("briefready_client_signoffs").select("*").eq("room_id", room.id).order("signed_at", { ascending: false }),
      sb.from("briefready_room_events").select("*").eq("room_id", room.id).order("created_at", { ascending: false }).limit(25),
    ]);

    return NextResponse.json({
      room,
      snapshots: snapshotsRes.data ?? [],
      signoffs: signoffsRes.data ?? [],
      events: eventsRes.data ?? [],
      source: "supabase",
    });
  } catch {
    return NextResponse.json({ error: "Room lookup failed", source: "local" }, { status: 503 });
  }
}

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const sb = getSupabaseServerClient();
  if (!sb) return NextResponse.json({ source: "local" });

  try {
    const body = await req.json();
    const parsed = PatchRoomSchema.parse(body);
    const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (parsed.title !== undefined) updates.title = parsed.title;
    if (parsed.rawRequest !== undefined) updates.raw_request = parsed.rawRequest;
    if (parsed.audit !== undefined) updates.audit_json = parsed.audit;
    if (parsed.hourlyRate !== undefined) updates.hourly_rate = parsed.hourlyRate;
    if (parsed.status !== undefined) updates.status = parsed.status;

    const { data, error } = await sb
      .from("briefready_project_rooms")
      .update(updates)
      .eq("slug", id)
      .select()
      .single();

    if (error) return NextResponse.json({ source: "local", warning: error.message });
    return NextResponse.json({ room: data, source: "supabase" });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.errors[0]?.message || "Invalid update" }, { status: 400 });
    }
    return NextResponse.json({ source: "local" });
  }
}
