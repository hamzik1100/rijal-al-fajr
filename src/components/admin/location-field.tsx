"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { LocationPicker } from "@/components/map/location-picker";
import { FALLBACK_VIEW } from "@/components/map/map-config";

type LatLng = { lat: number; lng: number };

/**
 * Map picker plus exact coordinate inputs. Submits `${name}_lat` / `${name}_lng`
 * (empty when no point is set). Nothing is pre-filled: real coordinates only.
 */
export function LocationField({
  name = "location",
  label,
  hint,
  defaultValue,
  center,
}: {
  name?: string;
  label: string;
  hint?: string;
  defaultValue: LatLng | null;
  center?: { lat: number; lng: number; zoom: number };
}) {
  const t = useTranslations("Admin.common");
  const [value, setValue] = useState<LatLng | null>(defaultValue);
  const view = center ?? { lat: FALLBACK_VIEW.center[1], lng: FALLBACK_VIEW.center[0], zoom: FALLBACK_VIEW.zoom };

  const setPart = (part: "lat" | "lng", raw: string) => {
    const n = Number(raw);
    if (raw === "" || Number.isNaN(n)) return;
    setValue((v) => ({ lat: v?.lat ?? view.lat, lng: v?.lng ?? view.lng, [part]: n }));
  };

  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-1 text-[14.5px] font-bold">{label}</legend>
      {hint && <p className="-mt-1 text-[13.5px] text-muted">{hint}</p>}
      {/* The picker renders hidden `${name}_lat/_lng` inputs for the form. */}
      <LocationPicker name={name} value={value} onChange={setValue} center={view} />
      <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <label className="flex flex-col gap-1.5 text-[13.5px] font-bold">
          {t("latitude")}
          <input
            type="number"
            step="any"
            min={-90}
            max={90}
            dir="ltr"
            key={`lat-${value?.lat}`}
            defaultValue={value?.lat ?? ""}
            onBlur={(e) => setPart("lat", e.target.value)}
            className="min-h-11 rounded-[var(--radius-field)] border border-line-2 bg-white px-3 text-[15px]"
          />
        </label>
        <label className="flex flex-col gap-1.5 text-[13.5px] font-bold">
          {t("longitude")}
          <input
            type="number"
            step="any"
            min={-180}
            max={180}
            dir="ltr"
            key={`lng-${value?.lng}`}
            defaultValue={value?.lng ?? ""}
            onBlur={(e) => setPart("lng", e.target.value)}
            className="min-h-11 rounded-[var(--radius-field)] border border-line-2 bg-white px-3 text-[15px]"
          />
        </label>
        {value && (
          <button type="button" onClick={() => setValue(null)} className="min-h-11 rounded-[var(--radius-field)] px-3 text-sm font-bold text-danger">
            {t("clearLocation")}
          </button>
        )}
      </div>
    </fieldset>
  );
}
