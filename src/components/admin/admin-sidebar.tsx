"use client";

import { ShieldCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { BrandMark } from "@/components/brand-mark";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { adminNav } from "./admin-nav";

const itemClass =
  "flex min-h-[42px] items-center gap-3 rounded-[11px] px-3 text-[14.5px] font-semibold text-ink-2 transition-colors";

/** Reads the current path, so it must render inside <Suspense> (see AdminSidebarFallback). */
export function AdminSidebar() {
  return <SidebarView pathname={usePathname()} />;
}

/** Same sidebar without an active item, shown while the path is resolved. */
export function AdminSidebarFallback() {
  return <SidebarView pathname="" />;
}

function SidebarView({ pathname }: { pathname: string }) {
  const t = useTranslations("Admin");
  const tBrand = useTranslations("Brand");

  return (
    <aside className="flex w-full flex-col border-b border-line bg-white lg:w-[272px] lg:shrink-0 lg:border-e lg:border-b-0">
      <div className="flex items-center gap-3 px-[18px] pt-[18px] pb-3.5">
        <BrandMark className="size-[42px] rounded-xl" />
        <span className="flex min-w-0 flex-col leading-tight">
          <strong>{tBrand("name")}</strong>
          <span className="text-xs font-bold text-accent-ink">{t("label")}</span>
        </span>
      </div>
      <nav aria-label={t("navLabel")} className="hidden flex-1 flex-col gap-0.5 px-2.5 pb-3 lg:flex">
        {adminNav.map((group) => (
          <div key={group.key} className="flex flex-col gap-0.5">
            <span className="px-3 pt-3.5 pb-1.5 text-[12.5px] font-extrabold text-[#6B7D72]">{t(`groups.${group.key}`)}</span>
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = item.href === "/admin" ? pathname === "/admin" : pathname === item.href || pathname.startsWith(`${item.href}/`);
              if (!item.ready) {
                return (
                  <span key={item.key} aria-disabled="true" className={cn(itemClass, "cursor-not-allowed text-[#8A9A90]")}>
                    <Icon className="size-[18px]" aria-hidden="true" />
                    {t(`items.${item.key}`)}
                  </span>
                );
              }
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(itemClass, "hover:bg-soft hover:text-primary-ink", active && "bg-mint font-bold text-primary-ink")}
                >
                  <Icon className="size-[18px]" aria-hidden="true" />
                  {t(`items.${item.key}`)}
                </Link>
              );
            })}
          </div>
        ))}
        <p className="mt-3.5 flex gap-2.5 rounded-[14px] border border-[#D2E6D8] bg-[#F3FAF5] p-3.5 text-[12.5px] leading-relaxed font-semibold text-[#24402F]">
          <ShieldCheck className="mt-0.5 size-[18px] shrink-0 text-primary-ink" aria-hidden="true" />
          {t("principle")}
        </p>
      </nav>
      {/* Compact navigation on small screens */}
      <nav aria-label={t("navLabel")} className="flex gap-2 overflow-x-auto px-3.5 pb-3.5 lg:hidden">
        {adminNav.flatMap((g) => g.items).filter((i) => i.ready).map((item) => (
          <Link
            key={item.key}
            href={item.href}
            className={cn(
              "inline-flex min-h-10 shrink-0 items-center rounded-full border px-4 text-sm font-semibold",
              pathname === item.href || (item.href !== "/admin" && pathname.startsWith(`${item.href}/`)) ? "border-primary-ink bg-primary-ink text-white" : "border-line-2 bg-white text-ink-2",
            )}
          >
            {t(`items.${item.key}`)}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
