import { CalendarDays } from "lucide-react";
import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { EventRow } from "@/components/site/cards";
import { EmptyState } from "@/components/site/empty-state";
import { FilterChips } from "@/components/site/filters";
import { PageHero } from "@/components/site/page-hero";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { getEventCategories, listEvents } from "@/lib/data/public";
import { localized } from "@/lib/i18n/localized";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Events");
  return { title: t("crumb"), description: t("lead") };
}

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default function EventsPage({ searchParams }: { searchParams: SearchParams }) {
  const t = useTranslations("Events");
  return (
    <>
      <PageHero crumb={t("crumb")} eyebrow={t("eyebrow")} title={t("title")} lead={t("lead")} />
      <section className="mx-auto grid w-full max-w-[1200px] items-start gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-6">
          <Suspense fallback={<div aria-busy="true" className="h-60 animate-pulse rounded-[var(--radius-card)] bg-white" />}>
            <EventResults searchParams={searchParams} />
          </Suspense>
        </div>
        <aside className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-[#FBDDBD] bg-[linear-gradient(160deg,#FFEBD6_0%,#FFF4E8_70%,#fff_100%)] p-6 lg:sticky lg:top-6">
          <h2 className="text-lg font-extrabold text-[#3B2A16]">{t("organiseTitle")}</h2>
          <p className="text-[14.5px] leading-relaxed text-[#5A3409]">{t("organiseBody")}</p>
          <Link href="/contact?subject=other" className={buttonVariants({ size: "sm", className: "self-start" })}>
            {t("organiseCta")}
          </Link>
        </aside>
      </section>
    </>
  );
}

async function EventResults({ searchParams }: { searchParams: SearchParams }) {
  const [sp, t, tc, locale] = await Promise.all([searchParams, getTranslations("Events"), getTranslations("Common"), getLocale()]);
  const category = first(sp.category);
  const [categories, { items }] = await Promise.all([getEventCategories(), listEvents({ category })]);
  return (
    <>
      <FilterChips
        label={t("categories")}
        base="/events"
        param="category"
        current={category}
        options={[{ label: tc("all") }, ...categories.map((c) => ({ value: c.slug, label: localized(c.name, locale) }))]}
      />
      {items.length ? (
        <div className="flex flex-col gap-3">
          {items.map((e) => (
            <EventRow key={e.id} event={e} categories={categories} />
          ))}
        </div>
      ) : (
        <EmptyState icon={CalendarDays} title={t("emptyTitle")} body={t("emptyBody")} />
      )}
    </>
  );
}
