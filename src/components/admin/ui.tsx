import { ArrowLeft, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/** Server-safe building blocks shared by all admin screens. */

export function AdminPageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="rise-item flex flex-wrap items-end justify-between gap-4">
      <div className="flex min-w-0 flex-col gap-1.5">
        <h1 className="tight text-[clamp(26px,2.6vw,32px)] font-extrabold">{title}</h1>
        {subtitle && <p className="max-w-[720px] text-[15px] text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}

export function AdminCard({ title, actions, children, className }: { title?: string; actions?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn("rise-item flex flex-col gap-4 rounded-[var(--radius-card)] border border-line bg-white p-[clamp(16px,2vw,24px)]", className)}>
      {(title || actions) && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          {title && <h2 className="text-lg font-extrabold">{title}</h2>}
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

const tones = {
  green: "bg-mint text-primary-ink",
  amber: "bg-peach text-[#8A4A0B]",
  red: "bg-danger-soft text-[#9A2017]",
  grey: "bg-[#EEF2EF] text-[#4A5C51]",
  blue: "bg-[#E6F0FB] text-[#1D4E89]",
} as const;
export type Tone = keyof typeof tones;

export function StatusBadge({ tone, children }: { tone: Tone; children: ReactNode }) {
  return <span className={cn("inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[12.5px] font-bold whitespace-nowrap", tones[tone])}>{children}</span>;
}

export function DataTable({ head, children, caption }: { head: ReactNode[]; children: ReactNode; caption: string }) {
  return (
    <div className="overflow-x-auto rounded-[var(--radius-card)] border border-line bg-white">
      <table className="w-full min-w-[640px] border-collapse text-start text-[14.5px]">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-line bg-soft">
            {head.map((h, i) => (
              <th key={i} scope="col" className="px-4 py-3 text-start text-[13px] font-extrabold whitespace-nowrap text-muted">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="[&>tr]:border-b [&>tr]:border-line [&>tr:last-child]:border-0 [&_td]:px-4 [&_td]:py-3 [&_td]:align-middle">{children}</tbody>
      </table>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, body, action }: { icon: LucideIcon; title: string; body?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-[var(--radius-card)] border border-dashed border-[#BFD9C7] bg-white px-6 py-14 text-center">
      <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-mint text-primary-ink">
        <Icon className="size-7" aria-hidden="true" />
      </span>
      <h2 className="text-lg font-extrabold">{title}</h2>
      {body && <p className="max-w-[460px] text-[15px] text-muted">{body}</p>}
      {action}
    </div>
  );
}

export function StatCard({ icon: Icon, label, value, hint, tone = "green" }: { icon: LucideIcon; label: string; value: number | string; hint?: string; tone?: Tone }) {
  return (
    <div className="flex items-start gap-3.5 rounded-[var(--radius-card)] border border-line bg-white p-5">
      <span className={cn("inline-flex size-11 shrink-0 items-center justify-center rounded-[13px]", tones[tone])}>
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="text-[13.5px] font-semibold text-muted">{label}</span>
        <strong className="text-[26px] leading-tight font-extrabold tabular-nums">{value}</strong>
        {hint && <span className="text-[12.5px] text-muted">{hint}</span>}
      </span>
    </div>
  );
}

export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="inline-flex min-h-11 items-center gap-1.5 self-start text-sm font-bold text-primary-ink hover:text-primary-hover">
      <ArrowLeft className="flip-rtl size-4" aria-hidden="true" />
      {children}
    </Link>
  );
}
