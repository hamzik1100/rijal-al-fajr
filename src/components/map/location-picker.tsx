"use client";

import type { MapMouseEvent, Marker } from "maplibre-gl";
import { Crosshair, Loader2, MapPin } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { LocationConsent } from "./location-consent";
import { MAP_COLORS, type LatLng } from "./map-config";
import { useMapLibre } from "./use-maplibre";
import { useOptionalLocation } from "./use-optional-location";

/**
 * Admin tool for placing a mosque precisely. Click the map or drag the pin.
 * Emits hidden `lat`/`lng` inputs (6 decimals ≈ 0.1 m) so it works inside a
 * plain <form>. The admin's own position is only used to move the view.
 */
export function LocationPicker({
  value,
  onChange,
  center,
  name = "location",
}: {
  value: LatLng | null;
  onChange: (value: LatLng) => void;
  center: { lat: number; lng: number; zoom: number };
  name?: string;
}) {
  const t = useTranslations("LocationPicker");
  const { containerRef, mapRef, libRef, status } = useMapLibre({
    center: value ? [value.lng, value.lat] : [center.lng, center.lat],
    zoom: value ? 17 : center.zoom,
    maxZoom: 20,
  });
  const markerRef = useRef<Marker | null>(null);
  const onChangeRef = useRef(onChange);
  const location = useOptionalLocation();

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  // Click to place
  useEffect(() => {
    const map = mapRef.current;
    if (status !== "ready" || !map) return;
    const onClick = (e: MapMouseEvent) => onChangeRef.current({ lat: round6(e.lngLat.lat), lng: round6(e.lngLat.lng) });
    map.on("click", onClick);
    map.getCanvas().style.cursor = "crosshair";
    return () => {
      map.off("click", onClick);
    };
  }, [status, mapRef]);

  // Keep a draggable marker in sync with the value
  useEffect(() => {
    const map = mapRef.current;
    const lib = libRef.current;
    if (status !== "ready" || !map || !lib) return;
    if (!value) {
      markerRef.current?.remove();
      markerRef.current = null;
      return;
    }
    if (!markerRef.current) {
      const marker = new lib.Marker({ color: MAP_COLORS.accent, draggable: true }).setLngLat([value.lng, value.lat]).addTo(map);
      marker.on("dragend", () => {
        const p = marker.getLngLat();
        onChangeRef.current({ lat: round6(p.lat), lng: round6(p.lng) });
      });
      markerRef.current = marker;
    } else {
      markerRef.current.setLngLat([value.lng, value.lat]);
    }
  }, [value, status, mapRef, libRef]);

  // Optional: jump the view to where the admin is standing (e.g. at the mosque)
  useEffect(() => {
    if (location.state === "located" && location.position) {
      mapRef.current?.flyTo({ center: [location.position.lng, location.position.lat], zoom: 18 });
    }
  }, [location.state, location.position, mapRef]);

  return (
    <div className="flex flex-col gap-2.5">
      <div className="relative h-[320px] overflow-hidden rounded-2xl border border-line-2 bg-[#EEF7F1]" dir="ltr">
        <div ref={containerRef} className="size-full" role="application" aria-label={t("label")} />
        {status === "loading" && (
          <div className="absolute inset-0 flex items-center justify-center" aria-busy="true">
            <Loader2 className="size-5 animate-spin text-muted" aria-hidden="true" />
          </div>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <span className="inline-flex items-center gap-2 text-sm font-semibold text-ink-2" aria-live="polite">
          <MapPin className="size-4 text-accent" aria-hidden="true" />
          {value ? <span dir="ltr">{value.lat.toFixed(6)}, {value.lng.toFixed(6)}</span> : t("noPin")}
        </span>
        <Button variant="ghost" size="sm" onClick={location.ask} disabled={status !== "ready" || location.state === "locating"}>
          <Crosshair className="size-4" aria-hidden="true" />
          {t("goToMe")}
        </Button>
      </div>
      <p className="text-[13px] text-muted">{t("hint")}</p>
      <input type="hidden" name={`${name}_lat`} value={value?.lat ?? ""} />
      <input type="hidden" name={`${name}_lng`} value={value?.lng ?? ""} />
      {location.state === "consent" && <LocationConsent onAllow={location.confirm} onCancel={location.cancel} />}
    </div>
  );
}

function round6(n: number) {
  return Math.round(n * 1e6) / 1e6;
}
