import { Building2 } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { CityForm } from "../geography/forms";
import { AdminCard, AdminPageHeader, DataTable, EmptyState, StatusBadge } from "@/components/admin/ui";
import { Link } from "@/i18n/navigation";
import { requireAdmin } from "@/lib/auth/admin";
import { can, isSuperAdmin } from "@/lib/auth/permissions";
import { localized } from "@/lib/i18n/localized";

export default async function CitiesPage() {
  const admin = await requireAdmin();
  if (!admin) return null;
  const [t, tNav, locale] = await Promise.all([getTranslations("Admin.geo"), getTranslations("Admin.items"), getLocale()]);
  const { data } = await admin.supabase.from("cities").select("id, slug, name, is_active, districts(count), mosques(count)").order("slug");
  const cities = data ?? [];
  const superAdmin = isSuperAdmin(admin.ctx.roles);

  return (
    <>
      <AdminPageHeader title={tNav("cities")} subtitle={t("citiesLead")} />
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_420px]">
        {cities.length ? (
          <DataTable caption={tNav("cities")} head={[t("name"), t("slug"), t("status"), t("districts"), t("mosques"), ""]}>
            {cities.map((c) => (
              <tr key={c.id}>
                <td className="font-bold">{localized(c.name, locale)}</td>
                <td><code dir="ltr" className="text-[13px]">{c.slug}</code></td>
                <td>{c.is_active ? <StatusBadge tone="green">{t("activeShort")}</StatusBadge> : <StatusBadge tone="grey">{t("planned")}</StatusBadge>}</td>
                <td className="tabular-nums">{c.districts[0]?.count ?? 0}</td>
                <td className="tabular-nums">{c.mosques[0]?.count ?? 0}</td>
                <td className="text-end">
                  {can(admin.ctx.roles, "city.manage", { cityId: c.id }) && (
                    <Link href={`/admin/cities/${c.id}`} className="font-bold text-primary-ink">{t("edit")}</Link>
                  )}
                </td>
              </tr>
            ))}
          </DataTable>
        ) : (
          <EmptyState icon={Building2} title={t("noCities")} />
        )}
        {superAdmin && (
          <AdminCard title={t("newCity")}>
            <CityForm />
          </AdminCard>
        )}
      </div>
    </>
  );
}
