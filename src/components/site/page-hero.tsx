import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/** Mint→peach page header with breadcrumb, used by every inner public page. */
export function PageHero({
  crumb,
  eyebrow,
  title,
  lead,
  children,
}: {
  crumb: string;
  eyebrow?: string;
  title: string;
  lead?: string;
  children?: ReactNode;
}) {
  const t = useTranslations("Nav");
  return (
    <section className="scene relative border-b border-line bg-[linear-gradient(135deg,#E3F4E8_0%,#F6FBF7_55%,#FFEBD6_100%)]">
      <PatternMark className="pointer-events-none absolute -top-40 -end-32 size-[520px] opacity-30" />
      <div className="rise relative mx-auto flex w-full max-w-[1200px] flex-col gap-5 px-4 py-14 sm:px-6 sm:py-16">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm font-semibold text-muted">
          <Link href="/" className="hover:text-primary-ink">
            {t("home")}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-ink">{crumb}</span>
        </nav>
        {eyebrow && (
          <span className="self-start rounded-full bg-white px-3 py-1.5 text-[13.5px] font-bold text-primary-ink">{eyebrow}</span>
        )}
        <h1 className="tight max-w-[860px] text-[clamp(32px,4.6vw,56px)] leading-[1.08] font-extrabold">{title}</h1>
        {lead && <p className="max-w-[680px] text-[clamp(16px,1.4vw,19px)] leading-relaxed text-[#3E5146]">{lead}</p>}
        {children}
      </div>
    </section>
  );
}

/**
 * Eight-point geometric ornament (decorative). It draws itself, then turns
 * gently with scrolling, so its parent needs `scene` (see motion.css).
 */
export function PatternMark({ className, stroke = "#178A43" }: { className?: string; stroke?: string }) {
  return (
    <svg className={cn("pattern-mark", className)} viewBox="0 0 200 200" aria-hidden="true">
      <g fill="none" stroke={stroke} strokeWidth="0.6">
        <rect pathLength="1" x="40" y="40" width="120" height="120" />
        <rect pathLength="1" x="40" y="40" width="120" height="120" transform="rotate(45 100 100)" />
        <circle pathLength="1" cx="100" cy="100" r="60" />
        <circle pathLength="1" cx="100" cy="100" r="85" />
      </g>
    </svg>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  lead,
  action,
  tone = "mint",
  id,
}: {
  eyebrow?: string;
  title: string;
  id?: string;
  lead?: string;
  action?: ReactNode;
  tone?: "mint" | "white" | "peach" | "dark";
}) {
  const toneClass = {
    mint: "bg-mint text-primary-ink",
    white: "bg-white text-primary-ink",
    peach: "bg-peach text-accent-ink",
    dark: "bg-mint/10 text-[#BFE6CB]",
  }[tone];
  return (
    <div className="reveal flex flex-wrap items-end justify-between gap-6">
      <div className="flex max-w-[640px] flex-col gap-3.5">
        {eyebrow && <span className={`self-start rounded-full px-3 py-1.5 text-[13.5px] font-bold ${toneClass}`}>{eyebrow}</span>}
        <h2 id={id} className="tight text-[clamp(28px,3.4vw,44px)] leading-[1.12] font-extrabold">{title}</h2>
        {lead && <p className="text-[17px] leading-relaxed text-muted">{lead}</p>}
      </div>
      {action}
    </div>
  );
}
