import { NextResponse } from "next/server";
import { z } from "zod";
import { getSupabaseServerClient, getVerifiedUserId } from "@/lib/supabase/server";

const SaveProfileSchema = z.object({
  profileKey: z.string().min(3).max(128),
  ownerId: z.string().uuid().nullable().optional(),
  defaultHourlyRate: z.number().min(1).max(10000).default(75),
  customLexicon: z.array(z.any()).default([]),
  customExclusions: z.array(z.string()).default([]),
  actualEntry: z
    .object({
      discipline: z.string(),
      estimatedHours: z.number().positive(),
      actualHours: z.number().positive(),
      multiplierUsed: z.number().positive(),
    })
    .optional(),
});

export async function GET(req: Request) {
  const sb = getSupabaseServerClient();
  if (!sb) return NextResponse.json({ source: "local" });
  const { searchParams } = new URL(req.url);
  const profileKey = searchParams.get("profileKey");
  if (!profileKey) return NextResponse.json({ source: "local" });

  try {
    const [profRes, actualsRes] = await Promise.all([
      sb.from("briefready_studio_profiles").select("*").eq("profile_key", profileKey).maybeSingle(),
      sb
        .from("briefready_effort_actuals")
        .select("*")
        .eq("profile_key", profileKey)
        .order("created_at", { ascending: false })
        .limit(50),
    ]);

    return NextResponse.json(
      {
        profile: profRes.data
          ? {
              defaultHourlyRate: Number(profRes.data.default_hourly_rate ?? 75),
              customLexicon: profRes.data.custom_lexicon ?? [],
              customExclusions: profRes.data.custom_exclusions ?? [],
              effortActuals: (actualsRes.data ?? []).map((a) => ({
                id: a.id,
                discipline: a.discipline,
                estimatedHours: Number(a.estimated_hours),
                actualHours: Number(a.actual_hours),
                multiplierUsed: Number(a.multiplier_used),
                createdAt: a.created_at,
              })),
            }
          : null,
        source: "supabase",
      },
      { headers: { "Cache-Control": "private, max-age=15, stale-while-revalidate=60" } }
    );
  } catch {
    return NextResponse.json({ source: "local" });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = SaveProfileSchema.parse(body);
    const sb = getSupabaseServerClient();
    if (!sb) return NextResponse.json({ source: "local" });
    const verifiedUserId = await getVerifiedUserId(req);

    const { error: profErr } = await sb.from("briefready_studio_profiles").upsert(
      {
        profile_key: parsed.profileKey,
        owner_id: verifiedUserId ?? null,
        default_hourly_rate: parsed.defaultHourlyRate,
        custom_lexicon: parsed.customLexicon,
        custom_exclusions: parsed.customExclusions,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "profile_key" }
    );

    if (parsed.actualEntry) {
      await sb.from("briefready_effort_actuals").insert({
        profile_key: parsed.profileKey,
        discipline: parsed.actualEntry.discipline,
        estimated_hours: parsed.actualEntry.estimatedHours,
        actual_hours: parsed.actualEntry.actualHours,
        multiplier_used: parsed.actualEntry.multiplierUsed,
      });
    }

    if (profErr) return NextResponse.json({ source: "local", warning: profErr.message });
    return NextResponse.json({ ok: true, source: "supabase" });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.errors[0]?.message || "Invalid studio payload" }, { status: 400 });
    }
    return NextResponse.json({ source: "local" });
  }
}
