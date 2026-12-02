import { Home } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { CityFilter } from "../geography/city-filter";
import { NeighborhoodForm } from "../geography/forms";
import { AdminCard, AdminPageHeader, DataTable, EmptyState } from "@/components/admin/ui";
import { Link } from "@/i18n/navigation";
import { adminCities, adminDistricts, param } from "@/lib/admin/data";
import { requireAdmin } from "@/lib/auth/admin";
import { can } from "@/lib/auth/permissions";
import { localized } from "@/lib/i18n/localized";

export default async function NeighbourhoodsPage({ searchParams }: PageProps<"/[locale]/admin/neighbourhoods">) {
  const sp = await searchParams;
  const admin = await requireAdmin();
  if (!admin) return null;
  const [t, tNav, locale] = await Promise.all([getTranslations("Admin.geo"), getTranslations("Admin.items"), getLocale()]);
  const city = param(sp, "city");

  let q = admin.supabase.from("neighborhoods").select("id, slug, name, city_id, districts(name), mosques(count)").order("slug").limit(500);
  if (city) q = q.eq("city_id", city);
  const [{ data }, cities, districts] = await Promise.all([q, adminCities(admin.supabase), adminDistricts(admin.supabase)]);
  const rows = data ?? [];
  const cityName = new Map(cities.map((c) => [c.id, localized(c.name, locale)]));
  const districtOptions = districts
    .filter((d) => can(admin.ctx.roles, "geo.manage", { cityId: d.cityId }))
    .map((d) => ({ value: d.id, label: `${localized(d.name, locale)} · ${cityName.get(d.cityId!) ?? ""}` }));

  return (
    <>
      <AdminPageHeader title={tNav("neighbourhoods")} subtitle={t("neighbourhoodsLead")} actions={<CityFilter cities={cities.map((c) => ({ value: c.id, label: localized(c.name, locale) }))} value={city} />} />
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_420px]">
        {rows.length ? (
          <DataTable caption={tNav("neighbourhoods")} head={[t("name"), t("district"), t("slug"), t("mosques"), ""]}>
            {rows.map((n) => (
              <tr key={n.id}>
                <td className="font-bold">{localized(n.name, locale)}</td>
                <td>{localized(n.districts?.name, locale)}</td>
                <td><code dir="ltr" className="text-[13px]">{n.slug}</code></td>
                <td className="tabular-nums">{n.mosques[0]?.count ?? 0}</td>
                <td className="text-end">
                  {can(admin.ctx.roles, "geo.manage", { cityId: n.city_id }) && (
                    <Link href={`/admin/neighbourhoods/${n.id}`} className="font-bold text-primary-ink">{t("edit")}</Link>
                  )}
                </td>
              </tr>
            ))}
          </DataTable>
        ) : (
          <EmptyState icon={Home} title={t("noNeighbourhoods")} body={t("noNeighbourhoodsBody")} />
        )}
        {districtOptions.length > 0 && (
          <AdminCard title={t("newNeighbourhood")}>
            <NeighborhoodForm districts={districtOptions} />
          </AdminCard>
        )}
      </div>
    </>
  );
}
