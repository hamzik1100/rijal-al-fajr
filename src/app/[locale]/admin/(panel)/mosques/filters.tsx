"use client";

import { Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { VERIFICATION_STATUSES } from "@/lib/admin/mosques";

const control = "min-h-11 rounded-[var(--radius-field)] border border-line-2 bg-white px-3 text-[15px] font-semibold";

/** GET-style filters for the mosque list (search, city, verification status). */
export function MosqueFilters({ cities, city, status, q }: { cities: { value: string; label: string }[]; city: string; status: string; q: string }) {
  const t = useTranslations("Admin.mosques");
  const tc = useTranslations("Admin.common");
  const router = useRouter();
  const pathname = usePathname();

  const go = (next: Record<string, string>) => {
    const params = new URLSearchParams();
    const merged = { q, city, status, ...next };
    for (const [k, v] of Object.entries(merged)) if (v) params.set(k, v);
    const s = params.toString();
    router.replace(s ? `${pathname}?${s}` : pathname);
  };

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        go({ q: String(new FormData(e.currentTarget).get("q") ?? "").trim() });
      }}
      className="flex flex-wrap items-center gap-2.5"
    >
      <label className="relative flex min-w-[220px] flex-1">
        <span className="sr-only">{tc("search")}</span>
        <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
        <input name="q" defaultValue={q} placeholder={t("searchPlaceholder")} className={`${control} w-full ps-9 font-normal`} />
      </label>
      {cities.length > 1 && (
        <select aria-label={tc("city")} value={city} onChange={(e) => go({ city: e.target.value })} className={control}>
          <option value="">{tc("allCities")}</option>
          {cities.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
        </select>
      )}
      <select aria-label={t("status")} value={status} onChange={(e) => go({ status: e.target.value })} className={control}>
        <option value="">{t("allStatuses")}</option>
        {VERIFICATION_STATUSES.map((s) => <option key={s} value={s}>{t(`statuses.${s}`)}</option>)}
      </select>
    </form>
  );
}
