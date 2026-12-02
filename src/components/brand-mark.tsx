import { cn } from "@/lib/utils";

/** Rising-sun brand mark used in the header, footer and admin. */
export function BrandMark({ className, tone = "solid" }: { className?: string; tone?: "solid" | "glass" }) {
  return (
    <span
      className={cn(
        "inline-flex size-11 shrink-0 items-center justify-center rounded-[13px]",
        tone === "solid"
          ? "bg-[linear-gradient(145deg,#22A04B_0%,#178A43_55%,#0F5C2E_100%)] shadow-[0_6px_16px_rgb(23_138_67/0.28)]"
          : "bg-white/10",
        className,
      )}
      aria-hidden="true"
    >
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2v5" />
        <path d="M4.9 9.9l1.4 1.4" />
        <path d="M19.1 9.9l-1.4 1.4" />
        <path d="M2 18h2" />
        <path d="M20 18h2" />
        <path d="M16 18a4 4 0 0 0-8 0" />
        <path d="M2 22h20" />
        <path d="M9 5l3-3 3 3" />
      </svg>
    </span>
  );
}
