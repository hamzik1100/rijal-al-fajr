"use client";

import { Sunrise } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { fajrOn, formatPrayerTime, nextFajr } from "@/lib/prayer";
import { cn } from "@/lib/utils";

/**
 * Approximate Fajr adhan time, calculated in the browser (so it is always for
 * today, even on cached pages). With `date` ("YYYY-MM-DD") it shows that day.
 */
export function FajrTime({
  lat,
  lng,
  place,
  date,
  tone = "light",
  className,
}: {
  lat: number;
  lng: number;
  place?: string;
  date?: string;
  tone?: "light" | "dark";
  className?: string;
}) {
  const t = useTranslations("Prayer");
  const locale = useLocale();
  const [label, setLabel] = useState<{ when: "today" | "tomorrow" | "date"; time: string } | null>(null);

  useEffect(() => {
    const update = () => {
      if (date) {
        const [y, m, d] = date.split("-").map(Number);
        setLabel({ when: "date", time: formatPrayerTime(fajrOn(lat, lng, new Date(y, m - 1, d)), locale) });
      } else {
        const next = nextFajr(lat, lng);
        setLabel({ when: next.tomorrow ? "tomorrow" : "today", time: formatPrayerTime(next.time, locale) });
      }
    };
    const first = window.setTimeout(update, 0);
    const id = window.setInterval(update, 60_000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, [lat, lng, date, locale]);

  return (
    <span
      className={cn(
        "inline-flex min-h-11 items-center gap-2.5 rounded-2xl px-4 text-[15px] font-bold",
        tone === "dark" ? "bg-white/10 text-white" : "border border-[#FBDDBD] bg-[#FFF7EE] text-[#3B2A16]",
        className,
      )}
      title={t("approxHint")}
    >
      <Sunrise className={cn("size-5 shrink-0", tone === "dark" ? "text-[#FFD3A8]" : "text-[#B4600F]")} aria-hidden="true" />
      <span>
        {label ? t(label.when, { place: place ?? "" }) : t("loading")}{" "}
        {/* No forced direction: "4:49 ص" must keep Arabic order on the Arabic site. */}
        <strong key={label?.time} className="tick-in inline-block tabular-nums">{label?.time ?? "—"}</strong>
        <span className={cn("ms-1.5 text-[12.5px] font-semibold", tone === "dark" ? "text-[#D6EBDD]" : "text-muted")}>{t("approx")}</span>
      </span>
    </span>
  );
}
