import { Lock } from "lucide-react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { connection } from "next/server";
import { Suspense, type ReactNode } from "react";
import { AdminSidebar, AdminSidebarFallback } from "@/components/admin/admin-sidebar";
import { AdminTopbar } from "@/components/admin/admin-topbar";
import { buttonVariants } from "@/components/ui/button";
import { Link, redirect } from "@/i18n/navigation";
import { getAdminContext } from "@/lib/auth/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { signOut } from "../actions";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Metadata");
  return { title: t("adminTitle"), robots: { index: false, follow: false } };
}

export default function AdminPanelLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-wrap bg-admin lg:flex-nowrap">
      <Suspense fallback={<AdminSidebarFallback />}>
        <AdminSidebar />
      </Suspense>
      <div className="flex min-w-0 flex-[999_1_560px] flex-col">
        <Suspense fallback={<AdminLoading />}>
          <AdminSession>{children}</AdminSession>
        </Suspense>
      </div>
    </div>
  );
}

/**
 * Server-side check for every admin page (the proxy check is only optimistic):
 * signed in AND holding at least one admin role. Each query is still limited
 * by row-level security in the database.
 */
async function AdminSession({ children }: { children: ReactNode }) {
  // Admin pages are always per-request (session + token expiry checks use the current time).
  await connection();
  const locale = await getLocale();
  if (!isSupabaseConfigured()) return redirect({ href: "/admin/login", locale });

  const ctx = await getAdminContext();
  if (ctx.status === "signed-out") return redirect({ href: "/admin/login", locale });
  if (ctx.status === "no-role") return <AccessDenied email={ctx.email} />;

  return (
    <>
      <AdminTopbar email={ctx.email} />
      <main id="main" className="flex flex-col gap-6 px-[clamp(16px,2.4vw,32px)] pt-7 pb-12">
        {children}
      </main>
    </>
  );
}

async function AccessDenied({ email }: { email: string | null }) {
  const t = await getTranslations("Admin.denied");
  return (
    <main id="main" className="flex flex-1 items-center justify-center px-4 py-16">
      <div className="flex w-full max-w-[520px] flex-col items-center gap-4 rounded-[var(--radius-card)] border border-line bg-white p-10 text-center shadow-[var(--shadow-soft)]">
        <span className="inline-flex size-[72px] items-center justify-center rounded-3xl bg-danger-soft text-[#9A2017]">
          <Lock className="size-9" aria-hidden="true" />
        </span>
        <span className="text-sm font-extrabold text-muted" dir="ltr">
          403
        </span>
        <h1 className="tight text-[26px] font-extrabold">{t("title")}</h1>
        <p className="text-muted">{t("body")}</p>
        {email && (
          <p dir="ltr" className="text-sm font-semibold text-ink-2">
            {email}
          </p>
        )}
        <div className="flex flex-wrap justify-center gap-2.5">
          <Link href="/" className={buttonVariants({ variant: "ghost" })}>
            {t("toSite")}
          </Link>
          <form action={signOut}>
            <button type="submit" className={buttonVariants()}>
              {t("signOut")}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}

function AdminLoading() {
  return (
    <div aria-busy="true" className="flex flex-col gap-6 p-8">
      <div className="h-11 w-full max-w-[460px] animate-pulse rounded-xl bg-white" />
      <div className="h-40 animate-pulse rounded-[var(--radius-card)] bg-white" />
    </div>
  );
}
