import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export function EmptyState({ icon: Icon, title, body, action }: { icon: LucideIcon; title: string; body?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-[var(--radius-card)] border border-dashed border-[#BFD9C7] bg-white px-6 py-14 text-center">
      <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-mint text-primary-ink">
        <Icon className="size-7" aria-hidden="true" />
      </span>
      <h3 className="text-lg font-extrabold">{title}</h3>
      {body && <p className="max-w-[460px] text-[15px] leading-relaxed text-muted">{body}</p>}
      {action}
    </div>
  );
}
