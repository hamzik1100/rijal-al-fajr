import { ShieldCheck } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { AdminPageHeader, DataTable, EmptyState, StatusBadge } from "@/components/admin/ui";
import { Link } from "@/i18n/navigation";
import { one } from "@/lib/admin/data";
import { STATUS_TONE } from "@/lib/admin/mosques";
import { requireAdmin } from "@/lib/auth/admin";
import { formatDate } from "@/lib/format";
import { localized } from "@/lib/i18n/localized";

/** Queue of mosques waiting for a decision, oldest first. */
export default async function VerificationPage() {
  const admin = await requireAdmin();
  if (!admin) return null;
  const [t, tNav, locale] = await Promise.all([getTranslations("Admin.mosques"), getTranslations("Admin.items"), getLocale()]);

  const { data } = await admin.supabase
    .from("mosques")
    .select("id, name, verification_status, updated_at, districts(name), cities(name), mosque_verification_requests(notes, created_at, status)")
    .in("verification_status", ["pending", "changes_requested"])
    .is("deleted_at", null)
    .order("updated_at", { ascending: true })
    .limit(200);
  const rows = data ?? [];

  return (
    <>
      <AdminPageHeader title={tNav("verification")} subtitle={t("queueLead")} />
      {rows.length ? (
        <DataTable caption={tNav("verification")} head={[t("name"), t("place"), t("status"), t("requestNote"), t("waiting"), ""]}>
          {rows.map((m) => {
            const latest = [...(m.mosque_verification_requests ?? [])].sort((a, b) => b.created_at.localeCompare(a.created_at))[0];
            return (
              <tr key={m.id}>
                <td className="font-bold">{localized(m.name, locale)}</td>
                <td className="text-[14px] text-muted">{[localized(one(m.districts)?.name, locale), localized(one(m.cities)?.name, locale)].filter(Boolean).join(" · ")}</td>
                <td><StatusBadge tone={STATUS_TONE[m.verification_status]}>{t(`statuses.${m.verification_status}`)}</StatusBadge></td>
                <td className="max-w-[280px] truncate text-[14px] text-muted">{latest?.notes ?? "—"}</td>
                <td className="text-[13.5px] whitespace-nowrap text-muted">{formatDate(m.updated_at, locale)}</td>
                <td className="text-end">
                  <Link href={`/admin/mosques/${m.id}`} className="font-bold text-primary-ink">{t("review")}</Link>
                </td>
              </tr>
            );
          })}
        </DataTable>
      ) : (
        <EmptyState icon={ShieldCheck} title={t("queueEmpty")} body={t("queueEmptyBody")} />
      )}
    </>
  );
}
