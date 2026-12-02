"use client";

import { Menu, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Suspense, useState } from "react";
import { MobileAccountLinks } from "@/components/account/header-account";
import { Link, usePathname } from "@/i18n/navigation";
import { FEATURES } from "@/lib/features";
import { cn } from "@/lib/utils";

const allNav = [
  { href: "/", key: "home", on: true },
  { href: "/about", key: "about", on: true },
  { href: "/mosques", key: "mosques", on: true },
  { href: "/campaign", key: "campaign", on: true },
  { href: "/fajr", key: "fajr", on: true },
  { href: "/community", key: "community", on: FEATURES.community },
  { href: "/stories", key: "stories", on: true },
  { href: "/events", key: "events", on: FEATURES.events },
  { href: "/contact", key: "contact", on: true },
] as const;

/** Main navigation; switched-off features (src/lib/features.ts) are left out. */
export const siteNav = allNav.filter((item) => item.on);

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

const linkClass =
  "rounded-[10px] px-3 py-2.5 text-[15px] font-semibold text-ink transition-colors hover:bg-mint hover:text-primary-ink";

/*
 * The current path is request data, so components that read it are wrapped in
 * <Suspense>. The fallback is the same UI without the "active" highlight, which
 * keeps the header in the static shell (Cache Components).
 */
export function DesktopNav() {
  return (
    <Suspense fallback={<DesktopNavList pathname={null} />}>
      <DesktopNavActive />
    </Suspense>
  );
}

function DesktopNavActive() {
  return <DesktopNavList pathname={usePathname()} />;
}

function DesktopNavList({ pathname }: { pathname: string | null }) {
  const t = useTranslations("Nav");
  return (
    <nav aria-label={t("label")} className="hidden items-center gap-0.5 xl:flex">
      {siteNav.map((item) => {
        const active = pathname !== null && isActive(pathname, item.href);
        return (
          <Link
            key={item.key}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(linkClass, active && "bg-mint text-primary-ink")}
          >
            {t(item.key)}
          </Link>
        );
      })}
    </nav>
  );
}

export function MobileNav() {
  return (
    <Suspense fallback={<MobileNavMenu pathname={null} />}>
      <MobileNavActive />
    </Suspense>
  );
}

function MobileNavActive() {
  return <MobileNavMenu pathname={usePathname()} />;
}

function MobileNavMenu({ pathname }: { pathname: string | null }) {
  const t = useTranslations("Nav");
  const [open, setOpen] = useState(false);
  const isCurrent = (href: string) => pathname !== null && isActive(pathname, href);

  return (
    <div className="xl:hidden">
      <button
        type="button"
        aria-label={t("menu")}
        aria-expanded={open}
        aria-controls="mobile-nav"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex size-11 items-center justify-center rounded-[var(--radius-field)] border border-line-2 bg-white text-ink"
      >
        {open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
      </button>
      {open && (
        <nav
          id="mobile-nav"
          aria-label={t("label")}
          className="menu-in absolute inset-x-4 top-[84px] z-50 flex flex-col gap-1 rounded-2xl border border-line bg-white p-3 shadow-[var(--shadow-lift)]"
        >
          {siteNav.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              onClick={() => setOpen(false)}
              aria-current={isCurrent(item.href) ? "page" : undefined}
              className={cn(linkClass, "py-3.5", isCurrent(item.href) && "bg-mint text-primary-ink")}
            >
              {t(item.key)}
            </Link>
          ))}
          {FEATURES.accounts && <MobileAccountLinks onNavigate={() => setOpen(false)} />}
        </nav>
      )}
    </div>
  );
}
