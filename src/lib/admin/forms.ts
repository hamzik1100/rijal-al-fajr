import { z } from "zod";

/** Result of every admin Server Action; rendered by <AdminForm>. */
export type AdminActionState = {
  status: "idle" | "saved" | "error";
  error?: "forbidden" | "failed" | "duplicate" | "validation" | "inUse";
  fields?: string[];
  /** Id of a created row, so the form can move to its edit page. */
  id?: string;
};

export const IDLE: AdminActionState = { status: "idle" };

export function fieldsOf(issues: { path: PropertyKey[] }[]) {
  return [...new Set(issues.map((i) => i.path.map(String).join(".")))];
}

/** Maps PostgREST / Postgres errors to a message key without leaking details. */
export function dbError(error: { code?: string } | null): AdminActionState {
  if (!error) return { status: "saved" };
  switch (error.code) {
    case "42501": // insufficient privilege (trigger) or RLS "new row violates"
    case "PGRST116":
      return { status: "error", error: "forbidden" };
    case "23505":
      return { status: "error", error: "duplicate" };
    case "23503":
      return { status: "error", error: "inUse" };
    case "23514":
      return { status: "error", error: "validation" };
    default:
      return { status: "error", error: "failed" };
  }
}

const text = (max: number) => z.string().trim().max(max);

/** `{ ar, en }` from inputs named `${name}.ar` / `${name}.en`. Arabic is required (default locale). */
export function l10nFrom(formData: FormData, name: string) {
  return { ar: String(formData.get(`${name}.ar`) ?? "").trim(), en: String(formData.get(`${name}.en`) ?? "").trim() };
}

export const L10nRequired = (max = 200) => z.object({ ar: text(max).min(1, "required"), en: text(max) });
export const L10nOptional = (max = 4000) => z.object({ ar: text(max), en: text(max) });

/** Drops empty languages; `null` when both are empty (for nullable l10n columns). */
export function l10nOrNull(v: { ar: string; en: string }) {
  if (!v.ar && !v.en) return null;
  return { ar: v.ar, en: v.en };
}

export const Slug = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9-]{2,60}$/, "slug");

export function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export const OptionalUuid = z
  .string()
  .trim()
  .transform((v) => (v === "" ? null : v))
  .pipe(z.uuid().nullable());

export function str(formData: FormData, key: string) {
  return String(formData.get(key) ?? "");
}

/** EWKT for a geography(Point) column; PostgREST casts the text. */
export function pointEwkt(lat: number, lng: number) {
  return `SRID=4326;POINT(${lng} ${lat})`;
}

export const LatLngSchema = z
  .object({ lat: z.coerce.number().min(-90).max(90), lng: z.coerce.number().min(-180).max(180) })
  .nullable();

/** Reads `${name}_lat` / `${name}_lng` from the location picker, or null when unset. */
export function latLngFrom(formData: FormData, name: string) {
  const lat = str(formData, `${name}_lat`);
  const lng = str(formData, `${name}_lng`);
  if (!lat || !lng) return null;
  return { lat, lng };
}

/**
 * Reads a PostGIS point returned by PostgREST (hex EWKB, little or big endian,
 * optional SRID) into `{ lat, lng }`. Returns null for anything else.
 */
export function parsePoint(value: unknown): { lat: number; lng: number } | null {
  if (typeof value !== "string" || !/^[0-9a-fA-F]+$/.test(value) || value.length < 42) return null;
  const bytes = new Uint8Array(value.length / 2);
  for (let i = 0; i < bytes.length; i++) bytes[i] = parseInt(value.slice(i * 2, i * 2 + 2), 16);
  const view = new DataView(bytes.buffer);
  const little = bytes[0] === 1;
  const type = view.getUint32(1, little);
  if ((type & 0xff) !== 1) return null; // not a Point
  const offset = type & 0x20000000 ? 9 : 5; // skip SRID when present
  if (bytes.length < offset + 16) return null;
  const lng = view.getFloat64(offset, little);
  const lat = view.getFloat64(offset + 8, little);
  return Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : null;
}
