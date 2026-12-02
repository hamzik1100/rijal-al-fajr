"use client";

import { Globe } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useParams } from "next/navigation";
import { Suspense, useTransition } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";

const buttonClass =
  "inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-[var(--radius-field)] border border-line-2 bg-white px-3 text-[15px] font-bold text-ink transition-colors hover:border-primary hover:text-primary-ink disabled:opacity-60";

/**
 * Toggles between Arabic and English, keeping the current path.
 * The path is request data, so the interactive part streams in behind <Suspense>;
 * the fallback is the same button (disabled until hydrated).
 */
export function LanguageSwitcher({ className }: { className?: string }) {
  return (
    <Suspense fallback={<SwitcherButton className={className} disabled />}>
      <ActiveSwitcher className={className} />
    </Suspense>
  );
}

function ActiveSwitcher({ className }: { className?: string }) {
  const locale = useLocale() as Locale;
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const [isPending, startTransition] = useTransition();
  const next = routing.locales.find((l) => l !== locale) ?? routing.defaultLocale;

  return (
    <SwitcherButton
      className={className}
      disabled={isPending}
      onClick={() =>
        startTransition(() => {
          // @ts-expect-error -- params always match the current pathname
          router.replace({ pathname, params }, { locale: next });
        })
      }
    />
  );
}

function SwitcherButton({ className, disabled, onClick }: { className?: string; disabled?: boolean; onClick?: () => void }) {
  const t = useTranslations("LanguageSwitcher");
  const locale = useLocale() as Locale;
  const next = routing.locales.find((l) => l !== locale) ?? routing.defaultLocale;
  return (
    <button type="button" aria-label={t("aria")} disabled={disabled} onClick={onClick} className={cn(buttonClass, className)} lang={next}>
      {/* The full name does not fit beside the logo and menu on small phones. */}
      <Globe className="size-[18px] max-[24rem]:hidden" aria-hidden="true" />
      <span className="max-[24rem]:hidden">{t("label")}</span>
      <span className="min-[24rem]:hidden">{t("short")}</span>
    </button>
  );
}
