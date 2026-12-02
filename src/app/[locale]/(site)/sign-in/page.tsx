import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { AuthShell } from "@/components/site/auth-shell";
import { safeNextPath } from "@/lib/validation/auth";
import { SignInForm } from "./sign-in-form";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Auth");
  return { title: t("signInTitle"), robots: { index: false } };
}

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default function SignInPage({ searchParams }: { searchParams: SearchParams }) {
  const t = useTranslations("Auth");
  return (
    <AuthShell title={t("signInPanelTitle")} lead={t("joinPanelLead")}>
      <Suspense fallback={<div aria-busy="true" className="h-[420px] animate-pulse rounded-[var(--radius-card)] bg-white" />}>
        {searchParams.then((sp) => {
          const next = typeof sp.next === "string" ? safeNextPath(sp.next, "") : "";
          return <SignInForm next={next || undefined} linkError={sp.error === "link"} />;
        })}
      </Suspense>
    </AuthShell>
  );
}
