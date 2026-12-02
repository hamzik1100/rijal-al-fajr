import { ArrowRight, BookOpen, Building2, CalendarDays, CircleDashed, MapPin, ShieldCheck, Users } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { InterestButton } from "@/components/account/member-actions";
import { Link } from "@/i18n/navigation";
import { FEATURES } from "@/lib/features";
import type { Category, EventCard, GroupCard, MosqueCard, StoryCard } from "@/lib/data/public";
import { formatDate, formatDayMonth, formatTime } from "@/lib/format";
import { localized } from "@/lib/i18n/localized";
import { MediaImage } from "./media-image";
import { MosqueImage } from "./mosque-image";

const cardClass =
  "group flex flex-col overflow-hidden rounded-[var(--radius-card)] border border-line bg-white transition-[box-shadow,translate,border-color] duration-300 hover:-translate-y-0.5 hover:border-[#D2E6D8] hover:shadow-[var(--shadow-lift)] motion-reduce:hover:translate-y-0";

export function MosqueCardView({ mosque }: { mosque: MosqueCard }) {
  const t = useTranslations("Cards");
  const locale = useLocale();
  const name = localized(mosque.name, locale);
  const area =
    [localized(mosque.neighborhoodName, locale), localized(mosque.districtName, locale)].filter(Boolean).join(" · ") ||
    [localized(mosque.address, locale), localized(mosque.cityName, locale)].filter(Boolean).join(" · ");
  return (
    <article className={`${cardClass} relative`}>
      <div className="relative">
        <MosqueImage path={mosque.imagePath} name={name} className="aspect-[16/10]" />
        {mosque.verified ? (
          <span className="absolute top-3.5 start-3.5 inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1.5 text-[12.5px] font-bold text-primary-ink">
            <ShieldCheck className="size-3.5" aria-hidden="true" />
            {t("verified")}
          </span>
        ) : (
          <span className="absolute top-3.5 start-3.5 inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1.5 text-[12.5px] font-bold text-accent-ink">
            <CircleDashed className="size-3.5" aria-hidden="true" />
            {t("unverified")}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2.5 p-[22px]">
        <h3 className="text-[19px] font-extrabold">
          <Link href={`/mosques/${mosque.slug}`} className="after:absolute after:inset-0 group-hover:text-primary-ink">
            {name}
          </Link>
        </h3>
        {area && (
          <span className="inline-flex items-center gap-1.5 text-[14.5px] text-muted">
            <MapPin className="size-4" aria-hidden="true" />
            {area}
          </span>
        )}
        <span className="mt-auto inline-flex items-center gap-2 pt-2 text-[15px] font-bold text-primary-ink">
          {t("viewMosque")}
          <ArrowRight className="flip-rtl size-4" aria-hidden="true" />
        </span>
      </div>
    </article>
  );
}

export function GroupCardView({ group }: { group: GroupCard }) {
  const t = useTranslations("Cards");
  const locale = useLocale();
  return (
    <article className={`${cardClass} relative gap-4 p-6`}>
      <div className="flex items-start gap-3.5">
        <span className="inline-flex size-[52px] shrink-0 items-center justify-center rounded-[15px] bg-peach text-ink">
          <Users className="size-6" aria-hidden="true" />
        </span>
        <div className="flex min-w-0 flex-col gap-1">
          <h3 className="text-lg font-extrabold">
            <Link href={`/community/${group.slug}`} className="after:absolute after:inset-0 group-hover:text-primary-ink">
              {localized(group.name, locale)}
            </Link>
          </h3>
          {group.districtName && <span className="text-sm text-muted">{localized(group.districtName, locale)}</span>}
        </div>
      </div>
      {group.description && <p className="line-clamp-3 text-[15px] leading-relaxed text-muted">{localized(group.description, locale)}</p>}
      {group.mosqueName && (
        <div className="flex items-center gap-2.5 rounded-xl bg-[#F6FAF7] px-3.5 py-3 text-[14.5px] font-semibold">
          <Building2 className="size-[18px] text-primary-ink" aria-hidden="true" />
          {localized(group.mosqueName, locale)}
        </div>
      )}
      <span className="mt-auto inline-flex items-center gap-2 text-[13.5px] font-bold text-primary-ink">
        <span className="size-2 rounded-full bg-bright" aria-hidden="true" />
        {group.joinPolicy === "open" ? t("openToJoin") : t("joinOnRequest")}
      </span>
    </article>
  );
}

export function StoryCardView({ story, categories, featured = false }: { story: StoryCard; categories: Category[]; featured?: boolean }) {
  const t = useTranslations("Cards");
  const locale = useLocale();
  const title = localized(story.title, locale);
  const category = categories.find((c) => c.id === story.categoryId);
  return (
    <article className={`${cardClass} relative ${featured ? "md:grid md:grid-cols-2" : ""}`}>
      <MediaImage
        path={story.coverPath}
        alt={title}
        icon={BookOpen}
        warm
        className={featured ? "aspect-[16/10] md:aspect-auto md:min-h-[320px]" : "aspect-[16/10]"}
        sizes={featured ? "(max-width: 768px) 100vw, 50vw" : undefined}
      />
      <div className={`flex flex-col gap-2.5 ${featured ? "justify-center p-[clamp(24px,3.5vw,44px)]" : "p-[22px]"}`}>
        <div className="flex flex-wrap items-center gap-2.5 text-[13px]">
          {category && <span className="rounded-lg bg-mint px-2.5 py-1 font-bold text-primary-ink">{localized(category.name, locale)}</span>}
          {story.isFeatured && <span className="font-bold text-accent-ink">{t("featured")}</span>}
          {story.publishedAt && <span className="text-muted">{formatDate(story.publishedAt, locale)}</span>}
        </div>
        <h3 className={`font-extrabold leading-snug ${featured ? "tight text-[clamp(24px,2.6vw,34px)]" : "text-[19px]"}`}>
          <Link href={`/stories/${story.slug}`} className="after:absolute after:inset-0 group-hover:text-primary-ink">
            {title}
          </Link>
        </h3>
        {story.excerpt && <p className="line-clamp-3 text-[15.5px] leading-relaxed text-muted">{localized(story.excerpt, locale)}</p>}
        <span className="mt-auto inline-flex items-center gap-2 pt-1 text-[15px] font-bold text-primary-ink">
          {t("readStory")}
          <ArrowRight className="flip-rtl size-4" aria-hidden="true" />
        </span>
      </div>
    </article>
  );
}

export function EventRow({ event, categories }: { event: EventCard; categories: Category[] }) {
  const locale = useLocale();
  const { day, month } = formatDayMonth(event.startsAt, locale);
  const category = categories.find((c) => c.id === event.categoryId);
  const place = localized(event.locationText, locale) || localized(event.mosqueName, locale);
  return (
    <article className="flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-white p-4">
      <span className="flex size-[68px] shrink-0 flex-col items-center justify-center rounded-2xl bg-peach">
        <span className="text-[22px] leading-none font-extrabold">{day}</span>
        <span className="mt-1 text-xs font-bold text-muted">{month}</span>
      </span>
      <div className="flex min-w-0 flex-[1_1_220px] flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2 text-[13px]">
          {category && <span className="rounded-lg bg-mint px-2 py-0.5 font-bold text-primary-ink">{localized(category.name, locale)}</span>}
          <span className="inline-flex items-center gap-1 text-muted">
            <CalendarDays className="size-3.5" aria-hidden="true" />
            <span dir="ltr">{formatTime(event.startsAt, locale)}</span>
          </span>
        </div>
        <h3 className="text-[17px] font-extrabold">{localized(event.title, locale)}</h3>
        {place && (
          <span className="inline-flex items-center gap-1.5 text-sm text-muted">
            <MapPin className="size-3.5" aria-hidden="true" />
            {event.mosqueSlug ? (
              <Link href={`/mosques/${event.mosqueSlug}`} className="hover:text-primary-ink">
                {place}
              </Link>
            ) : (
              place
            )}
          </span>
        )}
      </div>
      {FEATURES.accounts && <InterestButton eventId={event.id} />}
    </article>
  );
}
