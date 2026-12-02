import { Users } from "lucide-react";
import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { GroupCardView } from "@/components/site/cards";
import { EmptyState } from "@/components/site/empty-state";
import { FilterChips, Pagination } from "@/components/site/filters";
import { PageHero, PatternMark } from "@/components/site/page-hero";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { getDistricts, listGroups, PAGE_SIZE } from "@/lib/data/public";
import { localized } from "@/lib/i18n/localized";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Community");
  return { title: t("crumb"), description: t("lead") };
}

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default function CommunityPage({ searchParams }: { searchParams: SearchParams }) {
  const t = useTranslations("Community");
  return (
    <>
      <PageHero crumb={t("crumb")} eyebrow={t("eyebrow")} title={t("title")} lead={t("lead")} />
      <section className="mx-auto flex w-full max-w-[1200px] flex-col gap-7 px-4 py-14 sm:px-6">
        <Suspense fallback={<div aria-busy="true" className="h-72 animate-pulse rounded-[var(--radius-card)] bg-white" />}>
          <GroupResults searchParams={searchParams} />
        </Suspense>
      </section>
      <section className="mx-auto w-full max-w-[1200px] px-4 pb-[clamp(64px,8vw,104px)] sm:px-6">
        <div className="reveal scene relative flex flex-wrap items-center justify-between gap-6 rounded-[28px] bg-ink p-[clamp(28px,4vw,48px)] text-white">
          <PatternMark className="pointer-events-none absolute -top-40 -end-24 size-[380px] opacity-15" stroke="#E3F4E8" />
          <div className="relative flex max-w-[640px] flex-col gap-3">
            <h2 className="tight text-[clamp(26px,3vw,36px)] font-extrabold">{t("startTitle")}</h2>
            <p className="text-[16.5px] leading-relaxed text-[#C9D6CE]">{t("startBody")}</p>
          </div>
          <Link href="/contact?subject=general" className={buttonVariants({ variant: "accent", className: "relative" })}>
            {t("startCta")}
          </Link>
        </div>
      </section>
    </>
  );
}

async function GroupResults({ searchParams }: { searchParams: SearchParams }) {
  const [sp, t, tc, tm, locale] = await Promise.all([
    searchParams,
    getTranslations("Community"),
    getTranslations("Common"),
    getTranslations("Mosques"),
    getLocale(),
  ]);
  const district = first(sp.district);
  const page = Math.max(1, Number(first(sp.page)) || 1);
  const [districts, { items, total }] = await Promise.all([getDistricts(), listGroups({ district, page })]);

  return (
    <>
      {districts.length > 0 && (
        <FilterChips
          label={tm("districtFilter")}
          base="/community"
          param="district"
          current={district}
          options={[{ label: tc("all") }, ...districts.map((d) => ({ value: d.slug, label: localized(d.name, locale) }))]}
        />
      )}
      <p className="text-[15px] font-bold" aria-live="polite">{tc("results", { count: total })}</p>
      {items.length ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((g) => (
            <GroupCardView key={g.id} group={g} />
          ))}
        </div>
      ) : (
        <EmptyState icon={Users} title={t("emptyTitle")} body={t("emptyBody")} />
      )}
      <Pagination base="/community" page={page} total={total} pageSize={PAGE_SIZE} query={{ district }} />
    </>
  );
}
