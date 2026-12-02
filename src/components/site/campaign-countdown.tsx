"use client";

import { CalendarPlus } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

type Phase = { kind: "before"; days: number; hours: number; minutes: number } | { kind: "now" } | { kind: "after" };

function phaseAt(start: number, end: number, now: number): Phase {
  if (now >= end) return { kind: "after" };
  if (now >= start) return { kind: "now" };
  const mins = Math.ceil((start - now) / 60_000);
  return { kind: "before", days: Math.floor(mins / 1440), hours: Math.floor((mins % 1440) / 60), minutes: mins % 60 };
}

/** Live countdown to the campaign's Fajr (computed in the browser). */
export function CampaignCountdown({ start, end, tone = "dark" }: { start: string; end: string; tone?: "dark" | "light" }) {
  const t = useTranslations("Campaign");
  const [phase, setPhase] = useState<Phase | null>(null);

  useEffect(() => {
    const s = Date.parse(start);
    const e = Date.parse(end);
    const tick = () => setPhase(phaseAt(s, e, Date.now()));
    const first = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 30_000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, [start, end]);

  const box = cn(
    "flex min-w-[64px] flex-col items-center rounded-2xl px-3 py-2",
    tone === "dark" ? "bg-white/10 text-white" : "bg-mint text-primary-deep",
  );
  const unit = cn("text-[12px] font-bold", tone === "dark" ? "text-[#D6EBDD]" : "text-muted");

  if (!phase) return <div className="h-[64px]" aria-hidden="true" />;
  if (phase.kind !== "before") {
    return (
      <p role="status" className={cn("rounded-2xl px-4 py-3 text-[16px] font-extrabold", tone === "dark" ? "bg-accent text-ink" : "bg-mint text-primary-deep")}>
        {phase.kind === "now" ? t("countdownNow") : t("countdownAfter")}
      </p>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-2" role="timer" aria-label={t("countdownLabel")}>
      {[
        { v: phase.days, u: t("days") },
        { v: phase.hours, u: t("hours") },
        { v: phase.minutes, u: t("minutes") },
      ].map((x) => (
        <span key={x.u} className={box}>
          {/* A new key replays the animation when the number changes. */}
          <strong key={x.v} className="tick-in text-[24px] leading-tight font-extrabold tabular-nums" dir="ltr">
            {x.v}
          </strong>
          <span className={unit}>{x.u}</span>
        </span>
      ))}
    </div>
  );
}

/** Adds the campaign to the phone's calendar (.ics, with reminders) or to Google Calendar. */
export function AddToCalendar({ ics, google, tone = "dark" }: { ics: string; google: string; tone?: "dark" | "light" }) {
  const t = useTranslations("Campaign");
  const cls = cn(
    "inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-field)] px-4 text-[15px] font-bold transition-colors",
    tone === "dark" ? "border border-white/40 text-white hover:bg-white/10" : "border border-line-2 bg-white text-ink hover:border-primary hover:text-primary-ink",
  );
  return (
    <div className="flex flex-wrap gap-2.5">
      <a href={ics} download className={cls}>
        <CalendarPlus className="size-[18px]" aria-hidden="true" />
        {t("addToCalendar")}
      </a>
      <a href={google} target="_blank" rel="noopener noreferrer" className={cls}>
        {t("addToGoogle")}
      </a>
    </div>
  );
}
