import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { deleteCity } from "../../geography/actions";
import { CityForm } from "../../geography/forms";
import { ActionButton } from "@/components/admin/form";
import { AdminCard, AdminPageHeader, BackLink } from "@/components/admin/ui";
import { l10nValue } from "@/lib/admin/data";
import { parsePoint } from "@/lib/admin/forms";
import { requireAdmin } from "@/lib/auth/admin";
import { can, isSuperAdmin } from "@/lib/auth/permissions";

export default async function CityEditPage({ params }: PageProps<"/[locale]/admin/cities/[id]">) {
  const { id } = await params;
  const admin = await requireAdmin();
  if (!admin) return null;
  const t = await getTranslations("Admin.geo");
  const { data: city } = await admin.supabase.from("cities").select("id, slug, name, is_active, center").eq("id", id).maybeSingle();
  if (!city || !can(admin.ctx.roles, "city.manage", { cityId: city.id })) notFound();
  const name = l10nValue(city.name);

  return (
    <>
      <BackLink href="/admin/cities">{t("backToCities")}</BackLink>
      <AdminPageHeader title={name.ar || name.en} />
      <AdminCard className="max-w-[860px]">
        <CityForm city={{ id: city.id, name, slug: city.slug, isActive: city.is_active, center: parsePoint(city.center) }} />
      </AdminCard>
      {isSuperAdmin(admin.ctx.roles) && (
        <AdminCard title={t("dangerTitle")} className="max-w-[860px] border-[#F5C9C5]">
          <p className="text-[14.5px] text-muted">{t("deleteCityHint")}</p>
          <ActionButton action={deleteCity} fields={{ id: city.id }} confirm={t("confirmDelete")} className="self-start text-danger">
            {t("delete")}
          </ActionButton>
        </AdminCard>
      )}
    </>
  );
}
