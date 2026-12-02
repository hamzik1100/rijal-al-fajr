import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

/**
 * "Download my data": everything this platform stores about the signed-in
 * member, read as the member (row-level security), as a JSON file.
 */
export async function GET() {
  if (!isSupabaseConfigured()) return new NextResponse(null, { status: 503 });
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return new NextResponse(null, { status: 401 });

  const [profile, groups, interests, volunteer, skills, notifications] = await Promise.all([
    supabase.from("profiles").select("full_name, display_name, locale, city_id, district_id, neighborhood_id, preferred_mosque_id, phone, age_confirmed, created_at, updated_at").eq("id", user.id).maybeSingle(),
    supabase.from("group_members").select("group_id, role, status, joined_at").eq("user_id", user.id),
    supabase.from("event_interests").select("event_id, created_at").eq("user_id", user.id),
    supabase.from("volunteer_profiles").select("city_id, district_id, availability, phone, skills_note, status, consent_at, created_at, updated_at").eq("user_id", user.id).maybeSingle(),
    supabase.from("volunteer_profile_skills").select("skill_id").eq("user_id", user.id),
    supabase.from("notifications").select("type, payload, read_at, created_at").eq("user_id", user.id),
  ]);

  const body = {
    exported_at: new Date().toISOString(),
    account: { id: user.id, email: user.email, created_at: user.created_at },
    profile: profile.data,
    group_memberships: groups.data ?? [],
    event_interests: interests.data ?? [],
    volunteer_profile: volunteer.data ? { ...volunteer.data, skills: (skills.data ?? []).map((s) => s.skill_id) } : null,
    notifications: notifications.data ?? [],
    note: "Rijal Al-Fajr never records prayer attendance or your GPS location.",
  };

  return new NextResponse(JSON.stringify(body, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": 'attachment; filename="rijal-al-fajr-my-data.json"',
      "Cache-Control": "no-store",
    },
  });
}
