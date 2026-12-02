import { CalendarDays, Clock, MapPin } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { MosqueCardView } from "@/components/site/cards";
import { FajrTextCard } from "@/components/site/fajr-text";
import { PatternMark, SectionHeading } from "@/components/site/page-hero";
import { WhatsAppButton, WhatsAppCard } from "@/components/site/whatsapp-join";
import { AddToCalendar, CampaignCountdown } from "@/components/site/campaign-countdown";
import { FajrTime } from "@/components/site/fajr-time";
import { ShareButtons } from "@/components/site/share-buttons";
import {
  CAMPAIGN,
  CAMPAIGN_END,
  CAMPAIGN_ICS,
  CAMPAIGN_MOSQUES,
  CAMPAIGN_POSTERS,
  CAMPAIGN_START,
  campaignGoogleCalendarUrl,
} from "@/lib/content/campaign";
import { CITY_COORDS } from "@/lib/prayer";
import { HADITH, QURAN } from "@/lib/content/fajr-texts";
import { getMosquesBySlugs } from "@/lib/data/public";
import { localized } from "@/lib/i18n/localized";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Campaign");
  return {
    title: t("title"),
    description: t("lead"),
    openGraph: { title: t("title"), description: t("lead"), images: [{ url: "/og/rijal-al-fajr.jpg", width: 1200, height: 630 }] },
  };
}

