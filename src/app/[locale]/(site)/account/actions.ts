"use server";

import { getLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/server";
import { ProfileSchema, VolunteerSchema } from "@/lib/validation/member";

export type MemberFormState = {
  status: "idle" | "saved" | "error";
  fields?: string[];
  error?: "failed" | "signedOut";
};

function fieldsOf(issues: { path: PropertyKey[] }[]) {
  return [...new Set(issues.map((i) => String(i.path[0])))];
}

/** Every write below runs as the member, so row-level security limits it to their own rows. */
async function requireUser() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  return { supabase, user: data.user };
}

export async function updateProfile(_prev: MemberFormState, formData: FormData): Promise<MemberFormState> {
  const parsed = ProfileSchema.safeParse({
    fullName: formData.get("fullName"),
    locale: formData.get("locale"),
    cityId: formData.get("cityId") ?? "",
    districtId: formData.get("districtId") ?? "",
  });
  if (!parsed.success) return { status: "error", fields: fieldsOf(parsed.error.issues) };

  const { supabase, user } = await requireUser();
  if (!user) return { status: "error", error: "signedOut" };

  const { cityId, districtId } = parsed.data;
  let district = districtId;
  if (district) {
    // A district must belong to the chosen city.
    const { data } = await supabase.from("districts").select("city_id").eq("id", district).maybeSingle();
    if (!data || data.city_id !== cityId) district = null;
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: parsed.data.fullName,
      locale: parsed.data.locale,
      city_id: cityId,
      district_id: district,
      // The neighbourhood belongs to a district; clear it when the area changes.
      ...(district ? {} : { neighborhood_id: null }),
    })
    .eq("id", user.id);
  if (error) return { status: "error", error: "failed" };
  return { status: "saved" };
}

export async function saveVolunteerProfile(_prev: MemberFormState, formData: FormData): Promise<MemberFormState> {
  const parsed = VolunteerSchema.safeParse({
    cityId: formData.get("cityId"),
    districtId: formData.get("districtId") ?? "",
    availability: formData.getAll("availability"),
    skills: formData.getAll("skills"),
    phone: formData.get("phone") ?? "",
    skillsNote: formData.get("skillsNote") ?? "",
    consent: formData.get("consent"),
  });
  if (!parsed.success) return { status: "error", fields: fieldsOf(parsed.error.issues) };

  const { supabase, user } = await requireUser();
  if (!user) return { status: "error", error: "signedOut" };

  const v = parsed.data;
  let district = v.districtId;
  if (district) {
    const { data } = await supabase.from("districts").select("city_id").eq("id", district).maybeSingle();
    if (!data || data.city_id !== v.cityId) district = null;
  }

  const row = {
    user_id: user.id,
    city_id: v.cityId,
    district_id: district,
    availability: v.availability,
    phone: v.phone,
    skills_note: v.skillsNote,
    consent_at: new Date().toISOString(),
  };

  // Insert first (status defaults to 'new'); on an existing row, update instead.
  // The database keeps `status` under coordinator control either way.
  const { data: existing } = await supabase.from("volunteer_profiles").select("user_id").eq("user_id", user.id).maybeSingle();
  const { error } = existing
    ? await supabase.from("volunteer_profiles").update(row).eq("user_id", user.id)
    : await supabase.from("volunteer_profiles").insert(row);
  if (error) return { status: "error", error: "failed" };

  const { error: delErr } = await supabase.from("volunteer_profile_skills").delete().eq("user_id", user.id);
  if (delErr) return { status: "error", error: "failed" };
  if (v.skills.length) {
    const { error: skillErr } = await supabase
      .from("volunteer_profile_skills")
      .insert(v.skills.map((skill_id) => ({ user_id: user.id, skill_id })));
    if (skillErr) return { status: "error", error: "failed" };
  }
  return { status: "saved" };
}

export async function withdrawVolunteer(): Promise<MemberFormState> {
  const { supabase, user } = await requireUser();
  if (!user) return { status: "error", error: "signedOut" };
  const { error } = await supabase.from("volunteer_profiles").delete().eq("user_id", user.id);
  if (error) return { status: "error", error: "failed" };
  return { status: "saved" };
}

export async function clearPreferredMosque(): Promise<MemberFormState> {
  const { supabase, user } = await requireUser();
  if (!user) return { status: "error", error: "signedOut" };
  const { error } = await supabase.from("profiles").update({ preferred_mosque_id: null }).eq("id", user.id);
  if (error) return { status: "error", error: "failed" };
  return { status: "saved" };
}

/** Removes personal data now and signs out; the login itself is erased later by an admin job. */
export async function deleteAccount(_prev: MemberFormState, formData: FormData): Promise<MemberFormState> {
  if (formData.get("confirm") !== "on") return { status: "error", fields: ["confirm"] };
  const { supabase, user } = await requireUser();
  if (!user) return { status: "error", error: "signedOut" };

  const { error } = await supabase.rpc("request_account_deletion");
  if (error) return { status: "error", error: "failed" };
  await supabase.auth.signOut();

  const locale = await getLocale();
  redirect({ href: "/?account=deleted", locale });
  return { status: "idle" };
}
