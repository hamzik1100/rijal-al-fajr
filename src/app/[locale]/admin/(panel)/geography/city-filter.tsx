"use client";

import { useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";

/** Narrows an admin list to one city via `?city=`. */
export function CityFilter({ cities, value }: { cities: { value: string; label: string }[]; value: string }) {
  const t = useTranslations("Admin.common");
  const router = useRouter();
  const pathname = usePathname();
  if (cities.length < 2) return null;
  return (
    <label className="flex items-center gap-2 text-sm font-bold">
      {t("city")}
      <select
        value={value}
        onChange={(e) => router.replace(e.target.value ? `${pathname}?city=${e.target.value}` : pathname)}
        className="min-h-11 rounded-[var(--radius-field)] border border-line-2 bg-white px-3 text-[15px] font-semibold"
      >
        <option value="">{t("allCities")}</option>
        {cities.map((c) => (
          <option key={c.value} value={c.value}>
            {c.label}
          </option>
        ))}
      </select>
    </label>
  );
}
