import "server-only";
import { headers } from "next/headers";

/**
 * Absolute origin used in auth emails (confirmation / reset links). Prefers the
 * configured NEXT_PUBLIC_SITE_URL; falls back to the request host. The URL must
 * also be listed in Supabase Auth → URL Configuration → Redirect URLs.
 */
export async function getSiteOrigin(): Promise<string> {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "");
  if (configured) return configured;
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3010";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}
