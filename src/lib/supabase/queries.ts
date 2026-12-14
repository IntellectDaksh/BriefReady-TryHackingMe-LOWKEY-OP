import type { SupabaseClient } from "@supabase/supabase-js";

export async function fetchRoomBundle(sb: SupabaseClient, slug: string) {
  const { data: room, error } = await sb
    .from("briefready_project_rooms")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error || !room) return null;

  const [snapshotsRes, signoffsRes, eventsRes] = await Promise.all([
    sb
      .from("briefready_sow_snapshots")
      .select("id,room_id,version,content_sha256,locked_by,created_at")
      .eq("room_id", room.id)
      .order("version", { ascending: false })
      .limit(10),
    sb
      .from("briefready_client_signoffs")
      .select("id,room_id,snapshot_id,client_name,client_email,signed_hash,signed_at")
      .eq("room_id", room.id)
      .order("signed_at", { ascending: false })
      .limit(10),
    sb
      .from("briefready_room_events")
      .select("id,room_id,event_type,payload,created_at")
      .eq("room_id", room.id)
      .order("created_at", { ascending: false })
      .limit(20),
  ]);

  return {
    room,
    snapshots: snapshotsRes.data ?? [],
    signoffs: signoffsRes.data ?? [],
    events: eventsRes.data ?? [],
  };
}
