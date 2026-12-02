import { MapPin } from "lucide-react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { FajrTextCard } from "@/components/site/fajr-text";
import { PageHero, SectionHeading } from "@/components/site/page-hero";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { HADITH, QURAN, SAYINGS, STORIES } from "@/lib/content/fajr-texts";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Fajr");
  return { title: t("title"), description: t("lead") };
}

export default async function FajrPage() {
  const [t, locale] = await Promise.all([getTranslations("Fajr"), getLocale()]);
  const [featured, ...verses] = QURAN;

  return (
    <>
      <PageHero crumb={t("title")} eyebrow={t("eyebrow")} title={t("title")} lead={t("lead")} />

      <section aria-labelledby="quran" className="mx-auto flex w-full max-w-[1200px] flex-col gap-8 px-4 py-[clamp(56px,7vw,88px)] sm:px-6">
        <SectionHeading eyebrow={t("quranEyebrow")} title={t("quranTitle")} id="quran" />
        <FajrTextCard text={featured} locale={locale} size="lg" className="text-center [&_blockquote]:mx-auto [&_blockquote]:max-w-[900px] [&>span]:self-center" />
        <div className="reveal-grid grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {verses.map((v) => (
            <FajrTextCard key={v.id} text={v} locale={locale} />
          ))}
        </div>
      </section>

      <section aria-labelledby="hadith" className="bg-soft">
        <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-8 px-4 py-[clamp(56px,7vw,88px)] sm:px-6">
          <SectionHeading eyebrow={t("hadithEyebrow")} title={t("hadithTitle")} tone="white" id="hadith" />
          <div className="reveal-grid grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {HADITH.map((h) => (
              <FajrTextCard key={h.id} text={h} locale={locale} />
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="sayings" className="mx-auto flex w-full max-w-[1200px] flex-col gap-8 px-4 py-[clamp(56px,7vw,88px)] sm:px-6">
        <SectionHeading eyebrow={t("sayingsEyebrow")} title={t("sayingsTitle")} tone="peach" id="sayings" />
        <div className="reveal-grid grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {SAYINGS.map((s) => (
            <FajrTextCard key={s.id} text={s} locale={locale} />
          ))}
        </div>
      </section>

      {STORIES.length > 0 && (
        <section aria-labelledby="stories" className="bg-soft">
          <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-8 px-4 py-[clamp(56px,7vw,88px)] sm:px-6">
            <SectionHeading
              eyebrow={t("storiesEyebrow")}
              title={t("storiesTitle")}
              tone="white"
              id="stories"
              action={
                <Link href="/stories" className={buttonVariants({ variant: "ghost" })}>
                  {t("moreStories")}
                </Link>
              }
            />
            <div className="reveal-grid grid gap-5">
              {STORIES.map((s) => (
                <FajrTextCard key={s.id} text={s} locale={locale} size="lg" />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="mx-auto w-full max-w-[1200px] px-4 pt-[clamp(56px,7vw,88px)] pb-[clamp(64px,8vw,104px)] sm:px-6">
        <div className="reveal flex flex-col items-center gap-4 rounded-[28px] bg-primary-deep p-[clamp(32px,5vw,56px)] text-center text-white">
          <h2 className="tight max-w-[680px] text-[clamp(26px,3vw,38px)] font-extrabold">{t("ctaTitle")}</h2>
          <p className="max-w-[540px] text-[17px] leading-relaxed text-[#D6EBDD]">{t("ctaBody")}</p>
          <Link href="/mosques" className={buttonVariants({ variant: "white", size: "lg" })}>
            <MapPin className="size-5" aria-hidden="true" />
            {t("ctaButton")}
          </Link>
        </div>
      </section>
    </>
  );
}
