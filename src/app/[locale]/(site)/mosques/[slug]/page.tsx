import { Building2, Check, CheckCircle2, CircleDashed, ExternalLink, Mail, MapPin, Megaphone, Navigation, Phone, ShieldCheck, User } from "lucide-react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ChooseMosqueButton } from "@/components/account/member-actions";
import { EventRow, GroupCardView } from "@/components/site/cards";
import { MediaImage } from "@/components/site/media-image";
import { MosqueImage } from "@/components/site/mosque-image";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { getEventCategories, getMosque } from "@/lib/data/public";
import { formatDate } from "@/lib/format";
import { FEATURES } from "@/lib/features";
import { ChooseMosqueForm } from "./choose-form";
import { FajrTime } from "@/components/site/fajr-time";
import { ShareButtons } from "@/components/site/share-buttons";
import { CITY_COORDS } from "@/lib/prayer";
import { localized, toParagraphs } from "@/lib/i18n/localized";
import { publicMediaUrl } from "@/lib/supabase/public";

type Params = Promise<{ locale: string; slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug, locale } = await params;
  const mosque = await getMosque(slug);
  if (!mosque) return {};
  const image = publicMediaUrl(mosque.imagePath);
  return {
    title: localized(mosque.name, locale),
    description: localized(mosque.description, locale).slice(0, 160) || undefined,
    // The JPG first: every app can show it; the mosque photo follows when there is one.
    openGraph: { images: [{ url: "/og/rijal-al-fajr.jpg", width: 1200, height: 630 }, ...(image ? [image] : [])] },
  };
}

const FACILITY_KEYS = ["wudu", "women_area", "step_free", "quran_classes", "library", "parking"] as const;

export default function MosquePage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<div aria-busy="true" className="mx-auto h-[60vh] w-full max-w-[1200px] animate-pulse px-4" />}>
      {params.then(({ slug }) => (
        <MosqueProfile slug={slug} />
      ))}
    </Suspense>
  );
}

