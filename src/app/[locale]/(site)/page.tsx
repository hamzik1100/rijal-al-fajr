import { ArrowRight, BookOpen, Building2, CalendarDays, Check, MapPin, Navigation, Search, ShieldCheck, Sunrise, Users } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { EventRow, GroupCardView, MosqueCardView, StoryCardView } from "@/components/site/cards";
import { EmptyState } from "@/components/site/empty-state";
import { FajrTextCard } from "@/components/site/fajr-text";
import { WhatsAppButton } from "@/components/site/whatsapp-join";
import { CampaignCountdown } from "@/components/site/campaign-countdown";
import { FajrTime } from "@/components/site/fajr-time";
import { HeritageStoryCard } from "@/components/site/heritage-story";
import { PatternMark, SectionHeading } from "@/components/site/page-hero";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import {
  getAllCitiesForExpansion,
  getMosqueCities,
  getEventCategories,
  getLatestMosques,
  getStoryCategories,
  listEvents,
  listGroups,
  listStories,
} from "@/lib/data/public";
import { CAMPAIGN_END, CAMPAIGN_MOSQUES, CAMPAIGN_START } from "@/lib/content/campaign";
import { CITY_COORDS } from "@/lib/prayer";
import { HADITH, QURAN } from "@/lib/content/fajr-texts";
import { HERITAGE_STORIES, STORY_ERAS } from "@/lib/content/heritage-stories";
import { FEATURES } from "@/lib/features";
import { localized } from "@/lib/i18n/localized";
import { cn } from "@/lib/utils";

/** The first story of each section on /stories, so the home page shows the range. */
const HERITAGE_HOME = STORY_ERAS.flatMap((era) => HERITAGE_STORIES.find((s) => s.era === era) ?? []);

