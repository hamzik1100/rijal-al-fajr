import "server-only";
import type { Json } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/server";

type Db = Awaited<ReturnType<typeof createClient>>;

export type GeoOption = { id: string; name: Json; slug: string; cityId?: string; districtId?: string };

/** Cities the admin can see (active ones plus inactive cities they manage). */
export async function adminCities(db: Db): Promise<(GeoOption & { isActive: boolean })[]> {
  const { data } = await db.from("cities").select("id, slug, name, is_active").order("slug");
  return (data ?? []).map((c) => ({ id: c.id, slug: c.slug, name: c.name, isActive: c.is_active }));
}

export async function adminDistricts(db: Db, cityId?: string): Promise<GeoOption[]> {
  let q = db.from("districts").select("id, slug, name, city_id").order("slug");
  if (cityId) q = q.eq("city_id", cityId);
  const { data } = await q;
  return (data ?? []).map((d) => ({ id: d.id, slug: d.slug, name: d.name, cityId: d.city_id }));
}

export async function adminNeighborhoods(db: Db, cityId?: string): Promise<GeoOption[]> {
  let q = db.from("neighborhoods").select("id, slug, name, city_id, district_id").order("slug");
  if (cityId) q = q.eq("city_id", cityId);
  const { data } = await q;
  return (data ?? []).map((n) => ({ id: n.id, slug: n.slug, name: n.name, cityId: n.city_id, districtId: n.district_id }));
}

/** Reads a `{ ar, en }` jsonb value into form defaults. */
export function l10nValue(v: Json | null | undefined): { ar: string; en: string } {
  if (v && typeof v === "object" && !Array.isArray(v)) {
    const o = v as Record<string, Json>;
    return { ar: typeof o.ar === "string" ? o.ar : "", en: typeof o.en === "string" ? o.en : "" };
  }
  return { ar: "", en: "" };
}

export const ADMIN_PAGE_SIZE = 25;

export function pageOf(sp: Record<string, string | string[] | undefined>) {
  const n = Number(typeof sp.page === "string" ? sp.page : 1);
  return Number.isInteger(n) && n > 0 ? n : 1;
}

export function param(sp: Record<string, string | string[] | undefined>, key: string) {
  const v = sp[key];
  return typeof v === "string" ? v : "";
}

/** A to-one embedded relation, whether PostgREST types it as an object or an array. */
export function one<T>(v: T | T[] | null | undefined): T | null {
  return Array.isArray(v) ? (v[0] ?? null) : (v ?? null);
}
