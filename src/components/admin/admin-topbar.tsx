import { LogOut, Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { LanguageSwitcher } from "@/components/language-switcher";
import { Link } from "@/i18n/navigation";
import { signOut } from "@/app/[locale]/admin/actions";

export function AdminTopbar({ email }: { email: string | null }) {
  const t = useTranslations("Admin");
  return (
    <header className="flex min-h-[72px] flex-wrap items-center gap-3 border-b border-line bg-white/95 px-[clamp(16px,2.4vw,32px)] py-3">
      <label className="relative flex max-w-[460px] flex-[1_1_260px] items-center">
        <Search className="pointer-events-none absolute start-3.5 size-[18px] text-muted" aria-hidden="true" />
        <span className="sr-only">{t("search")}</span>
        <input
          type="search"
          placeholder={t("search")}
          className="min-h-11 w-full rounded-[var(--radius-field)] border border-transparent bg-[#F4F8F5] ps-11 pe-3.5 text-[15px] focus:border-primary focus:outline-none"
        />
      </label>
      <div className="ms-auto flex flex-wrap items-center gap-2">
        <LanguageSwitcher />
        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-[10px] border border-line-2 bg-white px-3 text-sm font-bold hover:border-primary hover:text-primary-ink"
        >
          {t("viewSite")}
        </Link>
        {email && (
          <span dir="ltr" className="hidden max-w-[220px] truncate text-sm font-semibold text-muted sm:inline">
            {email}
          </span>
        )}
        <form action={signOut}>
          <button
            type="submit"
            aria-label={t("signOut")}
            title={t("signOut")}
            className="inline-flex size-11 items-center justify-center rounded-[var(--radius-field)] border border-line-2 bg-white hover:border-primary hover:text-primary-ink"
          >
            <LogOut className="flip-rtl size-[18px]" aria-hidden="true" />
          </button>
        </form>
      </div>
    </header>
  );
}
