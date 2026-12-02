import {
  BookOpen,
  Building2,
  CalendarDays,
  HandHeart,
  Inbox,
  Map,
  ShieldCheck,
  User,
  Users,
  type LucideIcon,
} from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { AdminCard, AdminPageHeader, StatCard, StatusBadge } from "@/components/admin/ui";
import { Link } from "@/i18n/navigation";
import { one } from "@/lib/admin/data";
import { requireAdmin } from "@/lib/auth/admin";
import { canAnywhere, citiesWith, isSuperAdmin } from "@/lib/auth/permissions";
import { formatDate } from "@/lib/format";
import { localized } from "@/lib/i18n/localized";

type Stats = Record<
  | "mosques" | "mosques_verified" | "mosques_pending" | "cities" | "districts" | "neighborhoods" | "members"
  | "groups" | "stories_published" | "events_upcoming" | "volunteers" | "messages_new",
  number
>;

const VERIFICATION = ["verified", "pending", "changes_requested", "draft", "rejected"] as const;
const BAR: Record<(typeof VERIFICATION)[number], string> = {
  verified: "bg-primary-ink",
  pending: "bg-accent",
  changes_requested: "bg-[#F7C08A]",
  draft: "bg-[#BFD0C5]",
  rejected: "bg-danger",
};

