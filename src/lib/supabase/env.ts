/**
 * Public Supabase settings. Both values are safe to expose to the browser;
 * row-level security in the database is what protects the data.
 * The service-role key is intentionally NOT read here and must never be
 * imported into code that can reach the client.
 */
export function getSupabaseEnv(): { url: string; key: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  return { url, key };
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseEnv() !== null;
}
