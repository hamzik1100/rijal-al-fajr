import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { deleteNeighborhood } from "../../geography/actions";
import { NeighborhoodForm } from "../../geography/forms";
import { ActionButton } from "@/components/admin/form";
import { AdminCard, AdminPageHeader, BackLink } from "@/components/admin/ui";
import { adminDistricts, l10nValue } from "@/lib/admin/data";
import { requireAdmin } from "@/lib/auth/admin";
import { can } from "@/lib/auth/permissions";
import { localized } from "@/lib/i18n/localized";

export default async function NeighbourhoodEditPage({ params }: PageProps<"/[locale]/admin/neighbourhoods/[id]">) {
  const { id } = await params;
  const admin = await requireAdmin();
  if (!admin) return null;
  const [t, locale] = await Promise.all([getTranslations("Admin.geo"), getLocale()]);
  const [{ data: n }, districts] = await Promise.all([
    admin.supabase.from("neighborhoods").select("id, slug, name, city_id, district_id").eq("id", id).maybeSingle(),
    adminDistricts(admin.supabase),
  ]);
  if (!n || !can(admin.ctx.roles, "geo.manage", { cityId: n.city_id })) notFound();

  return (
    <>
      <BackLink href="/admin/neighbourhoods">{t("backToNeighbourhoods")}</BackLink>
      <AdminPageHeader title={localized(n.name, locale)} />
      <AdminCard className="max-w-[860px]">
        <NeighborhoodForm
          neighborhood={{ id: n.id, name: l10nValue(n.name), slug: n.slug, districtId: n.district_id }}
          districts={districts
            .filter((d) => can(admin.ctx.roles, "geo.manage", { cityId: d.cityId }))
            .map((d) => ({ value: d.id, label: localized(d.name, locale) }))}
        />
      </AdminCard>
      <AdminCard title={t("dangerTitle")} className="max-w-[860px] border-[#F5C9C5]">
        <p className="text-[14.5px] text-muted">{t("deleteNeighbourhoodHint")}</p>
        <ActionButton action={deleteNeighborhood} fields={{ id: n.id }} confirm={t("confirmDelete")} className="self-start text-danger">
          {t("delete")}
        </ActionButton>
      </AdminCard>
    </>
  );
}
