import { ArrowRight, Footprints, Lightbulb, type LucideIcon, MoonStar, Sunrise } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { type HeritageStory, relatedHeritageStories, type StoryEra } from "@/lib/content/heritage-stories";
import { localized } from "@/lib/i18n/localized";
import { cn } from "@/lib/utils";
import { PatternMark, SectionHeading } from "./page-hero";
import { ShareButtons } from "./share-buttons";

const ERA: Record<StoryEra, { icon: LucideIcon; tint: string; surface: string }> = {
  prophet: {
    icon: Sunrise,
    tint: "bg-mint text-primary-ink",
    surface: "border-[#CFE6D7] bg-[linear-gradient(180deg,#F3FAF5_0%,#FFFFFF_70%)]",
  },
  companions: {
    icon: MoonStar,
    tint: "bg-peach text-[#B4600F]",
    surface: "border-[#FBDDBD] bg-[linear-gradient(180deg,#FFF7EE_0%,#FFFFFF_70%)]",
  },
  followers: {
    icon: Footprints,
    tint: "bg-[#EEF2EF] text-ink-2",
    surface: "border-line bg-white",
  },
};

export function HeritageStoryCard({ story }: { story: HeritageStory }) {
  const t = useTranslations("Stories");
  const tCards = useTranslations("Cards");
  const locale = useLocale();
  const { icon: Icon, tint, surface } = ERA[story.era];
  return (
    <article
      className={cn(
        "group relative flex h-full flex-col gap-3.5 rounded-[var(--radius-card)] border p-6 transition-[box-shadow,translate] duration-300 hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)] motion-reduce:hover:translate-y-0",
        surface,
      )}
    >
      <div className="flex items-center gap-3">
        <span className={cn("inline-flex size-10 shrink-0 items-center justify-center rounded-xl transition-[scale] duration-300 group-hover:scale-110 motion-reduce:group-hover:scale-100", tint)}>
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <span className="text-[13.5px] font-bold text-muted">{t(`eras.${story.era}.name`)}</span>
      </div>
      <h3 className="text-[21px] leading-snug font-extrabold">
        <Link href={`/stories/${story.slug}`} className="after:absolute after:inset-0 group-hover:text-primary-ink">
          {localized(story.title, locale)}
        </Link>
      </h3>
      <p className="text-[15.5px] leading-relaxed text-muted">{localized(story.excerpt, locale)}</p>
      <div className="mt-auto flex flex-col gap-3 pt-1">
        <p className="text-[13.5px] font-bold text-accent-ink">{localized(story.source, locale)}</p>
        <span className="inline-flex items-center gap-2 text-[15px] font-bold text-primary-ink">
          {tCards("readStory")}
          <ArrowRight className="flip-rtl size-4" aria-hidden="true" />
        </span>
      </div>
    </article>
  );
}

/**
 * A full story page. The narration (and its source) is kept visibly apart from
 * our own reflection, so readers never mistake one for the other.
 */
export function HeritageStoryArticle({ story }: { story: HeritageStory }) {
  const t = useTranslations("Stories");
  const tNav = useTranslations("Nav");
  const locale = useLocale();
  const title = localized(story.title, locale);
  const { icon: Icon, tint } = ERA[story.era];

  return (
    <>
      <article className="flex flex-col gap-8 pb-14">
        <header className="scene relative border-b border-line bg-[linear-gradient(135deg,#E3F4E8_0%,#F6FBF7_55%,#FFEBD6_100%)]">
          <PatternMark className="pointer-events-none absolute -top-40 -end-32 size-[520px] opacity-30" />
          <div className="rise relative mx-auto flex w-full max-w-[820px] flex-col gap-4 px-4 py-12 sm:px-6 sm:py-14">
            <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm font-semibold text-muted">
              <Link href="/" className="hover:text-primary-ink">
                {tNav("home")}
              </Link>
              <span aria-hidden="true">/</span>
              <Link href="/stories" className="hover:text-primary-ink">
                {tNav("stories")}
              </Link>
            </nav>
            <span className="inline-flex items-center gap-2.5 text-sm font-bold text-ink-2">
              <span className={cn("inline-flex size-10 items-center justify-center rounded-xl", tint)}>
                <Icon className="size-5" aria-hidden="true" />
              </span>
              {t(`eras.${story.era}.name`)}
            </span>
            <h1 className="tight text-[clamp(32px,4.4vw,52px)] leading-[1.15] font-extrabold">{title}</h1>
            <p className="text-[clamp(17px,1.4vw,19px)] leading-relaxed text-[#3E5146]">{localized(story.excerpt, locale)}</p>
          </div>
        </header>

        <div className="mx-auto flex w-full max-w-[820px] flex-col gap-7 px-4 sm:px-6">
          <section aria-labelledby="narration" className="rise-item flex flex-col gap-5">
            <h2 id="narration" className="text-[15px] font-bold text-primary-ink">
              {t("narration")}
            </h2>
            <blockquote lang="ar" dir="rtl" className="font-naskh text-[clamp(20px,2vw,25px)] leading-[2.1] text-ink">
              {story.ar}
            </blockquote>
            {locale !== "ar" && <p className="text-[17.5px] leading-[1.85] text-[#2A3B31]">{story.en}</p>}
            <p className="border-y border-line py-3.5 text-[15px] text-muted">
              {t("source")}: <span className="font-bold text-accent-ink">{localized(story.source, locale)}</span>
            </p>
          </section>

          <aside aria-labelledby="lesson" className="reveal flex flex-col gap-3 rounded-[var(--radius-card)] bg-peach p-6">
            <h2 id="lesson" className="flex items-center gap-2.5 text-[17px] font-extrabold text-accent-ink">
              <Lightbulb className="size-5" aria-hidden="true" />
              {t("lesson")}
            </h2>
            <p className="text-[17px] leading-[1.85] text-ink">{localized(story.lesson, locale)}</p>
          </aside>

          <ShareButtons title={title} />
        </div>
      </article>

      <section className="bg-soft">
        <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-7 px-4 py-14 sm:px-6">
          <SectionHeading title={t("more")} />
          <div className="reveal-grid grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {relatedHeritageStories(story.slug).map((s) => (
              <HeritageStoryCard key={s.slug} story={s} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
