import { SearchX } from "lucide-react";
import { useTranslations } from "next-intl";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

export default function NotFound() {
  const t = useTranslations("NotFound");
  return (
    <main id="main" className="flex flex-1 items-center justify-center px-4 py-24">
      <div className="flex w-full max-w-[520px] flex-col items-center gap-4 rounded-[var(--radius-card)] border border-line bg-white p-10 text-center shadow-[var(--shadow-soft)]">
        <span className="inline-flex size-[72px] items-center justify-center rounded-3xl bg-mint text-primary-ink">
          <SearchX className="size-9" aria-hidden="true" />
        </span>
        <span className="text-sm font-extrabold text-muted" dir="ltr">
          404
        </span>
        <h1 className="tight text-[28px] font-extrabold">{t("title")}</h1>
        <p className="text-muted">{t("body")}</p>
        <Link href="/" className={buttonVariants()}>
          {t("home")}
        </Link>
      </div>
    </main>
  );
}
