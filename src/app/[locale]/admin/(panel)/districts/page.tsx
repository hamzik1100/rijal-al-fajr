import { Map } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { DistrictForm } from "../geography/forms";
import { CityFilter } from "../geography/city-filter";
import { AdminCard, AdminPageHeader, DataTable, EmptyState } from "@/components/admin/ui";
import { Link } from "@/i18n/navigation";
import { adminCities, param } from "@/lib/admin/data";
import { requireAdmin } from "@/lib/auth/admin";
import { can, citiesWith } from "@/lib/auth/permissions";
import { localized } from "@/lib/i18n/localized";

export default async function DistrictsPage({ searchParams }: PageProps<"/[locale]/admin/districts">) {
  const sp = await searchParams;
  const admin = await requireAdmin();
  if (!admin) return null;
  const [t, tNav, locale] = await Promise.all([getTranslations("Admin.geo"), getTranslations("Admin.items"), getLocale()]);
  const city = param(sp, "city");

  let q = admin.supabase.from("districts").select("id, slug, name, city_id, cities(name), neighborhoods(count), mosques(count)").order("slug");
  if (city) q = q.eq("city_id", city);
  const [{ data }, cities] = await Promise.all([q, adminCities(admin.supabase)]);
  const districts = data ?? [];

  const allowed = citiesWith(admin.ctx.roles, "geo.manage");
  const cityOptions = cities
    .filter((c) => allowed === "all" || allowed.includes(c.id))
    .map((c) => ({ value: c.id, label: localized(c.name, locale) }));

  return (
    <>
      <AdminPageHeader title={tNav("districts")} subtitle={t("districtsLead")} actions={<CityFilter cities={cities.map((c) => ({ value: c.id, label: localized(c.name, locale) }))} value={city} />} />
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_420px]">
        {districts.length ? (
          <DataTable caption={tNav("districts")} head={[t("name"), t("city"), t("slug"), t("neighbourhoods"), t("mosques"), ""]}>
            {districts.map((d) => (
              <tr key={d.id}>
                <td className="font-bold">{localized(d.name, locale)}</td>
                <td>{localized(d.cities?.name, locale)}</td>
                <td><code dir="ltr" className="text-[13px]">{d.slug}</code></td>
                <td className="tabular-nums">{d.neighborhoods[0]?.count ?? 0}</td>
                <td className="tabular-nums">{d.mosques[0]?.count ?? 0}</td>
                <td className="text-end">
                  {can(admin.ctx.roles, "geo.manage", { cityId: d.city_id }) && (
                    <Link href={`/admin/districts/${d.id}`} className="font-bold text-primary-ink">{t("edit")}</Link>
                  )}
                </td>
              </tr>
            ))}
          </DataTable>
        ) : (
          <EmptyState icon={Map} title={t("noDistricts")} body={t("noDistrictsBody")} />
        )}
        {cityOptions.length > 0 && (
          <AdminCard title={t("newDistrict")}>
            <DistrictForm cities={cityOptions} />
          </AdminCard>
        )}
      </div>
    </>
  );
}
