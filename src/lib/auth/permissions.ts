import type { Database } from "@/lib/supabase/database.types";

export type AppRole = Database["public"]["Enums"]["app_role"];

export type AdminRole = {
  role: AppRole;
  cityId: string | null;
  districtId: string | null;
  mosqueId: string | null;
  groupId: string | null;
};

export type Permission =
  | "city.manage"
  | "geo.manage"
  | "mosque.view_all"
  | "mosque.create"
  | "mosque.update"
  | "mosque.verify"
  | "group.manage"
  | "member.view"
  | "story.manage"
  | "event.manage"
  | "announcement.manage"
  | "volunteer.view"
  | "volunteer.manage"
  | "message.manage"
  | "media.manage"
  | "role.manage"
  | "audit.view";

/**
 * Mirror of `public.role_permissions` (migration 06), used only to decide what the
 * interface shows. The database function `private.has_permission` is the authority:
 * a hidden button is convenience, a rejected write is security.
 */
export const ROLE_PERMISSIONS: Record<Exclude<AppRole, "super_admin">, Permission[]> = {
  city_admin: [
    "city.manage", "geo.manage", "mosque.view_all", "mosque.create", "mosque.update", "mosque.verify",
    "group.manage", "member.view", "story.manage", "event.manage", "announcement.manage",
    "volunteer.view", "volunteer.manage", "message.manage", "media.manage", "role.manage", "audit.view",
  ],
  district_coordinator: ["mosque.view_all", "mosque.create", "mosque.update", "group.manage"],
  mosque_manager: ["mosque.view_all", "mosque.update", "event.manage", "announcement.manage", "media.manage"],
  community_coordinator: ["group.manage", "member.view", "announcement.manage"],
  content_editor: ["story.manage", "event.manage", "announcement.manage", "media.manage"],
  volunteer_coordinator: ["volunteer.view", "volunteer.manage"],
};

export type Scope = { cityId?: string | null; districtId?: string | null; mosqueId?: string | null; groupId?: string | null };

export function isSuperAdmin(roles: AdminRole[]) {
  return roles.some((r) => r.role === "super_admin");
}

/** Same scope rules as `private.has_permission` (explicit per-user grants are not mirrored). */
export function can(roles: AdminRole[], permission: Permission, scope: Scope = {}): boolean {
  if (isSuperAdmin(roles)) return true;
  return roles.some((r) => {
    if (r.role === "super_admin" || !ROLE_PERMISSIONS[r.role].includes(permission)) return false;
    const platformWide = !r.cityId && !r.districtId && !r.mosqueId && !r.groupId;
    return (
      platformWide ||
      (!!r.cityId && !r.districtId && r.cityId === scope.cityId) ||
      (!!r.districtId && r.districtId === scope.districtId) ||
      (!!r.mosqueId && r.mosqueId === scope.mosqueId) ||
      (!!r.groupId && r.groupId === scope.groupId)
    );
  });
}

/** True when the permission is held anywhere (any scope) — used to show a module at all. */
export function canAnywhere(roles: AdminRole[], permission: Permission): boolean {
  return isSuperAdmin(roles) || roles.some((r) => r.role !== "super_admin" && ROLE_PERMISSIONS[r.role].includes(permission));
}

/**
 * Cities in which the permission is held city-wide. `"all"` for super admins and
 * platform-wide roles. Used to offer only valid cities in create forms.
 */
export function citiesWith(roles: AdminRole[], permission: Permission): "all" | string[] {
  if (isSuperAdmin(roles)) return "all";
  const ids = new Set<string>();
  for (const r of roles) {
    if (r.role === "super_admin" || !ROLE_PERMISSIONS[r.role].includes(permission)) continue;
    if (!r.cityId && !r.districtId && !r.mosqueId && !r.groupId) return "all";
    if (r.cityId) ids.add(r.cityId);
  }
  return [...ids];
}
