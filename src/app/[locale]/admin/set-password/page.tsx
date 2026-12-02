import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { BrandMark } from "@/components/brand-mark";
import { LanguageSwitcher } from "@/components/language-switcher";
import { SetPasswordForm } from "./set-password-form";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Admin.setPassword");
  return { title: t("title"), robots: { index: false, follow: false }, referrer: "no-referrer" };
}

export default function SetPasswordPage() {
  const t = useTranslations();
  return (
    <main
      id="main"
      className="flex min-h-screen flex-col items-center justify-center gap-6 bg-[linear-gradient(135deg,#E3F4E8_0%,#F6FBF7_55%,#FFEBD6_100%)] px-4 py-10"
    >
      <div className="flex w-full max-w-[480px] items-center justify-between">
        <span className="flex items-center gap-2.5">
          <BrandMark className="size-10 rounded-xl" />
          <strong>
            {t("Brand.name")} · {t("Admin.label")}
          </strong>
        </span>
        <LanguageSwitcher />
      </div>
      <div className="flex w-full max-w-[480px] flex-col gap-[18px] rounded-[var(--radius-card)] border border-line bg-white p-[clamp(24px,3vw,36px)] shadow-[0_24px_60px_rgb(19_38_28/0.08)]">
        <div className="flex flex-col gap-1.5">
          <h1 className="tight text-[26px] font-extrabold">{t("Admin.setPassword.title")}</h1>
          <p className="text-[14.5px] text-muted">{t("Admin.setPassword.subtitle")}</p>
        </div>
        <SetPasswordForm />
      </div>
    </main>
  );
}
