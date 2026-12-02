"use server";

import { getLocale } from "next-intl/server";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import {
  dbError,
  fieldsOf,
  L10nRequired,
  l10nFrom,
  LatLngSchema,
  latLngFrom,
  pointEwkt,
  Slug,
  slugify,
  str,
  type AdminActionState,
} from "@/lib/admin/forms";
import { redirect } from "@/i18n/navigation";
import { requireAdmin } from "@/lib/auth/admin";

const FORBIDDEN: AdminActionState = { status: "error", error: "forbidden" };

/** Public pages cache geography for hours; refresh them after any change. */
function refreshPublic() {
  for (const tag of ["cities", "districts", "mosques"]) revalidateTag(tag, "max");
}

const GeoSchema = z.object({
  name: L10nRequired(120),
  slug: Slug,
});

function parseGeo(formData: FormData) {
  const name = l10nFrom(formData, "name");
  const rawSlug = str(formData, "slug").trim() || slugify(name.en);
  return GeoSchema.safeParse({ name, slug: rawSlug });
}

// ---------------------------------------------------------------- cities

export async function saveCity(_prev: AdminActionState, formData: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin();
  if (!admin) return FORBIDDEN;
  const parsed = parseGeo(formData);
  const center = LatLngSchema.safeParse(latLngFrom(formData, "center"));
  if (!parsed.success || !center.success) {
    return { status: "error", error: "validation", fields: [...(parsed.success ? [] : fieldsOf(parsed.error.issues)), ...(center.success ? [] : ["center"])] };
  }

  const id = str(formData, "id");
  const row = {
    name: parsed.data.name,
    slug: parsed.data.slug,
    is_active: formData.get("isActive") === "on",
    center: center.data ? pointEwkt(center.data.lat, center.data.lng) : null,
  };

  if (id) {
    const { error, count } = await admin.supabase.from("cities").update(row, { count: "exact" }).eq("id", id);
    if (!error && count === 0) return FORBIDDEN;
    refreshPublic();
    return dbError(error);
  }

  const { data: country } = await admin.supabase.from("countries").select("id").order("created_at").limit(1).maybeSingle();
  if (!country) return { status: "error", error: "failed" };
  const { data, error } = await admin.supabase.from("cities").insert({ ...row, country_id: country.id }).select("id").single();
  if (error) return dbError(error);
  refreshPublic();
  return { status: "saved", id: data.id };
}

export async function deleteCity(formData: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin();
  if (!admin) return FORBIDDEN;
  const { error, count } = await admin.supabase.from("cities").delete({ count: "exact" }).eq("id", str(formData, "id"));
  if (!error && count === 0) return FORBIDDEN;
  if (error) return dbError(error);
  refreshPublic();
  redirect({ href: "/admin/cities", locale: await getLocale() });
  return { status: "saved" };
}

// ---------------------------------------------------------------- districts

export async function saveDistrict(_prev: AdminActionState, formData: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin();
  if (!admin) return FORBIDDEN;
  const parsed = parseGeo(formData);
  const cityId = z.uuid().safeParse(str(formData, "cityId"));
  if (!parsed.success || !cityId.success) {
    return { status: "error", error: "validation", fields: [...(parsed.success ? [] : fieldsOf(parsed.error.issues)), ...(cityId.success ? [] : ["cityId"])] };
  }

  const id = str(formData, "id");
  const row = { name: parsed.data.name, slug: parsed.data.slug, city_id: cityId.data };
  if (id) {
    const { error, count } = await admin.supabase.from("districts").update(row, { count: "exact" }).eq("id", id);
    if (!error && count === 0) return FORBIDDEN;
    refreshPublic();
    return dbError(error);
  }
  const { data, error } = await admin.supabase.from("districts").insert(row).select("id").single();
  if (error) return dbError(error);
  refreshPublic();
  return { status: "saved", id: data.id };
}

export async function deleteDistrict(formData: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin();
  if (!admin) return FORBIDDEN;
  const { error, count } = await admin.supabase.from("districts").delete({ count: "exact" }).eq("id", str(formData, "id"));
  if (!error && count === 0) return FORBIDDEN;
  if (error) return dbError(error);
  refreshPublic();
  redirect({ href: "/admin/districts", locale: await getLocale() });
  return { status: "saved" };
}

// ---------------------------------------------------------------- neighbourhoods

export async function saveNeighborhood(_prev: AdminActionState, formData: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin();
  if (!admin) return FORBIDDEN;
  const parsed = parseGeo(formData);
  const districtId = z.uuid().safeParse(str(formData, "districtId"));
  if (!parsed.success || !districtId.success) {
    return { status: "error", error: "validation", fields: [...(parsed.success ? [] : fieldsOf(parsed.error.issues)), ...(districtId.success ? [] : ["districtId"])] };
  }

  // The city always follows the district.
  const { data: district } = await admin.supabase.from("districts").select("city_id").eq("id", districtId.data).maybeSingle();
  if (!district) return { status: "error", error: "validation", fields: ["districtId"] };

  const id = str(formData, "id");
  const row = { name: parsed.data.name, slug: parsed.data.slug, district_id: districtId.data, city_id: district.city_id };
  if (id) {
    const { error, count } = await admin.supabase.from("neighborhoods").update(row, { count: "exact" }).eq("id", id);
    if (!error && count === 0) return FORBIDDEN;
    refreshPublic();
    return dbError(error);
  }
  const { data, error } = await admin.supabase.from("neighborhoods").insert(row).select("id").single();
  if (error) return dbError(error);
  refreshPublic();
  return { status: "saved", id: data.id };
}

export async function deleteNeighborhood(formData: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin();
  if (!admin) return FORBIDDEN;
  const { error, count } = await admin.supabase.from("neighborhoods").delete({ count: "exact" }).eq("id", str(formData, "id"));
  if (!error && count === 0) return FORBIDDEN;
  if (error) return dbError(error);
  refreshPublic();
  redirect({ href: "/admin/neighbourhoods", locale: await getLocale() });
  return { status: "saved" };
}
