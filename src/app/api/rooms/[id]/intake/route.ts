import { NextResponse } from "next/server";
import { z } from "zod";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { makeRoomSlug } from "@/lib/briefready/roomCrypto";

const CreateRoomSchema = z.object({
  slug: z.string().min(4).max(32).optional(),
  ownerId: z.string().uuid().nullable().optional(),
  ownerToken: z.string().min(4).max(128),
  title: z.string().min(1).max(120).default("Untitled Brief"),
  discipline: z.string().default("web"),
  rawRequest: z.string().min(1),
  audit: z.any(),
  hourlyRate: z.number().min(1).max(10000).default(75),
  status: z.enum(["draft", "intake_sent", "client_replied", "locked"]).default("draft"),
});

export async function GET(req: Request) {
  const sb = getSupabaseServerClient();
  if (!sb) return NextResponse.json({ rooms: [], source: "local" });

  const { searchParams } = new URL(req.url);
  const ownerId = searchParams.get("ownerId");
  const ownerToken = searchParams.get("ownerToken");
  if (!ownerId && !ownerToken) {
    return NextResponse.json({ rooms: [], source: "supabase" });
  }

  try {
    let query = sb
      .from("briefready_project_rooms")
      .select("id,slug,title,discipline,status,hourly_rate,updated_at,created_at")
      .order("updated_at", { ascending: false })
      .limit(20);

    if (ownerId) query = query.eq("owner_id", ownerId);
    else if (ownerToken) query = query.eq("owner_token", ownerToken);

    const { data, error } = await query;
    if (error) return NextResponse.json({ rooms: [], source: "local", warning: error.message });
    return NextResponse.json({ rooms: data ?? [], source: "supabase" });
  } catch {
    return NextResponse.json({ rooms: [], source: "local" });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = CreateRoomSchema.parse(body);
    const sb = getSupabaseServerClient();
    const slug = parsed.slug || makeRoomSlug();

    if (!sb) {
      return NextResponse.json({ slug, source: "local" });
    }

    const { data, error } = await sb
      .from("briefready_project_rooms")
      .upsert(
        {
          slug,
          owner_id: parsed.ownerId ?? null,
          owner_token: parsed.ownerToken,
          title: parsed.title,
          discipline: parsed.discipline,
          raw_request: parsed.rawRequest,
          audit_json: parsed.audit,
          hourly_rate: parsed.hourlyRate,
          status: parsed.status,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "slug" }
      )
      .select()
      .single();

    if (error || !data) {
      return NextResponse.json({ slug, source: "local", warning: error?.message });
    }

    return NextResponse.json({ room: data, slug: data.slug, source: "supabase" });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.errors[0]?.message || "Invalid room payload" }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to save room" }, { status: 500 });
  }
}
