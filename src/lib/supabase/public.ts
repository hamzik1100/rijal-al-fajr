import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";
import { getSupabaseEnv } from "./env";

/**
 * Cookie-less Supabase client acting as the anonymous public visitor.
 * Safe to use inside `"use cache"` functions: it never reads the request, so
 * results can be shared between visitors. RLS still limits it to public rows.
 */
export function createPublicClient() {
  const env = getSupabaseEnv();
  if (!env) return null;
  return createClient<Database>(env.url, env.key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

/** Public URL of a file in the `public-media` bucket. */
export function publicMediaUrl(path: string | null | undefined): string | null {
  const env = getSupabaseEnv();
  if (!env || !path) return null;
  return `${env.url}/storage/v1/object/public/public-media/${path.split("/").map(encodeURIComponent).join("/")}`;
}
