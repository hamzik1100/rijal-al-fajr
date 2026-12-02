import { BookOpen } from "lucide-react";
import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { StoryCardView } from "@/components/site/cards";
import { EmptyState } from "@/components/site/empty-state";
import { FilterChips, Pagination } from "@/components/site/filters";
import { HeritageStoryCard } from "@/components/site/heritage-story";
import { PageHero, PatternMark, SectionHeading } from "@/components/site/page-hero";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { HERITAGE_STORIES, STORY_ERAS } from "@/lib/content/heritage-stories";
import { getStoryCategories, listStories, PAGE_SIZE } from "@/lib/data/public";
import { localized } from "@/lib/i18n/localized";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Stories");
  return { title: t("title"), description: t("lead") };
}

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

const jumpLink =
  "inline-flex min-h-11 items-center rounded-full border border-line-2 bg-white px-4 text-[15px] font-semibold text-ink-2 transition-colors hover:border-primary hover:text-primary-ink";

export default function StoriesPage({ searchParams }: { searchParams: SearchParams }) {
  const t = useTranslations("Stories");
  return (
    <>
      <PageHero crumb={t("crumb")} title={t("title")} lead={t("lead")}>
        <nav aria-label={t("sections")} className="flex flex-wrap gap-2">
          {STORY_ERAS.map((era) => (
            <a key={era} href={`#${era}`} className={jumpLink}>
              {t(`eras.${era}.name`)}
            </a>
          ))}
          <a href="#community" className={jumpLink}>
            {t("communityName")}
          </a>
        </nav>
      </PageHero>

      {STORY_ERAS.map((era, i) => (
        <section key={era} id={era} aria-labelledby={`${era}-title`} className={cn("scroll-mt-20", i % 2 === 1 && "bg-soft")}>
          <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-8 px-4 py-[clamp(48px,6vw,80px)] sm:px-6">
            <SectionHeading id={`${era}-title`} title={t(`eras.${era}.title`)} />
            <div className="reveal-grid grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {HERITAGE_STORIES.filter((s) => s.era === era).map((s) => (
                <HeritageStoryCard key={s.slug} story={s} />
              ))}
            </div>
          </div>
        </section>
      ))}

      <section
        id="community"
        aria-labelledby="community-title"
        className="mx-auto flex w-full max-w-[1200px] scroll-mt-20 flex-col gap-7 border-t border-line px-4 py-[clamp(48px,6vw,80px)] sm:px-6"
      >
        <SectionHeading id="community-title" title={t("communityTitle")} />
        <Suspense fallback={<div aria-busy="true" className="h-80 animate-pulse rounded-[var(--radius-card)] bg-white" />}>
          <StoryResults searchParams={searchParams} />
        </Suspense>
      </section>
      <section className="mx-auto w-full max-w-[1200px] px-4 pb-[clamp(64px,8vw,104px)] sm:px-6">
        <div className="reveal scene relative flex flex-wrap items-center justify-between gap-6 rounded-[28px] bg-primary-deep p-[clamp(28px,4vw,48px)] text-white">
          <PatternMark className="pointer-events-none absolute -bottom-40 -end-20 size-[360px] opacity-20" stroke="#FFEBD6" />
          <div className="relative flex max-w-[640px] flex-col gap-2.5">
            <h2 className="tight text-[clamp(24px,2.8vw,34px)] font-extrabold">{t("shareTitle")}</h2>
            <p className="text-[16.5px] leading-relaxed text-[#D6EBDD]">{t("shareBody")}</p>
          </div>
          <Link href="/contact?subject=other" className={buttonVariants({ variant: "white", size: "lg", className: "relative" })}>
            {t("shareCta")}
          </Link>
        </div>
      </section>
    </>
  );
}

async function StoryResults({ searchParams }: { searchParams: SearchParams }) {
  const [sp, t, tc, locale] = await Promise.all([searchParams, getTranslations("Stories"), getTranslations("Common"), getLocale()]);
  const category = first(sp.category);
  const page = Math.max(1, Number(first(sp.page)) || 1);
  const [categories, { items, total }] = await Promise.all([getStoryCategories(), listStories({ category, page })]);
  const [featured, ...rest] = page === 1 && !category ? items : [undefined, ...items];

  return (
    <>
      {/* Nothing to filter until the first story is published. */}
      {(total > 0 || category) && (
        <FilterChips
          label={t("categories")}
          base="/stories"
          param="category"
          hash="community"
          current={category}
          options={[{ label: tc("all") }, ...categories.map((c) => ({ value: c.slug, label: localized(c.name, locale) }))]}
        />
      )}
      {items.length === 0 ? (
        <EmptyState icon={BookOpen} title={t("emptyTitle")} body={t("emptyBody")} />
      ) : (
        <>
          {featured && <StoryCardView story={featured} categories={categories} featured />}
          {rest.length > 0 && (
            <div className="reveal-grid grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((s) => s && <StoryCardView key={s.id} story={s} categories={categories} />)}
            </div>
          )}
        </>
      )}
      <Pagination base="/stories" page={page} total={total} pageSize={PAGE_SIZE} query={{ category }} hash="community" />
    </>
  );
}
