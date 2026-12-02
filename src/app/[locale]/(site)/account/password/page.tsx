import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { SetPasswordForm } from "@/app/[locale]/admin/set-password/set-password-form";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Auth");
  return { title: t("newPasswordTitle"), robots: { index: false }, referrer: "no-referrer" };
}

/** Reached from a password-reset email (via /auth/callback, which sets the session). */
export default function MemberPasswordPage() {
  const t = useTranslations("Auth");
  return (
    <section className="mx-auto flex w-full max-w-[480px] flex-col gap-5 px-4 py-16">
      <div className="flex flex-col gap-1.5">
        <h1 className="tight text-[28px] font-extrabold">{t("newPasswordTitle")}</h1>
        <p className="text-[15px] text-muted">{t("newPasswordLead")}</p>
      </div>
      <div className="rounded-[var(--radius-card)] border border-line bg-white p-6">
        <SetPasswordForm redirectTo="/account" />
      </div>
    </section>
  );
}
