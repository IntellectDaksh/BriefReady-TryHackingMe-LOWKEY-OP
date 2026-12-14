import { NextResponse } from "next/server";
import { z } from "zod";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { sha256Hex } from "@/lib/briefready/roomCrypto";

const SignoffSchema = z.object({
  mode: z.enum(["lock_sow", "client_sign"]),
  clientName: z.string().trim().min(1).max(120).optional(),
  clientEmail: z.string().trim().email().optional(),
  lockedBy: z.string().trim().max(120).optional(),
  sowPayload: z.any().optional(),
});

export async function POST(req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const sb = getSupabaseServerClient();
  if (!sb) {
    // Offline/local fallback: compute deterministic SHA-256 hash without DB write
    const body = await req.json().catch(() => ({}));
    const hash = sha256Hex(body.sowPayload ?? body);
    return NextResponse.json({
      source: "local",
      contentHash: hash,
      signedAt: new Date().toISOString(),
    });
  }

  try {
    const body = await req.json();
    const parsed = SignoffSchema.parse(body);

    const { data: room, error: roomErr } = await sb
      .from("briefready_project_rooms")
      .select("*")
      .eq("slug", id)
      .maybeSingle();

    if (roomErr || !room) {
      return NextResponse.json({ error: "Room not found" }, { status: 404 });
    }

    const sowData = parsed.sowPayload ?? room.audit_json;
    const contentHash = sha256Hex({
      slug: room.slug,
      rawRequest: room.raw_request,
      sow: sowData,
    });

    if (parsed.mode === "lock_sow") {
      const { data: existing } = await sb
        .from("briefready_sow_snapshots")
        .select("version")
        .eq("room_id", room.id)
        .order("version", { ascending: false })
        .limit(1);

      const nextVersion = (existing?.[0]?.version ?? 0) + 1;

      const { data: snapshot, error: snapErr } = await sb
        .from("briefready_sow_snapshots")
        .insert({
          room_id: room.id,
          version: nextVersion,
          sow_json: sowData,
          content_sha256: contentHash,
          locked_by: parsed.lockedBy || "Freelancer",
        })
        .select()
        .single();

      if (snapErr) return NextResponse.json({ error: snapErr.message }, { status: 500 });

      await Promise.all([
        sb
          .from("briefready_project_rooms")
          .update({ status: "locked", updated_at: new Date().toISOString() })
          .eq("id", room.id),
        sb.from("briefready_room_events").insert({
          room_id: room.id,
          event_type: "sow_locked",
          payload: { version: nextVersion, contentHash },
        }),
      ]);

      return NextResponse.json({ snapshot, contentHash, source: "supabase" });
    }

    // client_sign mode
    const clientName = parsed.clientName || "Client";
    const clientEmail = parsed.clientEmail || "client@verified.local";
    const signedAt = new Date().toISOString();
    const signedHash = sha256Hex({ contentHash, clientName, clientEmail, signedAt });

    const { data: latestSnap } = await sb
      .from("briefready_sow_snapshots")
      .select("id")
      .eq("room_id", room.id)
      .order("version", { ascending: false })
      .limit(1)
      .maybeSingle();

    const { data: signoff, error: signErr } = await sb
      .from("briefready_client_signoffs")
      .insert({
        room_id: room.id,
        snapshot_id: latestSnap?.id ?? null,
        client_name: clientName,
        client_email: clientEmail,
        signed_hash: signedHash,
        user_agent: req.headers.get("user-agent"),
        signed_at: signedAt,
      })
      .select()
      .single();

    if (signErr) return NextResponse.json({ error: signErr.message }, { status: 500 });

    await Promise.all([
      sb
        .from("briefready_project_rooms")
        .update({ status: "locked", updated_at: signedAt })
        .eq("id", room.id),
      sb.from("briefready_room_events").insert({
        room_id: room.id,
        event_type: "client_signed",
        payload: { clientName, clientEmail, signedHash },
      }),
    ]);

    return NextResponse.json({ signoff, signedHash, signedAt, source: "supabase" });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.errors[0]?.message || "Invalid sign-off payload" }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to record sign-off" }, { status: 500 });
  }
}
