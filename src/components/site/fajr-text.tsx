import { BookOpen, Quote, ScrollText } from "lucide-react";
import type { FajrText } from "@/lib/content/fajr-texts";
import { cn } from "@/lib/utils";

const ICON = { quran: BookOpen, hadith: ScrollText, saying: Quote } as const;
const TONE = {
  quran: "border-[#CFE6D7] bg-[linear-gradient(180deg,#F3FAF5_0%,#FFFFFF_100%)]",
  hadith: "border-[#FBDDBD] bg-[linear-gradient(180deg,#FFF7EE_0%,#FFFFFF_100%)]",
  saying: "border-line bg-white",
} as const;

/**
 * One verse / hadith / saying. The Arabic text always shows (in Naskh); on the
 * English site its meaning follows underneath.
 */
export function FajrTextCard({ text, locale, size = "md", className }: { text: FajrText; locale: string; size?: "md" | "lg"; className?: string }) {
  const Icon = ICON[text.kind];
  const open = text.kind === "quran" ? "﴿" : "«";
  const close = text.kind === "quran" ? "﴾" : "»";
  return (
    <figure className={cn("flex h-full flex-col gap-4 rounded-[var(--radius-card)] border p-6", TONE[text.kind], className)}>
      <span
        className={cn(
          "inline-flex size-10 items-center justify-center rounded-xl",
          text.kind === "quran" ? "bg-mint text-primary-ink" : text.kind === "hadith" ? "bg-peach text-[#B4600F]" : "bg-[#EEF2EF] text-ink-2",
        )}
      >
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <blockquote
        lang="ar"
        dir="rtl"
        className={cn(
          "font-naskh leading-[2] text-ink",
          size === "lg" ? "text-[clamp(24px,2.6vw,34px)]" : "text-[clamp(19px,1.7vw,23px)]",
          text.kind === "quran" && "text-primary-deep",
        )}
      >
        <span className="text-accent-ink">{open}</span>
        {text.ar}
        <span className="text-accent-ink">{close}</span>
      </blockquote>
      {locale !== "ar" && <p className="text-[15.5px] leading-relaxed text-[#3E5146] italic">{text.en}</p>}
      <figcaption className="mt-auto text-[13.5px] font-bold text-accent-ink">{locale === "ar" ? text.source.ar : text.source.en}</figcaption>
    </figure>
  );
}
