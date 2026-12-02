import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { deleteDistrict } from "../../geography/actions";
import { DistrictForm } from "../../geography/forms";
import { ActionButton } from "@/components/admin/form";
import { AdminCard, AdminPageHeader, BackLink } from "@/components/admin/ui";
import { adminCities, l10nValue } from "@/lib/admin/data";
import { requireAdmin } from "@/lib/auth/admin";
import { can, citiesWith } from "@/lib/auth/permissions";
import { localized } from "@/lib/i18n/localized";

export default async function DistrictEditPage({ params }: PageProps<"/[locale]/admin/districts/[id]">) {
  const { id } = await params;
  const admin = await requireAdmin();
  if (!admin) return null;
  const [t, locale] = await Promise.all([getTranslations("Admin.geo"), getLocale()]);
  const [{ data: d }, cities] = await Promise.all([
    admin.supabase.from("districts").select("id, slug, name, city_id").eq("id", id).maybeSingle(),
    adminCities(admin.supabase),
  ]);
  if (!d || !can(admin.ctx.roles, "geo.manage", { cityId: d.city_id })) notFound();
  const name = l10nValue(d.name);
  const allowed = citiesWith(admin.ctx.roles, "geo.manage");

  return (
    <>
      <BackLink href="/admin/districts">{t("backToDistricts")}</BackLink>
      <AdminPageHeader title={localized(d.name, locale)} />
      <AdminCard className="max-w-[860px]">
        <DistrictForm
          district={{ id: d.id, name, slug: d.slug, cityId: d.city_id }}
          cities={cities.filter((c) => allowed === "all" || allowed.includes(c.id)).map((c) => ({ value: c.id, label: localized(c.name, locale) }))}
        />
      </AdminCard>
      <AdminCard title={t("dangerTitle")} className="max-w-[860px] border-[#F5C9C5]">
        <p className="text-[14.5px] text-muted">{t("deleteDistrictHint")}</p>
        <ActionButton action={deleteDistrict} fields={{ id: d.id }} confirm={t("confirmDelete")} className="self-start text-danger">
          {t("delete")}
        </ActionButton>
      </AdminCard>
    </>
  );
}
