import { ExternalLink } from "lucide-react";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { ActionButton } from "@/components/admin/form";
import { AdminCard, AdminPageHeader, BackLink, StatusBadge } from "@/components/admin/ui";
import { Link } from "@/i18n/navigation";
import { l10nValue } from "@/lib/admin/data";
import { parsePoint } from "@/lib/admin/forms";
import { STATUS_TONE } from "@/lib/admin/mosques";
import { requireAdmin } from "@/lib/auth/admin";
import { can } from "@/lib/auth/permissions";
import { formatDate } from "@/lib/format";
import { localized } from "@/lib/i18n/localized";
import { archiveMosque, removeChoice } from "../actions";
import { mosqueFormOptions } from "../load";
import { MosqueForm } from "../mosque-form";
import { MosqueWorkflow } from "../workflow";

export default async function EditMosquePage({ params }: PageProps<"/[locale]/admin/mosques/[id]">) {
  const { id } = await params;
  const admin = await requireAdmin();
  if (!admin) return null;
  const [t, locale] = await Promise.all([getTranslations("Admin.mosques"), getLocale()]);

  const { data: m } = await admin.supabase
    .from("mosques")
    .select(
      "id, slug, name, description, city_id, district_id, neighborhood_id, location, address, capacity, capacity_verified, facilities, imam_name, imam_public, contact_phone, contact_email, contact_public, verification_status, is_published, verified_at, updated_at",
    )
    .eq("id", id)
    .is("deleted_at", null)
    .maybeSingle();
  if (!m) notFound();

  const scope = { cityId: m.city_id, districtId: m.district_id, mosqueId: m.id };
  const canUpdate = can(admin.ctx.roles, "mosque.update", scope);
  const canVerify = can(admin.ctx.roles, "mosque.verify", { cityId: m.city_id });
  const location = parsePoint(m.location);

  const [options, history, choices] = await Promise.all([
    mosqueFormOptions(admin.supabase, admin.ctx.roles, locale, "mosque.update", { cityId: m.city_id, districtId: m.district_id }),
    admin.supabase
      .from("mosque_verification_requests")
      .select("id, status, notes, created_at, reviewed_at")
      .eq("mosque_id", m.id)
      .order("created_at", { ascending: false })
      .limit(10),
    admin.supabase
      .from("mosque_choices")
      .select("id, full_name, phone, updated_at", { count: "exact" })
      .eq("mosque_id", m.id)
      .order("updated_at", { ascending: false })
      .limit(200),
  ]);
  const facilities = (m.facilities && typeof m.facilities === "object" && !Array.isArray(m.facilities) ? m.facilities : {}) as Record<string, boolean>;

  return (
    <>
      <BackLink href="/admin/mosques">{t("back")}</BackLink>
      <AdminPageHeader
        title={localized(m.name, locale)}
        actions={
          <>
            <StatusBadge tone={STATUS_TONE[m.verification_status]}>{t(`statuses.${m.verification_status}`)}</StatusBadge>
            {m.is_published ? <StatusBadge tone="green">{t("published")}</StatusBadge> : <StatusBadge tone="grey">{t("hidden")}</StatusBadge>}
            {m.is_published && (
              <Link href={`/mosques/${m.slug}`} target="_blank" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-primary-ink">
                <ExternalLink className="size-4" aria-hidden="true" />
                {t("viewPublic")}
              </Link>
            )}
          </>
        }
      />

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
        <AdminCard>
          {canUpdate ? (
            <MosqueForm
              {...options}
              mosque={{
                id: m.id,
                name: l10nValue(m.name),
                slug: m.slug,
                cityId: m.city_id,
                districtId: m.district_id,
                neighborhoodId: m.neighborhood_id,
                location,
                address: l10nValue(m.address),
                description: l10nValue(m.description),
                capacity: m.capacity,
                capacityVerified: m.capacity_verified,
                facilities,
                imamName: m.imam_name ?? "",
                imamPublic: m.imam_public,
                contactPhone: m.contact_phone ?? "",
                contactEmail: m.contact_email ?? "",
                contactPublic: m.contact_public,
              }}
            />
          ) : (
            <p className="text-muted">{t("readOnly")}</p>
          )}
        </AdminCard>

        <div className="flex flex-col gap-5 xl:sticky xl:top-6">
          <AdminCard title={t("workflow")}>
            <MosqueWorkflow
              id={m.id}
              status={m.verification_status}
              published={m.is_published}
              canUpdate={canUpdate}
              canVerify={canVerify}
              hasLocation={!!location}
            />
            {m.verified_at && <p className="text-[13px] text-muted">{t("verifiedOn", { date: formatDate(m.verified_at, locale) })}</p>}
          </AdminCard>

          <AdminCard title={t("history")}>
            {history.data?.length ? (
              <ol className="flex flex-col gap-3">
                {history.data.map((h) => (
                  <li key={h.id} className="flex flex-col gap-1 border-s-2 border-line ps-3">
                    <span className="flex flex-wrap items-center gap-2 text-[13px] text-muted">
                      <StatusBadge tone={h.status === "approved" ? "green" : h.status === "rejected" ? "red" : h.status === "pending" ? "amber" : "blue"}>
                        {t(`requestStatuses.${h.status}`)}
                      </StatusBadge>
                      {formatDate(h.reviewed_at ?? h.created_at, locale)}
                    </span>
                    {h.notes && <p className="text-[14px] leading-relaxed">{h.notes}</p>}
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-[14px] text-muted">{t("noHistory")}</p>
            )}
          </AdminCard>

          <AdminCard title={t("choicesTitle", { n: choices.count ?? 0 })}>
            <p className="text-[13px] text-muted">{t("choicesHint")}</p>
            {choices.data?.length ? (
              <ul className="flex max-h-[420px] flex-col divide-y divide-line overflow-y-auto">
                {choices.data.map((c) => (
                  <li key={c.id} className="flex items-center justify-between gap-3 py-2.5">
                    <span className="flex min-w-0 flex-col">
                      <strong className="truncate">{c.full_name}</strong>
                      <a href={`tel:${c.phone}`} dir="ltr" className="text-[13.5px] text-primary-ink">{c.phone}</a>
                      <span className="text-[12px] text-muted">{formatDate(c.updated_at, locale)}</span>
                    </span>
                    {canUpdate && (
                      <ActionButton action={removeChoice} fields={{ id: c.id }} confirm={t("confirmRemoveChoice")} className="text-danger">
                        {t("remove")}
                      </ActionButton>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[14px] text-muted">{t("noChoices")}</p>
            )}
          </AdminCard>

          {canVerify && (
            <AdminCard title={t("dangerTitle")} className="border-[#F5C9C5]">
              <p className="text-[14px] text-muted">{t("archiveHint")}</p>
              <ActionButton action={archiveMosque} fields={{ id: m.id }} confirm={t("confirmArchive")} className="self-start text-danger">
                {t("archive")}
              </ActionButton>
            </AdminCard>
          )}
        </div>
      </div>
    </>
  );
}