async function MosqueProfile({ slug }: { slug: string }) {
  const [mosque, t, tNav, tCards, locale, eventCategories] = await Promise.all([
    getMosque(slug),
    getTranslations("MosqueDetail"),
    getTranslations("Nav"),
    getTranslations("Cards"),
    getLocale(),
    getEventCategories(),
  ]);
  if (!mosque) notFound();

  const name = localized(mosque.name, locale);
  const district = localized(mosque.districtName, locale);
  const hood = localized(mosque.neighborhoodName, locale);
  const city = localized(mosque.cityName, locale);
  const description = toParagraphs(localized(mosque.description, locale));
  const confirmedFacilities = FACILITY_KEYS.filter((k) => mosque.facilities[k]);
  const hasPoint = mosque.lat != null && mosque.lng != null;
  const mapsUrl = hasPoint
    ? `https://www.openstreetmap.org/?mlat=${mosque.lat}&mlon=${mosque.lng}#map=18/${mosque.lat}/${mosque.lng}`
    : null;
  // Directions open in the visitor’s own maps app; their location never reaches us.
  const directionsUrl = hasPoint ? `https://www.google.com/maps/dir/?api=1&destination=${mosque.lat},${mosque.lng}` : null;

  const placeJsonLd = {
    "@context": "https://schema.org",
    "@type": "Mosque",
    name,
    address: { "@type": "PostalAddress", addressLocality: city, ...(district ? { addressRegion: district } : {}) },
    ...(mosque.lat != null && mosque.lng != null ? { geo: { "@type": "GeoCoordinates", latitude: mosque.lat, longitude: mosque.lng } } : {}),
  };

  return (
    <article className="mx-auto flex w-full max-w-[1200px] flex-col gap-8 px-4 pt-7 pb-[clamp(64px,8vw,104px)] sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(placeJsonLd).replace(/</g, "\\u003c") }} />
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm font-semibold text-muted">
        <Link href="/" className="hover:text-primary-ink">{tNav("home")}</Link>
        <span aria-hidden="true">/</span>
        <Link href="/mosques" className="hover:text-primary-ink">{tNav("mosques")}</Link>
        <span aria-hidden="true">/</span>
        <span className="text-ink">{name}</span>
      </nav>

      {/* Gallery */}
      <div className="grid gap-3 md:grid-cols-3">
        <MosqueImage
          path={mosque.imagePath}
          name={name}
          className={mosque.imagePath ? "min-h-[280px] rounded-3xl md:col-span-2 md:min-h-[360px]" : "min-h-[220px] rounded-3xl md:col-span-3 md:min-h-[300px]"}
          sizes="(max-width: 768px) 100vw, 66vw"
          priority
        />
        {mosque.images.length > 0 && (
          <div className="grid gap-3" aria-label={t("gallery")}>
            {mosque.images.slice(0, 2).map((img) => (
              <MediaImage key={img.path} path={img.path} alt={localized(img.alt, locale) || name} icon={Building2} className="min-h-[170px] rounded-3xl" />
            ))}
          </div>
        )}
      </div>

      {/* Title */}
      <header className="flex flex-wrap items-start justify-between gap-5">
        <div className="flex flex-col gap-2.5">
          {mosque.verified ? (
            <span className="inline-flex items-center gap-1.5 self-start rounded-lg bg-mint px-2.5 py-1 text-[13px] font-bold text-primary-ink">
              <ShieldCheck className="size-4" aria-hidden="true" />
              {tCards("verified")}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 self-start rounded-lg bg-peach px-2.5 py-1 text-[13px] font-bold text-accent-ink">
              <CircleDashed className="size-4" aria-hidden="true" />
              {tCards("unverified")}
            </span>
          )}
          <h1 className="tight text-[clamp(32px,4vw,48px)] leading-tight font-extrabold">{name}</h1>
          <span className="inline-flex items-center gap-2 text-base text-muted">
            <MapPin className="size-[18px]" aria-hidden="true" />
            {[hood, district].filter(Boolean).join(" · ") || [localized(mosque.address, locale), city].filter(Boolean).join(" · ")}
          </span>
          <FajrTime
            lat={mosque.lat ?? CITY_COORDS.hargeisa.lat}
            lng={mosque.lng ?? CITY_COORDS.hargeisa.lng}
            place={city}
            className="self-start"
          />
        </div>
        <div className="flex flex-wrap items-start gap-2.5">
          {/* Only verified mosques can be chosen (the database refuses the others). */}
          {!mosque.verified ? null : FEATURES.accounts ? (
            <ChooseMosqueButton mosqueId={mosque.id} />
          ) : (
            <a href="#choose" className={buttonVariants({ size: "sm", variant: "accent" })}>
              <CheckCircle2 className="size-[18px]" aria-hidden="true" />
              {t("chooseThis")}
            </a>
          )}
          {directionsUrl && (
            <a href={directionsUrl} target="_blank" rel="noopener noreferrer" className={buttonVariants({ size: "sm" })}>
              <Navigation className="size-[18px]" aria-hidden="true" />
              {t("directions")}
            </a>
          )}
          {mapsUrl && (
            <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "ghost", size: "sm" })}>
              <ExternalLink className="size-[18px]" aria-hidden="true" />
              {t("openInMaps")}
            </a>
          )}
        </div>
      </header>

      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex min-w-0 flex-col gap-8">
          <section className="flex flex-col gap-3">
            <h2 className="text-xl font-extrabold">{t("about")}</h2>
            {description.length ? (
              description.map((p, i) => (
                <p key={i} className="text-[17px] leading-relaxed text-[#3E5146]">{p}</p>
              ))
            ) : (
              <p className="text-muted">{t("noDescription")}</p>
            )}
          </section>

          <section className="reveal-grid grid gap-3.5 sm:grid-cols-3" aria-label={t("facts")}>
            {[
              district ? { k: t("district"), v: district } : null,
              hood ? { k: t("neighbourhood"), v: hood } : null,
              { k: t("capacity"), v: mosque.capacity ? String(mosque.capacity) : t("capacityUnknown") },
            ]
              .filter((f) => f !== null)
              .map((f) => (
              <div key={f.k} className="flex flex-col gap-1 rounded-[var(--radius-card)] border border-line bg-white px-5 py-4">
                <span className="text-[13.5px] font-semibold text-muted">{f.k}</span>
                <span className="text-[17px] font-bold">{f.v}</span>
              </div>
            ))}
          </section>

          <section className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-line bg-white p-6">
            <h2 className="text-xl font-extrabold">{t("facilities")}</h2>
            {confirmedFacilities.length ? (
              <ul className="reveal-grid grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {confirmedFacilities.map((k) => (
                  <li key={k} className="flex items-center gap-3 rounded-[14px] border border-[#D2E6D8] bg-[#FBFEFC] p-3 text-[14.5px] font-bold">
                    <span className="inline-flex size-[34px] items-center justify-center rounded-[10px] bg-mint text-primary-ink">
                      <Check className="size-4" strokeWidth={3} aria-hidden="true" />
                    </span>
                    {t(`facility.${k}`)}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted">{t("noFacilities")}</p>
            )}
          </section>

          {mosque.announcements.length > 0 && (
            <section className="flex flex-col gap-3.5">
              <h2 className="text-xl font-extrabold">{t("announcements")}</h2>
              {mosque.announcements.map((a) => (
                <article key={a.id} className="flex gap-4 rounded-[var(--radius-card)] border border-line bg-white p-5">
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-[11px] bg-peach text-[#B4600F]">
                    <Megaphone className="size-[18px]" aria-hidden="true" />
                  </span>
                  <div className="flex flex-col gap-1.5">
                    {a.publishedAt && <span className="text-[13px] text-muted">{formatDate(a.publishedAt, locale)}</span>}
                    <h3 className="text-[16.5px] font-bold">{localized(a.title, locale)}</h3>
                    {toParagraphs(localized(a.body, locale)).map((p, i) => (
                      <p key={i} className="text-[15px] leading-relaxed text-muted">{p}</p>
                    ))}
                  </div>
                </article>
              ))}
            </section>
          )}

          {FEATURES.events && mosque.events.length > 0 && (
            <section className="flex flex-col gap-3.5">
              <h2 className="text-xl font-extrabold">{t("events")}</h2>
              {mosque.events.map((e) => (
                <EventRow key={e.id} event={e} categories={eventCategories} />
              ))}
            </section>
          )}

          {FEATURES.community && mosque.groups.length > 0 && (
            <section className="flex flex-col gap-3.5">
              <h2 className="text-xl font-extrabold">{t("groups")}</h2>
              <div className="grid gap-5 sm:grid-cols-2">
                {mosque.groups.map((g) => (
                  <GroupCardView key={g.id} group={g} />
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-6">
          <div className="rounded-[var(--radius-card)] border border-line bg-white p-4">
            <ShareButtons title={name} />
          </div>
          {!mosque.verified && (
            <section className="flex flex-col gap-2.5 rounded-[var(--radius-card)] border border-[#FBDDBD] bg-[#FFF7EE] p-5">
              <h2 className="flex items-center gap-2 font-extrabold text-[#3B2A16]">
                <CircleDashed className="size-[18px] text-accent-ink" aria-hidden="true" />
                {mosque.source === "overture" ? t("overtureTitle") : t("osmTitle")}
              </h2>
              <p className="text-[14.5px] leading-relaxed text-[#5A3409]">{mosque.source === "overture" ? t("overtureBody") : t("osmBody")}</p>
              {mosque.source === "openstreetmap" && mosque.osmRef && (
                <a
                  href={`https://www.openstreetmap.org/${mosque.osmRef}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-1.5 self-start font-bold text-accent-ink"
                >
                  <ExternalLink className="size-4" aria-hidden="true" />
                  {t("osmLink")}
                </a>
              )}
              <p className="text-[12.5px] text-[#5A3409]">
                {mosque.source === "overture" ? t("overtureCredit") : "© OpenStreetMap contributors"}
              </p>
            </section>
          )}
          {!FEATURES.accounts && mosque.verified && (
            <div id="choose" className="scroll-mt-24">
              <ChooseMosqueForm mosqueId={mosque.id} mosqueName={name} />
            </div>
          )}
          {(mosque.imamName || mosque.contactPhone || mosque.contactEmail) && (
            <section className="flex flex-col gap-3.5 rounded-[var(--radius-card)] border border-line bg-white p-5">
              <h2 className="font-extrabold">{t("contact")}</h2>
              {mosque.imamName && <ContactLine icon={User} label={t("imam")} value={mosque.imamName} />}
              {mosque.contactPhone && <ContactLine icon={Phone} label={t("phone")} value={mosque.contactPhone} href={`tel:${mosque.contactPhone}`} />}
              {mosque.contactEmail && <ContactLine icon={Mail} label={t("email")} value={mosque.contactEmail} href={`mailto:${mosque.contactEmail}`} />}
              <p className="text-[13px] text-muted">{t("contactHint")}</p>
            </section>
          )}
          <section className="flex flex-col gap-2.5 rounded-[var(--radius-card)] border border-[#FBDDBD] bg-[#FFF7EE] p-5">
            <h2 className="font-extrabold text-[#3B2A16]">{t("correctTitle")}</h2>
            <p className="text-[14.5px] leading-relaxed text-[#5A3409]">{t("correctBody")}</p>
            <Link href="/contact" className="min-h-11 content-center font-bold text-accent-ink">
              {t("correctCta")}
            </Link>
          </section>
          {mosque.verifiedAt && (
            <p className="flex items-center gap-2 text-[13.5px] text-muted">
              <ShieldCheck className="size-4 text-primary-ink" aria-hidden="true" />
              {t("verifiedOn", { date: formatDate(mosque.verifiedAt, locale) })}
            </p>
          )}
        </aside>
      </div>
    </article>
  );
}

function ContactLine({ icon: Icon, label, value, href }: { icon: typeof Phone; label: string; value: string; href?: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="inline-flex size-10 items-center justify-center rounded-[11px] bg-mint text-primary-ink">
        <Icon className="size-[18px]" aria-hidden="true" />
      </span>
      <span className="flex flex-col">
        <span className="text-[13px] font-semibold text-muted">{label}</span>
        {href ? (
          <a href={href} dir="ltr" className="font-bold text-ink hover:text-primary-ink">{value}</a>
        ) : (
          <span className="font-bold">{value}</span>
        )}
      </span>
    </div>
  );
}
