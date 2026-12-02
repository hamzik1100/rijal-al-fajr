import { defineRouting } from "next-intl/routing";

/**
 * Supported interface languages. Arabic is the default.
 * Adding a language (e.g. Somali) = add it here + add messages/<code>.json.
 */
export const routing = defineRouting({
  locales: ["ar", "en"],
  defaultLocale: "ar",
  localePrefix: "always",
  // Arabic is always the default entry language; users switch explicitly.
  localeDetection: false,
});

export type Locale = (typeof routing.locales)[number];

export const rtlLocales: readonly Locale[] = ["ar"];

export function getDirection(locale: Locale): "rtl" | "ltr" {
  return rtlLocales.includes(locale) ? "rtl" : "ltr";
}
