import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { AuthShell } from "@/components/site/auth-shell";
import { SignUpForm } from "./sign-up-form";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Auth");
  return { title: t("joinTitle"), robots: { index: false } };
}

export default function JoinPage() {
  const t = useTranslations("Auth");
  return (
    <AuthShell title={t("joinPanelTitle")} lead={t("joinPanelLead")}>
      <div className="flex flex-col gap-1.5">
        <h2 className="tight text-[28px] font-extrabold">{t("joinTitle")}</h2>
        <p className="text-[15px] text-muted">{t("joinLead")}</p>
      </div>
      <SignUpForm />
    </AuthShell>
  );
}
