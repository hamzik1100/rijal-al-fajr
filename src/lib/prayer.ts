import { CalculationMethod, Coordinates, PrayerTimes } from "adhan";

/**
 * Fajr times for Somaliland. Umm al-Qura (Fajr at 18.5°) matches the times the
 * campaign's mosques announce (e.g. 4:49 on 3 Dec 2026 in Hargeisa). These are
 * calculated, so the site always says "approximate — follow your mosque".
 */
export const TIME_ZONE = "Africa/Mogadishu";

export const CITY_COORDS = {
  hargeisa: { lat: 9.5624, lng: 44.065 },
  burco: { lat: 9.5221, lng: 45.5336 },
} as const;

/** The calendar date in Somaliland for an instant, as a local-midnight Date (what adhan expects). */
function localDay(instant: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(instant);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  return new Date(get("year"), get("month") - 1, get("day"));
}

export function fajrOn(lat: number, lng: number, day: Date): Date {
  return new PrayerTimes(new Coordinates(lat, lng), day, CalculationMethod.UmmAlQura()).fajr;
}

/** Today's Fajr, or tomorrow's once today's has passed. */
export function nextFajr(lat: number, lng: number, now = new Date()): { time: Date; tomorrow: boolean } {
  const today = localDay(now);
  const t = fajrOn(lat, lng, today);
  if (t.getTime() > now.getTime()) return { time: t, tomorrow: false };
  const next = new Date(today);
  next.setDate(next.getDate() + 1);
  return { time: fajrOn(lat, lng, next), tomorrow: true };
}

/** "4:49 ص" / "4:49 AM" in Somaliland time (Latin digits, as elsewhere on the site). */
export function formatPrayerTime(d: Date, locale: string) {
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-u-nu-latn" : "en-GB", {
    timeZone: TIME_ZONE,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(d);
}