export default async function HomePage() {
  const [t, tc, locale] = await Promise.all([getTranslations("Home"), getTranslations("Campaign"), getLocale()]);
  const [mosques, groups, stories, storyCategories, events, eventCategories, cities, towns] = await Promise.all([
    getLatestMosques(4),
    FEATURES.community ? listGroups({ limit: 3 }) : { items: [], total: 0 },
    listStories({ limit: 3 }),
    getStoryCategories(),
    FEATURES.events ? listEvents({ limit: 3 }) : { items: [], total: 0 },
    getEventCategories(),
    getAllCitiesForExpansion(),
    getMosqueCities(),
  ]);
  // Our mosques' own stories come first; sourced stories fill the rest of the row.
  const heritageStories = HERITAGE_HOME.slice(0, Math.max(0, 3 - stories.items.length));
  const revelation = [QURAN[1], HADITH[1], HADITH[2]];

  const assurances = [t("assurances.location"), t("assurances.tracking"), t("assurances.voluntary")];
  // With groups/events switched off the home page is about one thing: finding your mosque.
  const pillars = [
    { key: "mosques", icon: MapPin, href: "/mosques", tint: "bg-mint text-primary-ink" },
    FEATURES.community
      ? { key: "community", icon: Users, href: "/community", tint: "bg-peach text-[#B4600F]" }
      : { key: "stories", icon: BookOpen, href: "/stories", tint: "bg-peach text-[#B4600F]" },
    FEATURES.events
      ? { key: "learn", icon: BookOpen, href: "/events", tint: "bg-mint text-primary-ink" }
      : { key: "fajr", icon: Sunrise, href: "/fajr", tint: "bg-mint text-primary-ink" },
  ] as const;
  const steps = ["find", "choose", FEATURES.community || FEATURES.events ? "connect" : "visit"] as const;
  const arrow = <ArrowRight className="flip-rtl size-4" aria-hidden="true" />;

  return (
    <>
      {/* Hero — dawn: find your mosque. grid-cols-1 lets the column shrink to the phone; without it the search box sets its width and the section cuts it off. */}
      <section className="scene relative bg-[linear-gradient(180deg,#E3F4E8_0%,#F7FBF8_46%,#FFF1E2_78%,#FFEBD6_100%)]">
        <PatternMark className="pointer-events-none absolute -top-36 -end-36 size-[560px] opacity-30" />
        <div className="dawn-veil pointer-events-none absolute inset-0" aria-hidden="true" />
        <Skyline />
        <div className="relative mx-auto grid w-full max-w-[1200px] grid-cols-1 items-center gap-12 px-4 pt-16 pb-[180px] sm:px-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:pt-20">
          <div className="rise flex flex-col gap-6">
            <span className="inline-flex items-center gap-2.5 self-start rounded-full border border-line-2 bg-white py-2 ps-2.5 pe-3.5 text-sm font-semibold">
              <span className="dawn-dot size-2 rounded-full bg-bright shadow-[0_0_0_4px_rgb(34_160_75/0.18)]" />
              {t("eyebrow")}
            </span>
            <h1 className="tight text-[clamp(36px,4.8vw,60px)] leading-[1.08] font-extrabold">
              {t("titleA")} <span className="text-primary">{t("titleB")}</span>
            </h1>
            <p className="max-w-[540px] text-[clamp(16.5px,1.3vw,18.5px)] leading-relaxed text-[#3E5146]">{t("heroLead")}</p>

            <FajrTime lat={CITY_COORDS.hargeisa.lat} lng={CITY_COORDS.hargeisa.lng} place={tc("hargeisa")} className="self-start" />

            {/* Search: a plain GET form, works without JavaScript */}
            <form
              action={`/${locale}/mosques`}
              method="get"
              role="search"
              className="flex flex-col gap-3 rounded-[22px] border border-line bg-white/95 p-4 shadow-[0_18px_40px_rgb(19_38_28/0.08)] backdrop-blur sm:p-5"
            >
              <div className={cn("grid grid-cols-1 gap-3", towns.length > 1 && "sm:grid-cols-2")}>
                <label className="flex flex-col gap-1.5 text-[13px] font-bold text-muted">
                  {t("searchLabel")}
                  <input
                    name="q"
                    type="search"
                    placeholder={t("searchPlaceholder")}
                    className="min-h-12 rounded-[var(--radius-field)] border border-line-2 bg-white px-3.5 text-base font-normal text-ink focus:border-primary focus:outline-none"
                  />
                </label>
                {towns.length > 1 && (
                  <label className="flex flex-col gap-1.5 text-[13px] font-bold text-muted">
                    {t("cityLabel")}
                    <select
                      name="city"
                      defaultValue=""
                      className="min-h-12 rounded-[var(--radius-field)] border border-line-2 bg-white px-3 text-base font-normal text-ink focus:border-primary focus:outline-none"
                    >
                      <option value="">{t("allCities")}</option>
                      {towns.map((c) => (
                        <option key={c.id} value={c.slug}>
                          {localized(c.name, locale)} ({c.count})
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>
              <button type="submit" className={cn(buttonVariants({ size: "lg" }), "w-full")}>
                <Search className="size-5" aria-hidden="true" />
                {t("findMosque")}
              </button>
            </form>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
              <Link href="/mosques#map" className="inline-flex min-h-11 items-center gap-2 text-[15px] font-bold text-primary-ink hover:text-primary-hover">
                <Navigation className="size-4" aria-hidden="true" />
                {t("useLocation")}
              </Link>
            </div>
            <ul className="flex flex-wrap gap-x-6 gap-y-2.5">
              {assurances.map((a) => (
                <li key={a} className="inline-flex items-center gap-2 text-[14px] font-semibold text-ink-2">
                  <span className="inline-flex size-[22px] items-center justify-center rounded-full border border-[#CFE3D5] bg-white">
                    <Check className="size-3.5 text-primary-ink" strokeWidth={3} aria-hidden="true" />
                  </span>
                  {a}
                </li>
              ))}
            </ul>
          </div>

          {/* Real mosques preview (decorative map + live list) */}
          <div className="rise relative mx-auto w-full max-w-[520px]">
            <MiniMap />
            <div className="relative -mt-20 ms-auto w-[90%] rounded-[22px] border border-line bg-white p-4 shadow-[0_24px_48px_rgb(19_38_28/0.14)] sm:p-5">
              <div className="mb-2 flex items-center justify-between gap-3">
                <strong className="text-[16px] font-extrabold">{t("previewTitle")}</strong>
                <span className="rounded-full bg-mint px-2.5 py-1 text-[12px] font-bold text-primary-ink">{t("previewBadge")}</span>
              </div>
              {mosques.length ? (
                <ul className="flex flex-col gap-1">
                  {mosques.map((m) => (
                    <li key={m.id}>
                      <Link
                        href={`/mosques/${m.slug}`}
                        className="flex items-center gap-3 rounded-[14px] border border-transparent px-2.5 py-2.5 transition-colors hover:border-[#D2E6D8] hover:bg-[#F6FBF7]"
                      >
                        <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-[11px] bg-mint text-primary-ink">
                          <Building2 className="size-5" aria-hidden="true" />
                        </span>
                        <span className="flex min-w-0 flex-1 flex-col">
                          <span className="truncate text-[15px] font-bold">{localized(m.name, locale)}</span>
                          <span className="truncate text-[12.5px] text-muted">
                            {[localized(m.neighborhoodName, locale), localized(m.districtName, locale)].filter(Boolean).join(" · ") || [localized(m.address, locale), localized(m.cityName, locale)].filter(Boolean).join(" · ")}
                          </span>
                        </span>
                        <ArrowRight className="flip-rtl size-4 shrink-0 text-primary-ink" aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-[14px] text-muted">{t("mosquesEmpty")}</p>
              )}
              <Link href="/mosques" className="mt-1 inline-flex min-h-11 items-center gap-2 text-[14px] font-bold text-primary-ink">
                {t("allMosques")}
                {arrow}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Campaign banner */}
      <section className="mx-auto w-full max-w-[1200px] px-4 pt-10 sm:px-6">
        <div className="reveal scene relative flex flex-wrap items-center justify-between gap-5 rounded-[26px] bg-[linear-gradient(135deg,#0F5C2E_0%,#13261C_100%)] p-[clamp(20px,3vw,32px)] text-white">
          <PatternMark className="pointer-events-none absolute -top-32 -end-24 size-[360px] opacity-15" stroke="#E3F4E8" />
          <div className="relative flex max-w-[640px] flex-col gap-2">
            <span className="self-start rounded-full bg-white/10 px-3 py-1 text-[13px] font-bold text-[#FFD3A8]">{tc("bannerEyebrow")}</span>
            <h2 className="tight text-[clamp(22px,2.6vw,30px)] font-extrabold">{tc("bannerTitle")}</h2>
            <p className="text-[15.5px] leading-relaxed text-[#D6EBDD]">{tc("bannerBody", { n: CAMPAIGN_MOSQUES.length })}</p>
            <div className="mt-2">
              <CampaignCountdown start={CAMPAIGN_START} end={CAMPAIGN_END} />
            </div>
          </div>
          <div className="relative flex flex-wrap gap-2.5">
            <Link href="/campaign" className={buttonVariants({ variant: "white" })}>
              {tc("details")}
              {arrow}
            </Link>
            <WhatsAppButton />
          </div>
        </div>
      </section>

      {/* Hadith */}
      <section className="border-y border-[#FBDDBD] bg-peach">
        <div className="reveal mx-auto flex w-full max-w-[1200px] flex-wrap items-center justify-center gap-x-10 gap-y-4 px-4 py-9 text-center sm:px-6">
          <span lang="ar" dir="rtl" className="font-naskh text-[clamp(24px,2.6vw,32px)] font-bold">
            مَن صلّى الصبحَ فهو في ذِمّةِ الله
          </span>
          {locale !== "ar" && (
            <span className="flex flex-col items-center gap-1">
              <span className="text-[17px] font-semibold text-[#3B2A16] italic">{t("hadith")}</span>
              <span className="text-[13.5px] font-bold text-accent-ink">{t("hadithSource")}</span>
            </span>
          )}
          {locale === "ar" && <span className="text-[13.5px] font-bold text-accent-ink">{t("hadithSource")}</span>}
        </div>
      </section>

      {/* About + pillars */}
      <section className="mx-auto flex w-full max-w-[1200px] flex-col gap-14 px-4 py-[clamp(64px,8vw,104px)] sm:px-6">
        <div className="reveal grid gap-10 lg:grid-cols-2">
          <div className="flex flex-col gap-4">
            <span className="self-start rounded-full bg-mint px-3 py-1.5 text-[13.5px] font-bold text-primary-ink">{t("aboutEyebrow")}</span>
            <h2 className="tight text-[clamp(28px,3.4vw,44px)] leading-[1.12] font-extrabold">{t("aboutTitle")}</h2>
          </div>
          <div className="flex flex-col gap-5">
            <p className="text-lg leading-relaxed text-[#3E5146]">{t("aboutBody")}</p>
            <p className="flex items-center gap-3.5 rounded-2xl border border-[#FBDDBD] bg-[#FFF7EE] px-4 py-4 text-[15px] font-semibold text-[#5A3409]">
              <ShieldCheck className="size-6 shrink-0 text-[#B4600F]" aria-hidden="true" />
              {t("promise")}
            </p>
            <Link href="/about" className="inline-flex min-h-11 items-center gap-2 self-start font-bold text-primary-ink">
              {t("readPrinciples")}
              {arrow}
            </Link>
          </div>
        </div>
        <div className="reveal-grid grid gap-6 md:grid-cols-3">
          {pillars.map(({ key, icon: Icon, href, tint }) => (
            <Link
              key={key}
              href={href}
              className="group flex flex-col gap-3.5 rounded-[var(--radius-card)] border border-line bg-white p-7 transition-[box-shadow,translate] duration-300 hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)] motion-reduce:hover:translate-y-0"
            >
              <span className={cn("inline-flex size-[52px] items-center justify-center rounded-[15px] transition-[scale] duration-300 group-hover:scale-110 motion-reduce:group-hover:scale-100", tint)}>
                <Icon className="size-6" aria-hidden="true" />
              </span>
              <h3 className="text-xl font-extrabold">{t(`pillars.${key}.title`)}</h3>
              <p className="leading-relaxed text-muted">{t(`pillars.${key}.body`)}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* From the light of revelation */}
      <section className="bg-soft">
        <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-8 px-4 py-[clamp(64px,8vw,104px)] sm:px-6">
          <SectionHeading
            eyebrow={t("revelationEyebrow")}
            title={t("revelationTitle")}
            tone="white"
            action={
              <Link href="/fajr" className={buttonVariants({ variant: "ghost" })}>
                {t("revelationAll")}
                {arrow}
              </Link>
            }
          />
          <div className="reveal-grid grid gap-5 lg:grid-cols-2">
            {revelation.map((x, i) => (
              <FajrTextCard key={x.id} text={x} locale={locale} className={i === 0 ? "lg:col-span-2" : undefined} size={i === 0 ? "lg" : "md"} />
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="scene relative bg-ink text-white">
        <PatternMark className="pointer-events-none absolute -bottom-56 -end-32 size-[520px] opacity-10" stroke="#E3F4E8" />
        <div className="relative mx-auto flex w-full max-w-[1200px] flex-col gap-12 px-4 py-[clamp(64px,8vw,104px)] sm:px-6">
          <SectionHeading eyebrow={t("howEyebrow")} title={t("howTitle")} tone="dark" />
          <ol className="reveal-grid grid gap-6 md:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s} className="flex flex-col gap-3.5 rounded-[var(--radius-card)] border border-white/10 bg-white/5 p-7">
                <span className="inline-flex size-11 items-center justify-center rounded-xl bg-accent text-lg font-extrabold text-ink">{i + 1}</span>
                <h3 className="text-[21px] font-extrabold">{t(`steps.${s}.title`)}</h3>
                <p className="leading-relaxed text-[#C9D6CE]">{t(`steps.${s}.body`)}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Mosques */}
      <section className="mx-auto flex w-full max-w-[1200px] flex-col gap-8 px-4 py-[clamp(64px,8vw,104px)] sm:px-6">
        <SectionHeading
          eyebrow={t("mosquesEyebrow")}
          title={t("mosquesTitle")}
          action={
            <Link href="/mosques" className={buttonVariants({ variant: "ghost" })}>
              {t("allMosques")}
              {arrow}
            </Link>
          }
        />
        {mosques.length ? (
          <div className="reveal-grid grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {mosques.slice(0, 3).map((m) => (
              <MosqueCardView key={m.id} mosque={m} />
            ))}
          </div>
        ) : (
          <EmptyState icon={Building2} title={t("mosquesTitle")} body={t("mosquesEmpty")} />
        )}
      </section>

      {/* Communities */}
      {FEATURES.community && (
      <section className="bg-soft">
        <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-10 px-4 py-[clamp(64px,8vw,104px)] sm:px-6">
          <SectionHeading
            eyebrow={t("communityEyebrow")}
            title={t("communityTitle")}
            tone="white"
            action={
              <Link href="/community" className={buttonVariants({ variant: "ghost" })}>
                {t("allGroups")}
              </Link>
            }
          />
          {groups.items.length ? (
            <div className="reveal-grid grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {groups.items.map((g) => (
                <GroupCardView key={g.id} group={g} />
              ))}
            </div>
          ) : (
            <EmptyState icon={Users} title={t("communityTitle")} body={t("communityEmpty")} />
          )}
        </div>
      </section>
      )}

      {/* Stories + events */}
      <section className="mx-auto flex w-full max-w-[1200px] flex-col gap-10 px-4 py-[clamp(64px,8vw,104px)] sm:px-6">
        <SectionHeading
          eyebrow={t("storiesEyebrow")}
          title={t("storiesTitle")}
          tone="peach"
          action={
            <Link href="/stories" className={buttonVariants({ variant: "ghost" })}>
              {t("allStories")}
            </Link>
          }
        />
        <div className="reveal-grid grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {stories.items.map((s) => (
            <StoryCardView key={s.id} story={s} categories={storyCategories} />
          ))}
          {heritageStories.map((s) => (
            <HeritageStoryCard key={s.slug} story={s} />
          ))}
        </div>

        {FEATURES.events && (
        <div className="flex flex-col gap-5 rounded-[var(--radius-card)] border border-line bg-white p-[clamp(20px,3vw,32px)]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-col gap-1">
              <span className="text-[13.5px] font-bold text-primary-ink">{t("eventsEyebrow")}</span>
              <h2 className="tight text-[clamp(24px,2.6vw,32px)] font-extrabold">{t("eventsTitle")}</h2>
            </div>
            <Link href="/events" className="inline-flex min-h-11 items-center gap-2 font-bold text-primary-ink">
              {t("allEvents")}
              {arrow}
            </Link>
          </div>
          {events.items.length ? (
            <div className="flex flex-col gap-3">
              {events.items.map((e) => (
                <EventRow key={e.id} event={e} categories={eventCategories} />
              ))}
            </div>
          ) : (
            <p className="flex items-center gap-2 text-muted">
              <CalendarDays className="size-5" aria-hidden="true" />
              {t("eventsEmpty")}
            </p>
          )}
        </div>
        )}
      </section>

      {/* Cities */}
      <section className="bg-soft">
        <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-9 px-4 py-[clamp(64px,8vw,104px)] sm:px-6">
          <SectionHeading eyebrow={t("citiesEyebrow")} title={t("citiesTitle")} tone="white" />
          <ul className="reveal-grid grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            {cities.map((c) => {
              const count = towns.find((town) => town.slug === c.slug)?.count ?? 0;
              const body = (
                <>
                  <Building2 className="size-6" aria-hidden="true" />
                  <span className="text-lg font-extrabold">{localized(c.name, locale)}</span>
                  {count > 0 && <span className={cn("text-sm font-semibold", c.isActive ? "text-white/85" : "text-muted")}>{t("mosqueCount", { count })}</span>}
                  <span
                    className={cn(
                      "mt-auto self-start rounded-full px-2.5 py-1 text-[12.5px] font-bold",
                      c.isActive ? "bg-accent text-ink" : count > 0 ? "bg-mint text-primary-ink" : "bg-[#F1F6F2] text-muted",
                    )}
                  >
                    {c.isActive ? t("live") : count > 0 ? t("onMap") : t("soon")}
                  </span>
                </>
              );
              const box = cn(
                "flex h-full flex-col gap-2.5 rounded-[18px] p-5",
                c.isActive ? "bg-primary-ink text-white shadow-[0_12px_28px_rgb(23_138_67/0.25)]" : "border border-line bg-white",
              );
              return (
                <li key={c.slug}>
                  {count > 0 ? (
                    <Link
                      href={`/mosques?city=${c.slug}`}
                      className={cn(box, "transition-[box-shadow,translate] duration-300 hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)] motion-reduce:hover:translate-y-0")}
                    >
                      {body}
                    </Link>
                  ) : (
                    <div className={box}>{body}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Join */}
      <section className="mx-auto w-full max-w-[1200px] px-4 py-[clamp(64px,8vw,104px)] sm:px-6">
        <div className="reveal scene relative flex flex-col items-center gap-5 rounded-[32px] bg-primary-deep p-[clamp(36px,6vw,72px)] text-center text-white">
          <PatternMark className="pointer-events-none absolute -bottom-44 -start-28 size-[420px] opacity-20" stroke="#E3F4E8" />
          <span className="relative text-sm font-bold text-[#FFD3A8]">{t("joinEyebrow")}</span>
          <h2 className="tight relative max-w-[760px] text-[clamp(30px,4vw,50px)] leading-[1.12] font-extrabold">{FEATURES.community ? t("joinTitle") : t("ctaTitle")}</h2>
          <p className="relative max-w-[560px] text-lg leading-relaxed text-[#D6EBDD]">{FEATURES.community ? t("joinBody") : t("ctaBody")}</p>
          <div className="relative mt-1 flex flex-wrap justify-center gap-3">
            <Link href="/mosques" className={buttonVariants({ variant: "white", size: "lg" })}>
              {t("findMosque")}
            </Link>
            <Link href="/contact" className={buttonVariants({ variant: "outlineWhite", size: "lg" })}>
              {t("contactCta")}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

/** Stylised map with mosque pins (decorative; the real map is on /mosques). */
function MiniMap() {
  return (
    <svg aria-hidden="true" viewBox="0 0 480 300" className="w-full rounded-[26px] border border-line bg-[#EEF7F1] shadow-[0_18px_40px_rgb(19_38_28/0.08)]">
      <g fill="none" stroke="#FFFFFF" strokeWidth="14" strokeLinecap="round">
        <path d="M-10 210 C 90 170, 160 230, 260 190 S 420 120, 500 150" />
        <path d="M120 -10 C 140 80, 110 160, 150 310" />
        <path d="M330 -10 C 300 90, 360 170, 330 310" />
      </g>
      <path d="M-10 250 C 80 230, 170 270, 270 240 S 430 210, 500 230 L 500 310 L -10 310 Z" fill="#F7D9B5" opacity="0.55" />
      <g fill="#D7EBDD">
        <rect x="30" y="40" width="70" height="46" rx="8" />
        <rect x="190" y="30" width="90" height="54" rx="8" />
        <rect x="380" y="50" width="70" height="60" rx="8" />
        <rect x="40" y="120" width="60" height="40" rx="8" />
        <rect x="380" y="200" width="80" height="40" rx="8" />
      </g>
      <circle className="map-area" cx="245" cy="150" r="62" fill="#22A04B" opacity="0.08" stroke="#22A04B" strokeDasharray="5 6" strokeOpacity="0.5" />
      <circle cx="245" cy="150" r="9" fill="#F28C28" stroke="#FFFFFF" strokeWidth="4" />
      <g fill="#178A43" stroke="#FFFFFF" strokeWidth="3">
        {[
          [200, 112],
          [300, 92],
          [150, 170],
        ].map(([x, y]) => (
          <g key={x} className="map-pin">
            <path d={`M${x} ${y} a14 14 0 1 1 28 0 c0 12 -14 26 -14 26 s-14 -14 -14 -26z`} />
            <circle cx={x + 14} cy={y} r="5" fill="#FFFFFF" stroke="none" />
          </g>
        ))}
      </g>
    </svg>
  );
}

/** Rising sun behind a mosque skyline (decorative). */
function Skyline() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 220"
      preserveAspectRatio="xMidYMax slice"
      className="pointer-events-none absolute inset-x-0 bottom-0 h-[220px] w-full"
    >
      <defs>
        <radialGradient id="sun" cx="50%" cy="100%" r="60%">
          <stop offset="0%" stopColor="#F28C28" stopOpacity="0.55" />
          <stop offset="55%" stopColor="#F28C28" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#F28C28" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse className="dawn-glow" cx="720" cy="220" rx="520" ry="200" fill="url(#sun)" />
      <circle className="dawn-sun" cx="720" cy="214" r="62" fill="#F7A85C" opacity="0.65" />
      <g fill="#CFE6D7">
        <rect x="0" y="196" width="1440" height="24" />
        <rect x="70" y="156" width="170" height="44" />
        <path d="M105 156a50 50 0 0 1 100 0z" />
        <rect x="52" y="96" width="14" height="104" />
        <path d="M52 96l7-18 7 18z" />
        <rect x="300" y="170" width="110" height="30" />
        <path d="M322 170a33 33 0 0 1 66 0z" />
        <rect x="470" y="150" width="70" height="50" />
        <rect x="560" y="164" width="90" height="36" />
        <rect x="830" y="164" width="90" height="36" />
        <rect x="930" y="138" width="230" height="62" />
        <path d="M975 138a70 70 0 0 1 140 0z" />
        <rect x="905" y="64" width="16" height="136" />
        <path d="M905 64l8-22 8 22z" />
        <rect x="1170" y="64" width="16" height="136" />
        <path d="M1170 64l8-22 8 22z" />
        <rect x="1240" y="168" width="120" height="32" />
        <path d="M1265 168a35 35 0 0 1 70 0z" />
      </g>
    </svg>
  );
}
