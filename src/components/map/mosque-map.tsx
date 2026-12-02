"use client";

import type { FeatureCollection as GeoFeatureCollection, Point } from "geojson";
import type { GeoJSONSource, MapLayerMouseEvent, Marker } from "maplibre-gl";
import { AlertCircle, ArrowRight, Building2, Loader2, MapPin, Navigation, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import type { Json } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/client";
import { localized } from "@/lib/i18n/localized";
import { cn } from "@/lib/utils";
import { LocationConsent } from "./location-consent";
import { MAP_COLORS, MAP_FONT_BOLD } from "./map-config";
import { useMapLibre } from "./use-maplibre";
import { useOptionalLocation } from "./use-optional-location";

type Selected = { slug: string; name: Json; district: Json; neighborhood: Json | null; city: Json | null; verified: boolean };
type Suggestion = { id: string; slug: string; name: Json; district: Json; distance: number | null; sameNeighborhood: boolean };
type FeatureCollection = GeoFeatureCollection<Point>;

const EMPTY: FeatureCollection = { type: "FeatureCollection", features: [] };

function parseL10n(v: unknown): Json {
  if (typeof v === "string") {
    try {
      return JSON.parse(v) as Json; // MapLibre serialises nested properties to strings
    } catch {
      return v;
    }
  }
  return (v ?? null) as Json;
}

export function MosqueMap({
  cityId,
  center,
  cities,
  districts,
}: {
  /** The town the map opens on; null shows all of Somaliland. */
  cityId: string | null;
  center: { lat: number; lng: number; zoom: number };
  /** Towns that have mosques on the map, busiest first. */
  cities: { id: string; label: string; count: number }[];
  districts: { id: string; label: string; cityId: string }[];
}) {
  const t = useTranslations("Map");
  const locale = useLocale();
  const { containerRef, mapRef, libRef, status, retry } = useMapLibre({
    center: [center.lng, center.lat],
    zoom: center.zoom,
    cooperativeGestures: true,
    maxZoom: 19,
  });
  const location = useOptionalLocation();
  const userMarkerRef = useRef<Marker | null>(null);

  const [city, setCity] = useState(cityId ?? "");
  const [district, setDistrict] = useState("");
  const cityDistricts = districts.filter((d) => d.cityId === city);
  const [count, setCount] = useState<number | null>(null);
  const [dataError, setDataError] = useState(false);
  const [selected, setSelected] = useState<Selected | null>(null);
  const [suggestions, setSuggestions] = useState<Suggestion[] | null>(null);

  // --- one-time layer setup once the basemap is ready
  useEffect(() => {
    const map = mapRef.current;
    if (status !== "ready" || !map || map.getSource("mosques")) return;

    map.addSource("boundaries", { type: "geojson", data: EMPTY });
    map.addLayer({ id: "boundary-fill", type: "fill", source: "boundaries", paint: { "fill-color": MAP_COLORS.bright, "fill-opacity": 0.06 } });
    map.addLayer({
      id: "boundary-line",
      type: "line",
      source: "boundaries",
      paint: { "line-color": MAP_COLORS.primary, "line-width": 1.5, "line-dasharray": [2, 2], "line-opacity": 0.7 },
    });

    map.addSource("mosques", { type: "geojson", data: EMPTY, cluster: true, clusterRadius: 48, clusterMaxZoom: 15 });
    map.addLayer({
      id: "clusters",
      type: "circle",
      source: "mosques",
      filter: ["has", "point_count"],
      paint: {
        "circle-color": MAP_COLORS.primary,
        "circle-radius": ["step", ["get", "point_count"], 18, 10, 24, 50, 30],
        "circle-stroke-width": 6,
        "circle-stroke-color": "rgba(23,138,67,0.2)",
      },
    });
    map.addLayer({
      id: "cluster-count",
      type: "symbol",
      source: "mosques",
      filter: ["has", "point_count"],
      layout: { "text-field": ["get", "point_count_abbreviated"], "text-font": MAP_FONT_BOLD, "text-size": 14 },
      paint: { "text-color": MAP_COLORS.white },
    });
    map.addLayer({
      id: "mosque-point",
      type: "circle",
      source: "mosques",
      filter: ["!", ["has", "point_count"]],
      // Verified: solid green. From OpenStreetMap, not verified yet: white with a green ring.
      paint: {
        "circle-color": ["case", ["==", ["get", "verified"], false], MAP_COLORS.white, MAP_COLORS.primary],
        "circle-radius": 9,
        "circle-stroke-width": 3,
        "circle-stroke-color": ["case", ["==", ["get", "verified"], false], MAP_COLORS.primary, MAP_COLORS.white],
      },
    });
    map.addLayer({
      id: "mosque-selected",
      type: "circle",
      source: "mosques",
      filter: ["==", ["get", "slug"], ""],
      paint: { "circle-color": MAP_COLORS.accent, "circle-radius": 11, "circle-stroke-width": 3, "circle-stroke-color": MAP_COLORS.white },
    });

    const onCluster = async (e: MapLayerMouseEvent) => {
      const feature = e.features?.[0];
      if (!feature) return;
      const source = map.getSource("mosques") as GeoJSONSource;
      const zoom = await source.getClusterExpansionZoom(feature.properties.cluster_id as number);
      const [lng, lat] = (feature.geometry as unknown as { coordinates: [number, number] }).coordinates;
      map.easeTo({ center: [lng, lat], zoom });
    };
    const onPoint = (e: MapLayerMouseEvent) => {
      const p = e.features?.[0]?.properties;
      if (!p) return;
      setSelected({
        slug: String(p.slug),
        name: parseL10n(p.name),
        district: parseL10n(p.district),
        neighborhood: parseL10n(p.neighborhood),
        city: parseL10n(p.city),
        verified: p.verified !== false,
      });
    };
    map.on("click", "clusters", onCluster);
    map.on("click", "mosque-point", onPoint);
    for (const layer of ["clusters", "mosque-point"]) {
      map.on("mouseenter", layer, () => (map.getCanvas().style.cursor = "pointer"));
      map.on("mouseleave", layer, () => (map.getCanvas().style.cursor = ""));
    }
  }, [status, mapRef]);

  // --- data: verified boundaries (once) and mosques (per district filter)
  useEffect(() => {
    const map = mapRef.current;
    if (status !== "ready" || !map) return;
    let cancelled = false;
    const supabase = createClient();

    supabase.rpc("map_boundaries", { p_city: city || undefined }).then(({ data }) => {
      if (!cancelled && data) (map.getSource("boundaries") as GeoJSONSource | undefined)?.setData(data as never);
    });

    supabase
      .rpc("mosques_geojson", { p_city: city || undefined, p_district: district || undefined })
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error || !data) {
          setDataError(true);
          return;
        }
        setDataError(false);
        const fc = data as unknown as FeatureCollection;
        (map.getSource("mosques") as GeoJSONSource | undefined)?.setData(fc as never);
        setCount(fc.features.length);
        if (fc.features.length > 0 && libRef.current) {
          const bounds = new libRef.current.LngLatBounds();
          for (const f of fc.features) bounds.extend(f.geometry.coordinates as [number, number]);
          map.fitBounds(bounds, { padding: 60, maxZoom: 15, duration: 600 });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [status, mapRef, libRef, city, district]);

  // --- highlight the selected mosque
  useEffect(() => {
    const map = mapRef.current;
    if (status !== "ready" || !map?.getLayer("mosque-selected")) return;
    map.setFilter("mosque-selected", ["==", ["get", "slug"], selected?.slug ?? ""]);
  }, [selected, status, mapRef]);

  // --- optional location: marker + suggestions (never stored)
  const loadSuggestions = useCallback(
    async (lat: number, lng: number) => {
      const { data } = await createClient().rpc("recommend_mosques", { p_lat: lat, p_lng: lng, p_limit: 5 });
      setSuggestions(
        (data ?? []).map((s) => ({
          id: s.id,
          slug: s.slug,
          name: s.name,
          district: s.district_name,
          distance: s.distance_m,
          sameNeighborhood: s.same_neighborhood,
        })),
      );
    },
    [],
  );

  useEffect(() => {
    const map = mapRef.current;
    const lib = libRef.current;
    if (location.state !== "located" || !location.position || !map || !lib) return;
    const { lat, lng } = location.position;

    userMarkerRef.current?.remove();
    const el = document.createElement("div");
    el.className = "size-4 rounded-full border-[3px] border-white bg-accent shadow-[0_0_0_8px_rgb(242_140_40/0.25)]";
    el.setAttribute("aria-label", t("youAreHere"));
    userMarkerRef.current = new lib.Marker({ element: el }).setLngLat([lng, lat]).addTo(map);
    map.flyTo({ center: [lng, lat], zoom: 14 });
    void loadSuggestions(lat, lng);
  }, [location.state, location.position, mapRef, libRef, loadSuggestions, t]);

  function clearLocation() {
    userMarkerRef.current?.remove();
    userMarkerRef.current = null;
    setSuggestions(null);
    location.clear();
  }

  const formatDistance = (m: number | null) =>
    m == null ? "" : m < 1000 ? t("meters", { value: Math.round(m / 10) * 10 }) : t("kilometers", { value: (m / 1000).toFixed(1) });

  return (
    <section aria-label={t("regionLabel")} className="flex flex-col gap-3">
      {/* Controls */}
      <div className="flex flex-wrap items-center gap-2.5">
        {cities.length > 1 && (
          <label className="flex items-center gap-2 text-sm font-bold">
            <span className="sr-only">{t("city")}</span>
            <select
              value={city}
              onChange={(e) => {
                setCity(e.target.value);
                setDistrict("");
                setSelected(null);
              }}
              className="min-h-11 max-w-[60vw] rounded-[var(--radius-field)] border border-line-2 bg-white px-3 text-[15px] font-semibold"
            >
              <option value="">{t("allCities")}</option>
              {cities.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label} ({c.count})
                </option>
              ))}
            </select>
          </label>
        )}
        {cityDistricts.length > 0 && (
        <label className="flex items-center gap-2 text-sm font-bold">
          <span className="sr-only">{t("district")}</span>
          <select
            value={district}
            onChange={(e) => {
              setDistrict(e.target.value);
              setSelected(null);
            }}
            className="min-h-11 rounded-[var(--radius-field)] border border-line-2 bg-white px-3 text-[15px] font-semibold"
          >
            <option value="">{t("allDistricts")}</option>
            {cityDistricts.map((d) => (
              <option key={d.id} value={d.id}>
                {d.label}
              </option>
            ))}
          </select>
        </label>
        )}
        {location.state === "located" ? (
          <Button variant="accent" size="sm" onClick={clearLocation}>
            <X className="size-4" aria-hidden="true" />
            {t("clearLocation")}
          </Button>
        ) : (
          <Button variant="ghost" size="sm" onClick={location.ask} disabled={location.state === "locating" || status !== "ready"}>
            {location.state === "locating" ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Navigation className="size-4" aria-hidden="true" />}
            {location.state === "locating" ? t("locating") : t("useMyLocation")}
          </Button>
        )}
        <span className="ms-auto text-sm font-semibold text-muted" aria-live="polite">
          {count !== null && t("mosquesOnMap", { count })}
        </span>
      </div>

      {(location.state === "denied" || location.state === "unavailable") && (
        <p role="alert" className="flex items-start gap-2 rounded-xl border border-[#FBDDBD] bg-[#FFF7EE] px-3.5 py-2.5 text-sm font-semibold text-[#5A3409]">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {location.state === "denied" ? t("denied") : t("unavailable")}
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        {/* Map */}
        <div className="relative h-[420px] overflow-hidden rounded-[var(--radius-card)] border border-line bg-[#EEF7F1] lg:h-[540px]" dir="ltr">
          <div ref={containerRef} className="size-full" role="region" aria-label={t("mapLabel")} />
          {status === "loading" && (
            <div className="absolute inset-0 flex items-center justify-center gap-2 text-sm font-semibold text-muted" aria-busy="true">
              <Loader2 className="size-5 animate-spin" aria-hidden="true" />
              {t("loading")}
            </div>
          )}
          {(status === "error" || status === "unsupported" || dataError) && (
            <div role="alert" className="absolute inset-x-4 top-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-[#9A2017] shadow-[var(--shadow-soft)]" dir={locale === "ar" ? "rtl" : "ltr"}>
              <span>{status === "unsupported" ? t("unsupported") : t("error")}</span>
              {status === "error" && (
                <Button size="sm" variant="ghost" onClick={retry}>
                  {t("retry")}
                </Button>
              )}
            </div>
          )}
          {status === "ready" && count === 0 && (
            <div className="absolute inset-x-4 top-4 rounded-xl bg-white/95 px-4 py-3 text-sm font-semibold text-ink-2 shadow-[var(--shadow-soft)]" dir={locale === "ar" ? "rtl" : "ltr"}>
              {t("empty")}
            </div>
          )}
          {selected && (
            <div
              dir={locale === "ar" ? "rtl" : "ltr"}
              className="absolute inset-x-3 bottom-3 mx-auto flex max-w-[440px] items-center gap-3.5 rounded-[18px] border border-line bg-white p-4 shadow-[0_20px_40px_rgb(19_38_28/0.18)]"
            >
              <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-mint text-primary-ink">
                <Building2 className="size-5" aria-hidden="true" />
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <strong className="truncate">{localized(selected.name, locale)}</strong>
                <span className="truncate text-[13.5px] text-muted">
                  {[localized(selected.neighborhood, locale), localized(selected.district, locale)].filter(Boolean).join(" · ") ||
                    localized(selected.city, locale)}
                </span>
                {!selected.verified && <span className="text-[12.5px] font-bold text-accent-ink">{t("notVerified")}</span>}
              </span>
              <Link href={`/mosques/${selected.slug}`} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-primary-ink">
                {t("view")}
                <ArrowRight className="flip-rtl size-4" aria-hidden="true" />
              </Link>
              <button type="button" onClick={() => setSelected(null)} aria-label={t("close")} className="inline-flex size-9 items-center justify-center rounded-lg text-muted hover:bg-soft">
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        {/* Suggestions / guidance */}
        <aside className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-line bg-white p-4">
          {suggestions ? (
            <>
              <h3 className="font-extrabold">{t("suggestedTitle")}</h3>
              <p className="rounded-xl bg-[#F3FAF5] px-3 py-2.5 text-[13.5px] leading-relaxed text-[#24402F]">{t("suggestionNote")}</p>
              {suggestions.length === 0 ? (
                <p className="text-sm text-muted">{t("noneNearby")}</p>
              ) : (
                <ol className="flex flex-col gap-1">
                  {suggestions.map((s) => (
                    <li key={s.id}>
                      <Link href={`/mosques/${s.slug}`} className="flex items-center gap-3 rounded-[14px] p-2.5 hover:bg-soft">
                        <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-mint text-primary-ink">
                          <Building2 className="size-[18px]" aria-hidden="true" />
                        </span>
                        <span className="flex min-w-0 flex-1 flex-col">
                          <span className="truncate text-[15px] font-bold">{localized(s.name, locale)}</span>
                          <span className="truncate text-[13px] text-muted">{localized(s.district, locale)}</span>
                        </span>
                        <span className="text-[13px] font-bold whitespace-nowrap text-primary-ink" dir="ltr">
                          {formatDistance(s.distance)}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ol>
              )}
            </>
          ) : (
            <>
              <h3 className="font-extrabold">{t("howTitle")}</h3>
              <ul className="flex flex-col gap-2.5 text-[14px] leading-relaxed text-muted">
                <li className="flex gap-2">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-primary-ink" aria-hidden="true" />
                  {t("howTap")}
                </li>
                <li className="flex gap-2">
                  <Navigation className="mt-0.5 size-4 shrink-0 text-primary-ink" aria-hidden="true" />
                  {t("howLocation")}
                </li>
              </ul>
              <ul className="flex flex-col gap-1.5 text-[13px] font-semibold text-ink-2">
                <li className="flex items-center gap-2">
                  <span className="size-3.5 shrink-0 rounded-full border-2 border-white bg-primary shadow-[0_0_0_1px_var(--color-primary)]" aria-hidden="true" />
                  {t("legendVerified")}
                </li>
                <li className="flex items-center gap-2">
                  <span className="size-3.5 shrink-0 rounded-full border-[3px] border-primary bg-white" aria-hidden="true" />
                  {t("legendOsm")}
                </li>
              </ul>
              <p className={cn("mt-auto rounded-xl bg-soft px-3 py-2.5 text-[12.5px] leading-relaxed text-ink-2")}>{t("privacy")}</p>
            </>
          )}
        </aside>
      </div>

      {location.state === "consent" && <LocationConsent onAllow={location.confirm} onCancel={location.cancel} />}
    </section>
  );
}
