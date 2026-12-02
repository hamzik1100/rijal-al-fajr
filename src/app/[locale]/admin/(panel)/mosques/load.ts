import "server-only";
import type { createClient } from "@/lib/supabase/server";
import { adminCities, adminDistricts, adminNeighborhoods } from "@/lib/admin/data";
import { can, type AdminRole } from "@/lib/auth/permissions";
import { localized } from "@/lib/i18n/localized";

type Db = Awaited<ReturnType<typeof createClient>>;

/**
 * Select options for the mosque form, limited to places where the admin may
 * create (new mosque) or update (existing) — the same check RLS applies.
 */
export async function mosqueFormOptions(db: Db, roles: AdminRole[], locale: string, permission: "mosque.create" | "mosque.update",
  keep?: { cityId: string; districtId: string | null },
) {
  const [cities, districts, hoods, mapCities] = await Promise.all([adminCities(db), adminDistricts(db), adminNeighborhoods(db), db.rpc("map_cities")]);
  // The current place of an edited mosque always stays selectable (e.g. for a mosque manager).
  const allowedDistricts = districts.filter((d) => (!!keep?.districtId && d.id === keep.districtId) || can(roles, permission, { cityId: d.cityId, districtId: d.id }));
  const cityIds = new Set(allowedDistricts.map((d) => d.cityId));
  const centers: Record<string, { lat: number; lng: number }> = {};
  for (const c of mapCities.data ?? []) if (c.lat != null && c.lng != null) centers[c.id] = { lat: c.lat, lng: c.lng };

  return {
    cities: cities.filter((c) => cityIds.has(c.id)).map((c) => ({ value: c.id, label: localized(c.name, locale) })),
    districts: allowedDistricts.map((d) => ({ value: d.id, label: localized(d.name, locale), parent: d.cityId })),
    neighborhoods: hoods.map((n) => ({ value: n.id, label: localized(n.name, locale), parent: n.districtId })),
    centers,
  };
}
