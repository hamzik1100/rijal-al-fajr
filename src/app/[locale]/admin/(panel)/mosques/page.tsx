import { Building2, MapPin, Plus } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { AdminPageHeader, DataTable, EmptyState, StatusBadge } from "@/components/admin/ui";
import { Pagination } from "@/components/site/filters";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { ADMIN_PAGE_SIZE, adminCities, one, pageOf, param } from "@/lib/admin/data";
import { STATUS_TONE, VERIFICATION_STATUSES, type VerificationStatus } from "@/lib/admin/mosques";
import { requireAdmin } from "@/lib/auth/admin";
import { canAnywhere } from "@/lib/auth/permissions";
import { formatDate } from "@/lib/format";
import { localized } from "@/lib/i18n/localized";
import { MosqueFilters } from "./filters";

export default async function AdminMosquesPage({ searchParams }: PageProps<"/[locale]/admin/mosques">) {
  const sp = await searchParams;
  const admin = await requireAdmin();
  if (!admin) return null;
  const [t, tNav, locale] = await Promise.all([getTranslations("Admin.mosques"), getTranslations("Admin.items"), getLocale()]);

  const page = pageOf(sp);
  const city = param(sp, "city");
  const status = param(sp, "status") as VerificationStatus | "";
  const q = param(sp, "q").trim().slice(0, 80);

  let query = admin.supabase
    .from("mosques")
    .select("id, slug, name, verification_status, is_published, updated_at, districts(name), cities(name)", { count: "exact" })
    .is("deleted_at", null)
    .order("updated_at", { ascending: false })
    .range((page - 1) * ADMIN_PAGE_SIZE, page * ADMIN_PAGE_SIZE - 1);
  if (city) query = query.eq("city_id", city);
  if (status && (VERIFICATION_STATUSES as readonly string[]).includes(status)) query = query.eq("verification_status", status);
  if (q) {
    const like = `%${q.replace(/[%_,()]/g, " ")}%`;
    query = query.or(`name->>ar.ilike.${like},name->>en.ilike.${like},slug.ilike.${like}`);
  }

  const [{ data, count }, cities] = await Promise.all([query, adminCities(admin.supabase)]);
  const rows = data ?? [];

  return (
    <>
      <AdminPageHeader
        title={tNav("mosques")}
        subtitle={t("lead")}
        actions={
          canAnywhere(admin.ctx.roles, "mosque.create") && (
            <Link href="/admin/mosques/new" className={buttonVariants({ size: "sm" })}>
              <Plus className="size-4" aria-hidden="true" />
              {t("new")}
            </Link>
          )
        }
      />
      <MosqueFilters cities={cities.map((c) => ({ value: c.id, label: localized(c.name, locale) }))} city={city} status={status} q={q} />
      {rows.length ? (
        <>
          <DataTable caption={tNav("mosques")} head={[t("name"), t("place"), t("status"), t("public"), t("updated"), ""]}>
            {rows.map((m) => (
              <tr key={m.id}>
                <td>
                  <Link href={`/admin/mosques/${m.id}`} className="font-bold hover:text-primary-ink">{localized(m.name, locale)}</Link>
                </td>
                <td className="text-[14px]">
                  <span className="inline-flex items-center gap-1.5 text-muted">
                    <MapPin className="size-3.5" aria-hidden="true" />
                    {[localized(one(m.districts)?.name, locale), localized(one(m.cities)?.name, locale)].filter(Boolean).join(" · ")}
                  </span>
                </td>
                <td><StatusBadge tone={STATUS_TONE[m.verification_status]}>{t(`statuses.${m.verification_status}`)}</StatusBadge></td>
                <td>{m.is_published ? <StatusBadge tone="green">{t("published")}</StatusBadge> : <StatusBadge tone="grey">{t("hidden")}</StatusBadge>}</td>
                <td className="text-[13.5px] whitespace-nowrap text-muted">{formatDate(m.updated_at, locale)}</td>
                <td className="text-end">
                  <Link href={`/admin/mosques/${m.id}`} className="font-bold text-primary-ink">{t("open")}</Link>
                </td>
              </tr>
            ))}
          </DataTable>
          <Pagination base="/admin/mosques" page={page} total={count ?? 0} pageSize={ADMIN_PAGE_SIZE} query={{ city: city || undefined, status: status || undefined, q: q || undefined }} />
        </>
      ) : (
        <EmptyState icon={Building2} title={q || city || status ? t("noMatches") : t("empty")} body={q || city || status ? undefined : t("emptyBody")} />
      )}
    </>
  );
}
