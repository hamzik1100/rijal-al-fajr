import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { AdminCard, AdminPageHeader, BackLink } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth/admin";
import { canAnywhere } from "@/lib/auth/permissions";
import { mosqueFormOptions } from "../load";
import { MosqueForm } from "../mosque-form";

export default async function NewMosquePage() {
  const admin = await requireAdmin();
  if (!admin) return null;
  if (!canAnywhere(admin.ctx.roles, "mosque.create")) notFound();
  const [t, locale] = await Promise.all([getTranslations("Admin.mosques"), getLocale()]);
  const options = await mosqueFormOptions(admin.supabase, admin.ctx.roles, locale, "mosque.create");

  return (
    <>
      <BackLink href="/admin/mosques">{t("back")}</BackLink>
      <AdminPageHeader title={t("new")} subtitle={t("newLead")} />
      <AdminCard className="max-w-[1000px]">
        {options.districts.length ? <MosqueForm {...options} /> : <p className="text-muted">{t("noDistrictsYet")}</p>}
      </AdminCard>
    </>
  );
}
