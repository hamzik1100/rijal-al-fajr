"use server";

import { getLocale } from "next-intl/server";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import {
  dbError,
  fieldsOf,
  L10nOptional,
  L10nRequired,
  l10nFrom,
  l10nOrNull,
  LatLngSchema,
  latLngFrom,
  OptionalUuid,
  pointEwkt,
  slugify,
  str,
  type AdminActionState,
} from "@/lib/admin/forms";
import { redirect } from "@/i18n/navigation";
import { requireAdmin } from "@/lib/auth/admin";
import { FACILITIES } from "@/lib/admin/mosques";

const FORBIDDEN: AdminActionState = { status: "error", error: "forbidden" };


function refreshPublic(slug?: string) {
  revalidateTag("mosques", "max");
  if (slug) revalidateTag(`mosque:${slug}`, "max");
}

const MosqueSchema = z.object({
  name: L10nRequired(160),
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9-]{2,80}$/, "slug"),
  cityId: z.uuid(),
  districtId: OptionalUuid,
  neighborhoodId: OptionalUuid,
  // Optional: a mosque can be listed before it is pinned. Never estimated.
  location: LatLngSchema,
  address: L10nOptional(300),
  description: L10nOptional(4000),
  capacity: z
    .string()
    .trim()
    .transform((v) => (v === "" ? null : Number(v)))
    .pipe(z.number().int().min(1).max(99999).nullable()),
  imamName: z.string().trim().max(120),
  contactPhone: z.string().trim().max(32).refine((v) => v === "" || /^[+0-9 ()-]{6,32}$/.test(v), "phone"),
  contactEmail: z.union([z.literal(""), z.email().max(320)]),
});

export async function saveMosque(_prev: AdminActionState, formData: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin();
  if (!admin) return FORBIDDEN;

  const name = l10nFrom(formData, "name");
  const parsed = MosqueSchema.safeParse({
    name,
    slug: str(formData, "slug").trim() || slugify(name.en),
    cityId: str(formData, "cityId"),
    districtId: str(formData, "districtId"),
    neighborhoodId: str(formData, "neighborhoodId"),
    location: latLngFrom(formData, "location"),
    address: l10nFrom(formData, "address"),
    description: l10nFrom(formData, "description"),
    capacity: str(formData, "capacity"),
    imamName: str(formData, "imamName"),
    contactPhone: str(formData, "contactPhone"),
    contactEmail: str(formData, "contactEmail").trim(),
  });
  if (!parsed.success) return { status: "error", error: "validation", fields: fieldsOf(parsed.error.issues) };
  const v = parsed.data;

  const facilities = Object.fromEntries(FACILITIES.filter((f) => formData.get(`facility.${f}`) === "on").map((f) => [f, true]));
  const row = {
    name: v.name,
    slug: v.slug,
    city_id: v.cityId,
    district_id: v.districtId,
    neighborhood_id: v.districtId ? v.neighborhoodId : null,
    location: v.location ? pointEwkt(v.location.lat, v.location.lng) : null,
    address: l10nOrNull(v.address),
    description: l10nOrNull(v.description),
    capacity: v.capacity,
    capacity_verified: v.capacity !== null && formData.get("capacityVerified") === "on",
    facilities,
    imam_name: v.imamName || null,
    imam_public: formData.get("imamPublic") === "on",
    contact_phone: v.contactPhone || null,
    contact_email: v.contactEmail || null,
    contact_public: formData.get("contactPublic") === "on",
  };

  const id = str(formData, "id");
  if (id) {
    const { error, count } = await admin.supabase.from("mosques").update(row, { count: "exact" }).eq("id", id);
    if (!error && count === 0) return FORBIDDEN;
    refreshPublic(v.slug);
    return dbError(error);
  }
  const { data, error } = await admin.supabase.from("mosques").insert(row).select("id").single();
  if (error) return dbError(error);
  return { status: "saved", id: data.id };
}

/** Manager / coordinator: send a draft for verification. */
export async function submitForReview(formData: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin();
  if (!admin) return FORBIDDEN;
  const id = str(formData, "id");
  const { error, count } = await admin.supabase
    .from("mosques")
    .update({ verification_status: "pending" }, { count: "exact" })
    .eq("id", id)
    .in("verification_status", ["draft", "changes_requested"]);
  if (error) return dbError(error);
  if (count === 0) return FORBIDDEN;
  const { error: reqErr } = await admin.supabase
    .from("mosque_verification_requests")
    .insert({ mosque_id: id, requested_by: admin.ctx.userId, status: "pending", notes: str(formData, "notes").trim().slice(0, 2000) || null });
  return dbError(reqErr);
}

const Decision = z.enum(["verified", "changes_requested", "rejected"]);
const REQUEST_STATUS = { verified: "approved", changes_requested: "changes_requested", rejected: "rejected" } as const;

/** Verifier decision. The database trigger stamps verified_at/by and unpublishes non-verified mosques. */
export async function reviewMosque(formData: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin();
  if (!admin) return FORBIDDEN;
  const decision = Decision.safeParse(str(formData, "decision"));
  if (!decision.success) return { status: "error", error: "validation" };
  const id = str(formData, "id");
  const notes = str(formData, "notes").trim().slice(0, 2000) || null;

  const { data, error } = await admin.supabase
    .from("mosques")
    .update({ verification_status: decision.data })
    .eq("id", id)
    .select("slug")
    .maybeSingle();
  if (error) return dbError(error);
  if (!data) return FORBIDDEN;

  await admin.supabase
    .from("mosque_verification_requests")
    .update({ status: REQUEST_STATUS[decision.data], reviewed_by: admin.ctx.userId, reviewed_at: new Date().toISOString(), notes })
    .eq("mosque_id", id)
    .eq("status", "pending");
  refreshPublic(data.slug);
  return { status: "saved" };
}

export async function setPublished(formData: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin();
  if (!admin) return FORBIDDEN;
  const { data, error } = await admin.supabase
    .from("mosques")
    .update({ is_published: str(formData, "publish") === "1" })
    .eq("id", str(formData, "id"))
    .select("slug")
    .maybeSingle();
  if (error) return dbError(error);
  if (!data) return FORBIDDEN;
  refreshPublic(data.slug);
  return { status: "saved" };
}

/** Soft delete: hidden everywhere, kept for the audit trail. */
export async function archiveMosque(formData: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin();
  if (!admin) return FORBIDDEN;
  const { data, error } = await admin.supabase
    .from("mosques")
    .update({ deleted_at: new Date().toISOString(), is_published: false })
    .eq("id", str(formData, "id"))
    .select("slug")
    .maybeSingle();
  if (error) return dbError(error);
  if (!data) return FORBIDDEN;
  refreshPublic(data.slug);
  redirect({ href: "/admin/mosques", locale: await getLocale() });
  return { status: "saved" };
}

/** Removes one "my mosque" choice (e.g. at the person's request). */
export async function removeChoice(formData: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin();
  if (!admin) return FORBIDDEN;
  const { error, count } = await admin.supabase.from("mosque_choices").delete({ count: "exact" }).eq("id", str(formData, "id"));
  if (error) return dbError(error);
  return count ? { status: "saved" } : FORBIDDEN;
}
