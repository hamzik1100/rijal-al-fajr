/** Date helpers. Arabic UI uses Latin digits for consistency with addresses and phone numbers. */
function localeTag(locale: string) {
  return locale === "ar" ? "ar-u-nu-latn" : "en-GB";
}

export function formatDate(iso: string | null | undefined, locale: string) {
  if (!iso) return "";
  return new Intl.DateTimeFormat(localeTag(locale), { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Mogadishu" }).format(new Date(iso));
}

export function formatDayMonth(iso: string, locale: string) {
  const d = new Date(iso);
  const tz = "Africa/Mogadishu"; // Somaliland local time (EAT, UTC+3)
  return {
    day: new Intl.DateTimeFormat(localeTag(locale), { day: "numeric", timeZone: tz }).format(d),
    month: new Intl.DateTimeFormat(localeTag(locale), { month: "short", timeZone: tz }).format(d),
  };
}

export function formatTime(iso: string, locale: string) {
  return new Intl.DateTimeFormat(localeTag(locale), { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Mogadishu" }).format(new Date(iso));
}