export default async function AdminOverviewPage() {
  const admin = await requireAdmin();
  if (!admin) return null;
  const { ctx, supabase } = admin;
  const [t, tNav, locale] = await Promise.all([getTranslations("Admin.overview"), getTranslations("Admin.items"), getLocale()]);

  // Stats are per city for city-scoped staff, platform-wide for super admins.
  const scopeCities = citiesWith(ctx.roles, "mosque.view_all");
  const statsCity = isSuperAdmin(ctx.roles) ? null : scopeCities === "all" ? null : (scopeCities[0] ?? undefined);
  const statsRes = statsCity === undefined ? null : await supabase.rpc("admin_overview_stats", { p_city: statsCity ?? undefined });
  const stats = (statsRes?.data ?? null) as Stats | null;

  const [mosquesRes, queueRes, auditRes, cityRes] = await Promise.all([
    supabase.from("mosques").select("verification_status, district_id, districts(name)").is("deleted_at", null).limit(5000),
    supabase
      .from("mosques")
      .select("id, name, updated_at, districts(name)")
      .eq("verification_status", "pending")
      .is("deleted_at", null)
      .order("updated_at", { ascending: true })
      .limit(5),
    canAnywhere(ctx.roles, "audit.view")
      ? supabase.from("audit_logs").select("id, table_name, action, created_at").order("created_at", { ascending: false }).limit(8)
      : Promise.resolve({ data: null }),
    statsCity ? supabase.from("cities").select("name").eq("id", statsCity).maybeSingle() : Promise.resolve({ data: null }),
  ]);

  const mosques = mosquesRes.data ?? [];
  const byStatus = Object.fromEntries(VERIFICATION.map((s) => [s, mosques.filter((m) => m.verification_status === s).length])) as Record<
    (typeof VERIFICATION)[number],
    number
  >;
  const byDistrict = new globalThis.Map<string, { name: string; n: number }>();
  for (const m of mosques) {
    const key = m.district_id ?? "none";
    const cur = byDistrict.get(key) ?? { name: m.district_id ? localized(one(m.districts)?.name, locale) : t("noDistrict"), n: 0 };
    cur.n += 1;
    byDistrict.set(key, cur);
  }
  const districts = [...byDistrict.values()].sort((a, b) => b.n - a.n).slice(0, 8);
  const maxDistrict = Math.max(1, ...districts.map((d) => d.n));
  const scopeName = cityRes.data ? localized(cityRes.data.name, locale) : null;

  const cards: { icon: LucideIcon; label: string; value: number; hint?: string; tone?: "green" | "amber" | "blue" | "grey"; href: string }[] = stats
    ? [
        { icon: Building2, label: t("mosques"), value: stats.mosques, hint: t("verifiedOf", { n: stats.mosques_verified }), href: "/admin/mosques" },
        { icon: ShieldCheck, label: t("pending"), value: stats.mosques_pending, tone: "amber", href: "/admin/verification" },
        { icon: Map, label: t("districts"), value: stats.districts, hint: t("neighbourhoodsN", { n: stats.neighborhoods }), tone: "blue", href: "/admin/districts" },
        { icon: User, label: t("members"), value: stats.members, tone: "grey", href: "/admin/members" },
        { icon: Users, label: t("groups"), value: stats.groups, href: "/admin/groups" },
        { icon: BookOpen, label: t("stories"), value: stats.stories_published, tone: "blue", href: "/admin/stories" },
        { icon: CalendarDays, label: t("events"), value: stats.events_upcoming, tone: "amber", href: "/admin/events" },
        { icon: HandHeart, label: t("volunteers"), value: stats.volunteers, href: "/admin/volunteers" },
        { icon: Inbox, label: t("messages"), value: stats.messages_new, tone: "amber", href: "/admin/messages" },
      ]
    : [];

  return (
    <>
      <AdminPageHeader title={t("title")} subtitle={scopeName ? t("subtitleCity", { city: scopeName }) : t("subtitle")} />

      {cards.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {cards.map((c) => (
            <Link key={c.label} href={c.href} className="rounded-[var(--radius-card)] transition-shadow hover:shadow-[var(--shadow-lift)]">
              <StatCard icon={c.icon} label={c.label} value={c.value} hint={c.hint} tone={c.tone} />
            </Link>
          ))}
        </div>
      ) : (
        <AdminCard title={t("yourRoles")}>
          <ul className="flex flex-wrap gap-2">
            {ctx.roles.map((r, i) => (
              <li key={i}>
                <StatusBadge tone="green">{t(`roles.${r.role}`)}</StatusBadge>
              </li>
            ))}
          </ul>
          <p className="text-[15px] text-muted">{t("scopedHint")}</p>
        </AdminCard>
      )}

      <div className="grid items-start gap-5 xl:grid-cols-2">
        <AdminCard title={t("verificationTitle")}>
          {mosques.length ? (
            <>
              <div className="flex h-4 w-full overflow-hidden rounded-full bg-soft" role="img" aria-label={t("verificationTitle")}>
                {VERIFICATION.map((s) =>
                  byStatus[s] ? <span key={s} className={BAR[s]} style={{ width: `${(byStatus[s] / mosques.length) * 100}%` }} /> : null,
                )}
              </div>
              <ul className="grid gap-2 sm:grid-cols-2">
                {VERIFICATION.map((s) => (
                  <li key={s} className="flex items-center justify-between gap-3 text-[14.5px]">
                    <span className="flex items-center gap-2">
                      <span className={`size-3 rounded-full ${BAR[s]}`} aria-hidden="true" />
                      {t(`status.${s}`)}
                    </span>
                    <strong className="tabular-nums">{byStatus[s]}</strong>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="text-muted">{t("noMosques")}</p>
          )}
        </AdminCard>

        <AdminCard title={t("byDistrict")}>
          {districts.length ? (
            <ul className="flex flex-col gap-2.5">
              {districts.map((d) => (
                <li key={d.name} className="grid grid-cols-[minmax(0,140px)_1fr_auto] items-center gap-3 text-[14.5px]">
                  <span className="truncate font-semibold">{d.name}</span>
                  <span className="h-2.5 overflow-hidden rounded-full bg-soft">
                    <span className="block h-full rounded-full bg-primary-ink" style={{ width: `${(d.n / maxDistrict) * 100}%` }} />
                  </span>
                  <strong className="tabular-nums">{d.n}</strong>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted">{t("noMosques")}</p>
          )}
        </AdminCard>

        {canAnywhere(ctx.roles, "mosque.verify") ? (
          <AdminCard
            title={t("queueTitle")}
            actions={
              <Link href="/admin/verification" className="min-h-11 content-center text-sm font-bold text-primary-ink">
                {tNav("verification")}
              </Link>
            }
          >
            {queueRes.data?.length ? (
              <ul className="flex flex-col divide-y divide-line">
                {queueRes.data.map((m) => (
                  <li key={m.id} className="flex items-center justify-between gap-3 py-2.5">
                    <Link href={`/admin/mosques/${m.id}`} className="flex flex-col font-bold hover:text-primary-ink">
                      {localized(m.name, locale)}
                      <span className="text-[13px] font-semibold text-muted">{localized(one(m.districts)?.name, locale)}</span>
                    </Link>
                    <span className="text-[13px] text-muted">{formatDate(m.updated_at, locale)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted">{t("queueEmpty")}</p>
            )}
          </AdminCard>
        ) : null}

        {auditRes.data && (
          <AdminCard title={t("activityTitle")}>
            {auditRes.data.length ? (
              <ul className="flex flex-col divide-y divide-line">
                {auditRes.data.map((a) => (
                  <li key={a.id} className="flex items-center justify-between gap-3 py-2.5 text-[14.5px]">
                    <span className="flex items-center gap-2">
                      <StatusBadge tone={a.action === "DELETE" ? "red" : a.action === "INSERT" ? "green" : "blue"}>{a.action}</StatusBadge>
                      <code className="text-[13px]" dir="ltr">{a.table_name}</code>
                    </span>
                    <span className="text-[13px] text-muted">{formatDate(a.created_at, locale)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted">{t("activityEmpty")}</p>
            )}
          </AdminCard>
        )}
      </div>
      <p className="text-[13px] text-muted">{t("principle")}</p>
    </>
  );
}
