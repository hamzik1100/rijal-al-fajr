import type { LucideIcon } from "lucide-react";
import {
  Activity,
  BookOpen,
  Building2,
  CalendarDays,
  HandHeart,
  Home,
  Image,
  Inbox,
  Languages,
  LayoutDashboard,
  Lock,
  Map,
  Megaphone,
  Settings,
  ShieldCheck,
  User,
  UserPlus,
  Users,
  UsersRound,
} from "lucide-react";

export type AdminNavItem = {
  key: string;
  href: string;
  icon: LucideIcon;
  /** Screens are built phase by phase; unbuilt ones render disabled, not as broken links. */
  ready: boolean;
};

export type AdminNavGroup = { key: string; items: AdminNavItem[] };

/** All 20 admin modules from the master prompt, grouped as in the design. */
export const adminNav: AdminNavGroup[] = [
  { key: "dashboard", items: [{ key: "overview", href: "/admin", icon: LayoutDashboard, ready: true }] },
  {
    key: "geography",
    items: [
      { key: "cities", href: "/admin/cities", icon: Building2, ready: true },
      { key: "districts", href: "/admin/districts", icon: Map, ready: true },
      { key: "neighbourhoods", href: "/admin/neighbourhoods", icon: Home, ready: true },
    ],
  },
  {
    key: "mosques",
    items: [
      { key: "mosques", href: "/admin/mosques", icon: Building2, ready: true },
      { key: "verification", href: "/admin/verification", icon: ShieldCheck, ready: true },
    ],
  },
  {
    key: "community",
    items: [
      { key: "communities", href: "/admin/communities", icon: UsersRound, ready: false },
      { key: "groups", href: "/admin/groups", icon: Users, ready: false },
      { key: "members", href: "/admin/members", icon: User, ready: false },
    ],
  },
  {
    key: "content",
    items: [
      { key: "stories", href: "/admin/stories", icon: BookOpen, ready: false },
      { key: "events", href: "/admin/events", icon: CalendarDays, ready: false },
      { key: "announcements", href: "/admin/announcements", icon: Megaphone, ready: false },
      { key: "media", href: "/admin/media", icon: Image, ready: false },
    ],
  },
  {
    key: "people",
    items: [
      { key: "volunteers", href: "/admin/volunteers", icon: HandHeart, ready: false },
      { key: "users", href: "/admin/users", icon: UserPlus, ready: false },
      { key: "roles", href: "/admin/roles", icon: Lock, ready: false },
    ],
  },
  {
    key: "system",
    items: [
      { key: "messages", href: "/admin/messages", icon: Inbox, ready: false },
      { key: "translations", href: "/admin/translations", icon: Languages, ready: false },
      { key: "activity", href: "/admin/activity", icon: Activity, ready: false },
      { key: "settings", href: "/admin/settings", icon: Settings, ready: false },
    ],
  },
];
