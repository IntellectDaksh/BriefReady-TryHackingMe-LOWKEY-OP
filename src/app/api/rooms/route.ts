import { NextResponse } from "next/server";
import { z } from "zod";
import { getSupabaseServerClient, getVerifiedUserId } from "@/lib/supabase/server";
import { makeRoomSlug } from "@/lib/briefready/roomCrypto";

const CreateRoomSchema = z.object({
  slug: z.string().min(4).max(32).optional(),
  ownerId: z.string().uuid().nullable().optional(),
  ownerToken: z.string().min(8).max(128),
  title: z.string().min(1).max(120).default("Untitled Brief"),
  discipline: z.string().max(32).default("web"),
  rawRequest: z.string().min(1).max(50000),
  audit: z.any(),
  hourlyRate: z.number().min(1).max(10000).default(75),
  status: z.enum(["draft", "intake_sent", "client_replied", "locked"]).default("draft"),
});

export async function GET(req: Request) {
  const sb = getSupabaseServerClient();
  if (!sb) return NextResponse.json({ rooms: [], source: "local" });

  const { searchParams } = new URL(req.url);
  const verifiedUserId = await getVerifiedUserId(req);
  const ownerToken = searchParams.get("ownerToken");
  if (!verifiedUserId && (!ownerToken || ownerToken.length < 8)) {
    return NextResponse.json({ rooms: [], source: "supabase" });
  }

  try {
    let query = sb
      .from("briefready_project_rooms")
      .select("id,slug,title,discipline,status,hourly_rate,updated_at,created_at")
      .order("updated_at", { ascending: false })
      .limit(20);

    if (verifiedUserId) query = query.eq("owner_id", verifiedUserId);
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

    const verifiedUserId = await getVerifiedUserId(req);
    if (parsed.slug) {
      const { data: existing } = await sb
        .from("briefready_project_rooms")
        .select("owner_id, owner_token")
        .eq("slug", slug)
        .maybeSingle();
      if (existing) {
        const ownsByToken = existing.owner_token === parsed.ownerToken;
        const ownsByUser = Boolean(verifiedUserId && existing.owner_id === verifiedUserId);
        if (!ownsByToken && !ownsByUser) {
          return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }
      }
    }

    const { data, error } = await sb
      .from("briefready_project_rooms")
      .upsert(
        {
          slug,
          owner_id: verifiedUserId ?? null,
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
