import type { Json } from "@/lib/supabase/database.types";

export type L10n = Partial<Record<string, string>>;

/**
 * Picks the visitor's language from a localised JSON value ({"ar": "...", "en": "..."}),
 * falling back to the other language rather than showing nothing.
 */
export function localized(value: Json | L10n | null | undefined, locale: string): string {
  if (!value || typeof value !== "object" || Array.isArray(value)) return "";
  const record = value as Record<string, unknown>;
  const pick = (key: string) => (typeof record[key] === "string" ? (record[key] as string).trim() : "");
  return pick(locale) || pick(locale === "ar" ? "en" : "ar") || "";
}

/** True when the value has text in the requested language (no fallback used). */
export function hasLocale(value: Json | null | undefined, locale: string): boolean {
  return !!value && typeof value === "object" && !Array.isArray(value) && typeof (value as Record<string, unknown>)[locale] === "string";
}

/** Splits plain story/description text into paragraphs. Never renders HTML. */
export function toParagraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}
