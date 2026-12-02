import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { locale as rootLocale } from "next/root-params";
import { routing } from "./routing";

/**
 * Resolves the locale for each request.
 * Server Components read it from the `[locale]` root param; contexts where root
 * params are unavailable (Server Actions, Route Handlers) fall back to the
 * locale header written by the next-intl proxy.
 */
export default getRequestConfig(async ({ requestLocale }) => {
  let requested: string | undefined;
  try {
    requested = await rootLocale();
  } catch {
    requested = await requestLocale;
  }

  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
