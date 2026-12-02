import { Building2, Search } from "lucide-react";
import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { MosqueCardView } from "@/components/site/cards";
import { EmptyState } from "@/components/site/empty-state";
import { FilterChips, Pagination } from "@/components/site/filters";
import { PageHero } from "@/components/site/page-hero";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { FALLBACK_VIEW } from "@/components/map/map-config";
import { MosqueMap } from "@/components/map/mosque-map";
import { getDistricts, getMapCities, getMosqueCities, listMosques, PAGE_SIZE } from "@/lib/data/public";
import { localized } from "@/lib/i18n/localized";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Mosques");
  return { title: t("crumb"), description: t("lead") };
}

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default function MosquesPage({ searchParams }: { searchParams: SearchParams }) {
  const t = useTranslations("Mosques");
  return (
    <>
      <PageHero crumb={t("crumb")} eyebrow={t("eyebrow")} title={t("title")} lead={t("lead")} />
      <section id="map" className="mx-auto w-full max-w-[1200px] scroll-mt-4 px-4 pt-12 sm:px-6">
        <MapSection />
      </section>
      <section className="mx-auto flex w-full max-w-[1200px] flex-col gap-7 px-4 py-14 sm:px-6">
        <Suspense fallback={<GridSkeleton />}>
          <MosqueResults searchParams={searchParams} />
        </Suspense>
      </section>
    </>
  );
}

async function MosqueResults({ searchParams }: { searchParams: SearchParams }) {
  const [sp, t, tc, locale] = await Promise.all([searchParams, getTranslations("Mosques"), getTranslations("Common"), getLocale()]);
  const city = first(sp.city)?.slice(0, 60);
  const district = first(sp.district);
  const q = first(sp.q)?.slice(0, 80);
  const page = Math.max(1, Number(first(sp.page)) || 1);

  const [districts, cities, { items, total }] = await Promise.all([getDistricts(), getMosqueCities(), listMosques({ city, district, q, page })]);
  const filtering = !!(city || district || q);
  // District chips only make sense inside the town they belong to.
  const cityId = cities.find((c) => c.slug === city)?.id;
  const shownDistricts = districts.filter((d) => (cityId ? d.cityId === cityId : cities[0] && d.cityId === cities[0].id));

  return (
    <>
      <form role="search" className="flex flex-wrap items-center gap-2.5 rounded-[18px] border border-line bg-white p-3 shadow-[var(--shadow-soft)]">
        {district && <input type="hidden" name="district" value={district} />}
        <label className="relative flex flex-[1_1_260px] items-center">
          <Search className="pointer-events-none absolute start-3.5 size-5 text-muted" aria-hidden="true" />
          <span className="sr-only">{t("searchLabel")}</span>
          <input
            type="search"
            name="q"
            defaultValue={q}
            maxLength={80}
            placeholder={t("searchPlaceholder")}
            className="min-h-12 w-full rounded-[var(--radius-field)] border border-transparent bg-[#F4F8F5] ps-12 pe-3.5 text-base focus:border-primary focus:outline-none"
          />
        </label>
        {cities.length > 1 && (
          <label className="flex flex-[0_1_220px] items-center">
            <span className="sr-only">{t("cityFilter")}</span>
            <select
              name="city"
              defaultValue={city ?? ""}
              className="min-h-12 w-full rounded-[var(--radius-field)] border border-line-2 bg-white px-3 text-[15px] font-semibold"
            >
              <option value="">{t("allCities")}</option>
              {cities.map((c) => (
                <option key={c.id} value={c.slug}>
                  {localized(c.name, locale)} ({c.count})
                </option>
              ))}
            </select>
          </label>
        )}
        <button type="submit" className={buttonVariants()}>
          {tc("search")}
        </button>
      </form>

      {shownDistricts.length > 0 && (!city || city === cities[0]?.slug) && (
        <FilterChips
          label={t("districtFilter")}
          base="/mosques"
          param="district"
          current={district}
          keep={{ q, city }}
          options={[{ label: t("allDistricts") }, ...shownDistricts.map((d) => ({ value: d.slug, label: localized(d.name, locale) }))]}
        />
      )}

      <p className="text-[15px] font-bold" aria-live="polite">
        {tc("results", { count: total })}
      </p>

      {items.length ? (
        <div className="reveal-grid grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((m) => (
            <MosqueCardView key={m.id} mosque={m} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Building2}
          title={filtering ? t("noResults") : t("emptyTitle")}
          body={filtering ? undefined : t("emptyBody")}
          action={
            filtering ? (
              <Link href="/mosques" className={buttonVariants({ variant: "ghost", size: "sm" })}>
                {tc("clearFilters")}
              </Link>
            ) : undefined
          }
        />
      )}

      <Pagination base="/mosques" page={page} total={total} pageSize={PAGE_SIZE} query={{ city, district, q }} />
    </>
  );
}

async function MapSection() {
  const [mapCities, mosqueCities, districts, locale] = await Promise.all([getMapCities(), getMosqueCities(), getDistricts(), getLocale()]);
  // Start in the main active city (Hargeisa); visitors can switch town or see all of Somaliland.
  const city = mapCities.find((c) => c.slug === "hargeisa") ?? mapCities[0] ?? null;
  const center =
    city?.lat != null && city.lng != null
      ? { lat: city.lat, lng: city.lng, zoom: 12.5 }
      : { lat: FALLBACK_VIEW.center[1], lng: FALLBACK_VIEW.center[0], zoom: FALLBACK_VIEW.zoom };
  return (
    <MosqueMap
      cityId={city?.id ?? null}
      center={center}
      cities={mosqueCities.map((c) => ({ id: c.id, label: localized(c.name, locale), count: c.count }))}
      districts={districts.map((d) => ({ id: d.id, label: localized(d.name, locale), cityId: d.cityId }))}
    />
  );
}

function GridSkeleton() {
  return (
    <div aria-busy="true" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-72 animate-pulse rounded-[var(--radius-card)] bg-white" />
      ))}
    </div>
  );
}
