import { AlertCircle, Check } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export const fieldClass =
  "min-h-12 w-full rounded-[var(--radius-field)] border border-line-2 bg-white px-3.5 py-2.5 text-base text-ink focus:border-primary focus:shadow-[0_0_0_4px_rgb(34_160_75/0.15)] focus:outline-none aria-[invalid=true]:border-danger";

export function Field({ id, label, error, hint, children }: { id: string; label: string; error?: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-[14.5px] font-bold">
        {label}
      </label>
      {children}
      {error ? (
        <span id={`${id}-error`} className="flex items-center gap-1.5 text-[13.5px] font-semibold text-danger">
          <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
          {error}
        </span>
      ) : hint ? (
        <span id={`${id}-hint`} className="text-[13.5px] text-muted">
          {hint}
        </span>
      ) : null}
    </div>
  );
}

export function FormAlert({ children, tone = "error" }: { children: ReactNode; tone?: "error" | "success" | "info" }) {
  const toneClass = {
    error: "border-[#F5C9C5] bg-danger-soft text-[#9A2017]",
    success: "border-[#BFE0C9] bg-mint text-primary-deep",
    info: "border-[#FBDDBD] bg-[#FFF7EE] text-[#5A3409]",
  }[tone];
  const Icon = tone === "success" ? Check : AlertCircle;
  return (
    <div role={tone === "error" ? "alert" : "status"} className={cn("flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm font-semibold", toneClass)}>
      <Icon className="mt-0.5 size-[18px] shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </div>
  );
}
