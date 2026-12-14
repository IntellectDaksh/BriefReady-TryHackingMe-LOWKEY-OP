import { NextResponse } from "next/server";
import { z } from "zod";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { fetchRoomBundle } from "@/lib/supabase/queries";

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
    const bundle = await fetchRoomBundle(sb, id);
    if (!bundle) {
      return NextResponse.json({ error: "Room not found", source: "local" }, { status: 404 });
    }

    return NextResponse.json(
      { ...bundle, source: "supabase" },
      { headers: { "Cache-Control": "private, max-age=10, stale-while-revalidate=30" } }
    );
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
