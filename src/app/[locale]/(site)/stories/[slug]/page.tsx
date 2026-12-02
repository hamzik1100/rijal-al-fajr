import { BookOpen, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { StoryCardView } from "@/components/site/cards";
import { HeritageStoryArticle } from "@/components/site/heritage-story";
import { MediaImage } from "@/components/site/media-image";
import { ShareButtons } from "@/components/site/share-buttons";
import { Link } from "@/i18n/navigation";
import { getHeritageStory } from "@/lib/content/heritage-stories";
import { getStory, getStoryCategories } from "@/lib/data/public";
import { formatDate } from "@/lib/format";
import { localized, toParagraphs } from "@/lib/i18n/localized";
import { publicMediaUrl } from "@/lib/supabase/public";

type Params = Promise<{ locale: string; slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug, locale } = await params;
  const heritage = getHeritageStory(slug);
  if (heritage) {
    return {
      title: localized(heritage.title, locale),
      description: localized(heritage.excerpt, locale),
      openGraph: { type: "article", images: [{ url: "/og/rijal-al-fajr.jpg", width: 1200, height: 630 }] },
    };
  }
  const story = await getStory(slug);
  if (!story) return {};
  const image = publicMediaUrl(story.coverPath);
  const description = localized(story.excerpt, locale).slice(0, 160) || undefined;
  return {
    title: localized(story.title, locale),
    description,
    openGraph: { type: "article", publishedTime: story.publishedAt ?? undefined, images: image ? [image] : undefined },
  };
}

export default function StoryPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<div aria-busy="true" className="mx-auto h-[60vh] w-full max-w-[820px] animate-pulse px-4" />}>
      {params.then(({ slug }) => {
        const heritage = getHeritageStory(slug);
        return heritage ? <HeritageStoryArticle story={heritage} /> : <StoryArticle slug={slug} />;
      })}
    </Suspense>
  );
}

async function StoryArticle({ slug }: { slug: string }) {
  const [story, categories, t, tNav, locale] = await Promise.all([
    getStory(slug),
    getStoryCategories(),
    getTranslations("Stories"),
    getTranslations("Nav"),
    getLocale(),
  ]);
  if (!story) notFound();

  const title = localized(story.title, locale);
  const category = categories.find((c) => c.id === story.categoryId);
  const paragraphs = toParagraphs(localized(story.body, locale));
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    datePublished: story.publishedAt,
    inLanguage: locale,
    image: publicMediaUrl(story.coverPath) ?? undefined,
  };

  return (
    <>
      <article className="flex flex-col gap-8 pb-14">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
        <header className="rise mx-auto flex w-full max-w-[820px] flex-col gap-4 px-4 pt-12 sm:px-6">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm font-semibold text-muted">
            <Link href="/" className="hover:text-primary-ink">{tNav("home")}</Link>
            <span aria-hidden="true">/</span>
            <Link href="/stories" className="hover:text-primary-ink">{tNav("stories")}</Link>
          </nav>
          {category && (
            <span className="self-start rounded-lg bg-mint px-2.5 py-1 text-[13px] font-bold text-primary-ink">{localized(category.name, locale)}</span>
          )}
          <h1 className="tight text-[clamp(32px,4.4vw,52px)] leading-[1.12] font-extrabold">{title}</h1>
          {story.excerpt && <p className="text-[clamp(17px,1.4vw,19px)] leading-relaxed text-[#3E5146]">{localized(story.excerpt, locale)}</p>}
          {story.publishedAt && (
            <p className="border-y border-line py-3.5 text-sm text-muted">{formatDate(story.publishedAt, locale)}</p>
          )}
        </header>
        <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6">
          <MediaImage
            path={story.coverPath}
            alt={localized(story.coverAlt, locale) || title}
            icon={BookOpen}
            warm
            className="aspect-[21/9] min-h-[240px] rounded-[28px]"
            sizes="100vw"
            priority
          />
        </div>
        <div className="mx-auto flex w-full max-w-[820px] flex-col gap-6 px-4 sm:px-6">
          <div className="flex flex-col gap-5 text-[18.5px] leading-[1.85] text-[#2A3B31]">
            {paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          <p className="flex items-start gap-3 rounded-2xl border border-[#CFE6D7] bg-[#F3FAF5] px-4 py-3.5 text-[15px] leading-relaxed text-[#24402F]">
            <ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary-ink" aria-hidden="true" />
            {t("consent")}
          </p>
          <ShareButtons title={title} />
        </div>
      </article>

      {story.related.length > 0 && (
        <section className="bg-soft">
          <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-6 px-4 py-14 sm:px-6">
            <h2 className="tight text-[clamp(24px,2.6vw,32px)] font-extrabold">{t("related")}</h2>
            <div className="reveal-grid grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {story.related.map((s) => (
                <StoryCardView key={s.id} story={s} categories={categories} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
