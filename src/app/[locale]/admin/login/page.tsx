import { ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { BrandMark } from "@/components/brand-mark";
import { LanguageSwitcher } from "@/components/language-switcher";
import { Link } from "@/i18n/navigation";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { LoginForm } from "./login-form";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Admin.login");
  return { title: t("title"), robots: { index: false, follow: false } };
}

export default function AdminLoginPage() {
  const t = useTranslations();
  const configured = isSupabaseConfigured();

  return (
    <div className="flex min-h-screen flex-wrap bg-admin">
      <aside className="relative flex min-h-[320px] flex-[1_1_420px] flex-col justify-between gap-9 overflow-hidden bg-[linear-gradient(170deg,#0F5C2E_0%,#13261C_100%)] p-[clamp(28px,4vw,56px)] text-white">
        <Link href="/" className="flex items-center gap-3 text-white">
          <BrandMark tone="glass" />
          <span className="flex flex-col leading-tight">
            <strong className="text-lg">{t("Brand.name")}</strong>
            <span className="text-[13px] font-bold text-[#FFD3A8]">{t("Admin.label")}</span>
          </span>
        </Link>
        <div className="flex max-w-[460px] flex-col gap-4">
          <h1 className="tight text-[clamp(28px,3vw,40px)] leading-tight font-extrabold">{t("Admin.login.panelTitle")}</h1>
          <p className="text-[16.5px] leading-relaxed text-[#D6EBDD]">{t("Admin.login.panelBody")}</p>
        </div>
        <p className="flex items-start gap-3 text-[14.5px] font-semibold text-mint">
          <ShieldCheck className="mt-0.5 size-5 shrink-0 text-[#8FD1A5]" aria-hidden="true" />
          {t("Admin.principle")}
        </p>
      </aside>

      <main id="main" className="flex flex-[1.1_1_480px] flex-col p-[clamp(20px,4vw,48px)]">
        <div className="flex items-center justify-between gap-3">
          <Link href="/" className="min-h-11 content-center text-sm font-bold text-primary-ink">
            {t("Admin.login.backToSite")}
          </Link>
          <LanguageSwitcher />
        </div>
        <div className="flex flex-1 items-center justify-center py-8">
          <div className="flex w-full max-w-[440px] flex-col gap-5 rounded-[var(--radius-card)] border border-line bg-white p-[clamp(24px,3vw,36px)] shadow-[0_24px_60px_rgb(19_38_28/0.08)]">
            <div className="flex flex-col gap-1.5">
              <h2 className="tight text-[26px] font-extrabold">{t("Admin.login.title")}</h2>
              <p className="text-[14.5px] text-muted">{t("Admin.login.subtitle")}</p>
            </div>
            {!configured && (
              <div role="status" className="rounded-xl border border-[#FBDDBD] bg-[#FFF7EE] px-3.5 py-3 text-sm text-[#5A3409]">
                <strong className="block">{t("Admin.notConfigured.title")}</strong>
                {t("Admin.notConfigured.body")}
              </div>
            )}
            <LoginForm />
          </div>
        </div>
      </main>
    </div>
  );
}
