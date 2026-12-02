import { useTranslations } from "next-intl";
import { HeaderAccount } from "@/components/account/header-account";
import { BrandMark } from "@/components/brand-mark";
import { LanguageSwitcher } from "@/components/language-switcher";
import { Link } from "@/i18n/navigation";
import { FEATURES } from "@/lib/features";
import { DesktopNav, MobileNav } from "./nav-links";

export function SiteHeader() {
  const t = useTranslations();
  return (
    <header className="relative z-40 border-b border-line bg-canvas/95 backdrop-blur">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:font-bold"
      >
        {t("Nav.skipToContent")}
      </a>
      <div className="mx-auto flex h-[76px] w-full max-w-[1280px] items-center justify-between gap-3 px-4 max-[24rem]:gap-1.5 sm:px-6">
        <Link href="/" className="group flex min-h-11 items-center gap-3 text-ink max-[24rem]:gap-2">
          <BrandMark className="transition-[scale] duration-300 group-hover:scale-105 motion-reduce:group-hover:scale-100" />
          <span className="flex flex-col leading-tight">
            <span className="whitespace-nowrap text-lg font-extrabold">{t("Brand.name")}</span>
            <span className="whitespace-nowrap text-[12.5px] font-semibold text-muted">{t("Brand.sub")}</span>
          </span>
        </Link>
        <DesktopNav />
        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          {FEATURES.accounts && <HeaderAccount />}
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
