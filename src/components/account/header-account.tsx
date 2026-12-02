"use client";

import { CircleUser } from "lucide-react";
import { useTranslations } from "next-intl";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { useSession } from "./use-session";

/** Header account area: "My account" when signed in, otherwise sign-in + join. */
export function HeaderAccount() {
  const t = useTranslations("Nav");
  const { user, loading } = useSession();

  if (user) {
    return (
      <Link href="/account" className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "hidden xl:inline-flex")}>
        <CircleUser className="size-[18px]" aria-hidden="true" />
        {t("account")}
      </Link>
    );
  }

  return (
    <div className={cn("hidden items-center gap-2 xl:flex", loading && "invisible")}>
      <Link href="/sign-in" className="min-h-11 content-center px-2 text-[15px] font-bold text-ink hover:text-primary-ink">
        {t("signIn")}
      </Link>
      <Link href="/join" className={buttonVariants({ size: "sm" })}>
        {t("join")}
      </Link>
    </div>
  );
}

/** Account links for the mobile menu. */
export function MobileAccountLinks({ onNavigate }: { onNavigate: () => void }) {
  const t = useTranslations("Nav");
  const { user } = useSession();
  if (user) {
    return (
      <Link href="/account" onClick={onNavigate} className={cn(buttonVariants({ variant: "ghost" }), "mt-2")}>
        <CircleUser className="size-[18px]" aria-hidden="true" />
        {t("account")}
      </Link>
    );
  }
  return (
    <div className="mt-2 grid grid-cols-2 gap-2">
      <Link href="/sign-in" onClick={onNavigate} className={buttonVariants({ variant: "ghost" })}>
        {t("signIn")}
      </Link>
      <Link href="/join" onClick={onNavigate} className={buttonVariants()}>
        {t("join")}
      </Link>
    </div>
  );
}