export default async function CampaignPage() {
  const [t, locale] = await Promise.all([getTranslations("Campaign"), getLocale()]);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3010";
  const mosques = await getMosquesBySlugs(CAMPAIGN_MOSQUES.map((m) => m.slug));
  const notes = new Map(CAMPAIGN_MOSQUES.map((m) => [m.slug, m.note]));
  const verse = QURAN.find((q) => q.id === "dhariyat-17-18")!;
  const hadith = HADITH.find((h) => h.id === "dhimmah")!;

  return (
    <>
      {/* Hero */}
      <section className="scene relative bg-[linear-gradient(160deg,#0F5C2E_0%,#13261C_70%)] text-white">
        <PatternMark className="pointer-events-none absolute -top-40 -end-40 size-[560px] opacity-15" stroke="#E3F4E8" />
        <div className="rise relative mx-auto flex w-full max-w-[1200px] flex-col gap-6 px-4 py-[clamp(56px,8vw,96px)] sm:px-6">
          <span className="self-start rounded-full bg-white/10 px-3.5 py-1.5 text-sm font-bold tracking-wide text-[#FFD3A8]">{CAMPAIGN.branch}</span>
          <h1 className="tight text-[clamp(36px,5vw,62px)] leading-[1.08] font-extrabold">{localized(CAMPAIGN.title, locale)}</h1>
          <p className="max-w-[640px] text-[clamp(17px,1.5vw,20px)] leading-relaxed text-[#D6EBDD]">{localized(CAMPAIGN.theme, locale)}</p>
          <div className="flex flex-wrap gap-3">
            <span className="inline-flex min-h-12 items-center gap-2.5 rounded-2xl bg-white px-4 text-[15.5px] font-bold text-ink">
              <CalendarDays className="size-5 text-primary-ink" aria-hidden="true" />
              {t("date")}
            </span>
            <span className="inline-flex min-h-12 items-center gap-2.5 rounded-2xl bg-white/10 px-4 text-[15.5px] font-bold">
              <Clock className="size-5 text-[#FFD3A8]" aria-hidden="true" />
              {t("time")}
            </span>
            <FajrTime lat={CITY_COORDS.hargeisa.lat} lng={CITY_COORDS.hargeisa.lng} place={t("hargeisa")} date={CAMPAIGN.date} tone="dark" />
          </div>
          <CampaignCountdown start={CAMPAIGN_START} end={CAMPAIGN_END} />
          <div className="flex flex-wrap gap-3">
            <a href="#mosques" className="inline-flex min-h-12 items-center gap-2 rounded-[var(--radius-field)] bg-accent px-[22px] font-bold text-ink hover:bg-accent-hover">
              <MapPin className="size-5" aria-hidden="true" />
              {t("findYourMosque")}
            </a>
            <WhatsAppButton />
          </div>
          <AddToCalendar ics={CAMPAIGN_ICS} google={campaignGoogleCalendarUrl(siteUrl, locale)} />
        </div>
      </section>

      {/* Share */}
      <section className="mx-auto w-full max-w-[1200px] px-4 pt-8 sm:px-6">
        <div className="rounded-2xl border border-line bg-white px-5 py-4">
          <ShareButtons title={t("shareText")} />
        </div>
      </section>

      {/* Why */}
      <section className="mx-auto grid w-full max-w-[1200px] items-start gap-6 px-4 py-[clamp(56px,7vw,88px)] sm:px-6 lg:grid-cols-2">
        <div className="flex flex-col gap-5">
          <SectionHeading eyebrow={t("whyEyebrow")} title={t("whyTitle")} />
          <p className="text-[18px] leading-[1.9] text-[#3E5146]">{localized(CAMPAIGN.intro, locale)}</p>
          <p className="rounded-2xl border border-[#BFE0C9] bg-mint px-5 py-4 text-[16px] leading-relaxed font-semibold text-primary-deep">
            {localized(CAMPAIGN.glad, locale)}
          </p>
        </div>
        <div className="reveal-grid grid gap-5">
          <FajrTextCard text={verse} locale={locale} />
          <FajrTextCard text={hadith} locale={locale} />
        </div>
      </section>

      {/* Mosques */}
      <section id="mosques" aria-labelledby="mosques-title" className="scroll-mt-4 bg-soft">
        <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-8 px-4 py-[clamp(56px,7vw,88px)] sm:px-6">
          <SectionHeading eyebrow={t("mosquesEyebrow")} title={t("mosquesTitle", { n: mosques.length })} lead={t("mosquesLead")} tone="white" id="mosques-title" />
          <div className="reveal-grid grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {mosques.map((m) => {
              const note = notes.get(m.slug);
              return (
                <div key={m.id} className="flex flex-col gap-2">
                  <MosqueCardView mosque={m} />
                  {note && (
                    <p className="flex items-center gap-2 px-1 text-[14px] font-bold text-primary-ink">
                      <Clock className="size-4 shrink-0" aria-hidden="true" />
                      {localized(note, locale)}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* WhatsApp */}
      <section className="mx-auto w-full max-w-[1200px] px-4 pt-[clamp(56px,7vw,88px)] sm:px-6">
        <WhatsAppCard />
      </section>

      {/* Dua */}
      <section className="mx-auto w-full max-w-[1200px] px-4 py-[clamp(48px,6vw,72px)] sm:px-6">
        <figure className="reveal scene relative rounded-[28px] bg-primary-deep p-[clamp(28px,5vw,56px)] text-center text-white">
          <PatternMark className="pointer-events-none absolute -bottom-40 -start-28 size-[420px] opacity-20" stroke="#FFEBD6" />
          <figcaption className="relative mb-4 text-sm font-bold text-[#FFD3A8]">{t("duaTitle")}</figcaption>
          <blockquote lang="ar" dir="rtl" className="relative mx-auto max-w-[860px] font-naskh text-[clamp(22px,2.4vw,30px)] leading-[2]">
            {CAMPAIGN.dua.ar}
          </blockquote>
          {locale !== "ar" && <p className="relative mx-auto mt-4 max-w-[720px] text-[16px] leading-relaxed text-[#D6EBDD] italic">{CAMPAIGN.dua.en}</p>}
        </figure>
      </section>

      {/* Posters */}
      <section aria-labelledby="posters-title" className="bg-soft">
        <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-8 px-4 py-[clamp(56px,7vw,88px)] sm:px-6">
          <SectionHeading eyebrow={t("postersEyebrow")} title={t("postersTitle")} tone="white" id="posters-title" />
          <ul className="reveal-grid columns-1 gap-5 sm:columns-2 lg:columns-3 [&>li]:mb-5 [&>li]:break-inside-avoid">
            {CAMPAIGN_POSTERS.map((p) => (
              <li key={p.file}>
                <a
                  href={`/campaign/posters/${p.file}.webp`}
                  target="_blank"
                  rel="noopener"
                  className="group block overflow-hidden rounded-[var(--radius-card)] border border-line bg-white transition-shadow duration-300 hover:shadow-[var(--shadow-lift)]"
                >
                  <Image
                    src={`/campaign/posters/${p.file}.webp`}
                    alt={localized(p.alt, locale)}
                    width={p.width}
                    height={p.height}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 380px"
                    className="h-auto w-full transition-[scale] duration-700 ease-out group-hover:scale-[1.03] motion-reduce:group-hover:scale-100"
                  />
                </a>
              </li>
            ))}
          </ul>
          <p className="text-[14.5px] text-muted">
            {t("partners")}: {CAMPAIGN.partners.map((p) => localized(p, locale)).join(" · ")}
          </p>
        </div>
      </section>
    </>
  );
}
