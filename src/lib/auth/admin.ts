import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import type { AdminRole } from "./permissions";

export type { AdminRole, AppRole } from "./permissions";

export type AdminContext =
  | { status: "signed-out" }
  | { status: "no-role"; email: string | null }
  | { status: "ok"; userId: string; email: string | null; roles: AdminRole[] };

/**
 * Data-access entry point for the admin area. Verifies the session with Supabase
 * (getUser contacts the Auth server) and loads the user's roles through RLS
 * ("user_roles: read own"). Database policies remain the real enforcement.
 * Memoised per request, so the layout and the page share one lookup.
 * Reads cookies: call only inside a <Suspense> boundary.
 */
export const getAdminContext = cache(async (): Promise<AdminContext> => {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { status: "signed-out" };

  const { data: rows, error } = await supabase
    .from("user_roles")
    .select("role, city_id, district_id, mosque_id, group_id")
    .eq("user_id", auth.user.id);

  if (error || !rows || rows.length === 0) {
    return { status: "no-role", email: auth.user.email ?? null };
  }

  return {
    status: "ok",
    userId: auth.user.id,
    email: auth.user.email ?? null,
    roles: rows.map((r) => ({
      role: r.role,
      cityId: r.city_id,
      districtId: r.district_id,
      mosqueId: r.mosque_id,
      groupId: r.group_id,
    })),
  };
});

/**
 * For admin Server Actions and pages: the signed-in admin and a client acting as
 * them. Returns null when the caller is not an admin.
 */
export async function requireAdmin() {
  const ctx = await getAdminContext();
  if (ctx.status !== "ok") return null;
  return { ctx, supabase: await createClient() };
}
