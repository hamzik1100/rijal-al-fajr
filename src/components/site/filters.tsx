import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

type Query = Record<string, string | undefined>;

function withQuery(base: string, query: Query, hash?: string) {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) if (v) params.set(k, v);
  const qs = params.toString();
  return `${base}${qs ? `?${qs}` : ""}${hash ? `#${hash}` : ""}`;
}

/** Filter chips rendered as links, so filters work without JavaScript and are shareable. */
export function FilterChips({
  label,
  base,
  param,
  current,
  options,
  keep = {},
  hash,
}: {
  label: string;
  base: string;
  param: string;
  current?: string;
  options: { value?: string; label: string }[];
  keep?: Query;
  /** Section id to land on, for filters that are not at the top of the page. */
  hash?: string;
}) {
  return (
    <nav aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => {
        const active = (o.value ?? "") === (current ?? "");
        return (
          <Link
            key={o.value ?? "all"}
            href={withQuery(base, { ...keep, [param]: o.value }, hash)}
            aria-current={active ? "true" : undefined}
            className={cn(
              "inline-flex min-h-10 items-center rounded-full border px-4 text-sm font-semibold transition-colors",
              active ? "border-primary-ink bg-primary-ink text-white" : "border-line-2 bg-white text-ink-2 hover:border-primary hover:text-primary-ink",
            )}
          >
            {o.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function Pagination({
  base,
  page,
  total,
  pageSize,
  query = {},
  hash,
}: {
  base: string;
  page: number;
  total: number;
  pageSize: number;
  query?: Query;
  hash?: string;
}) {
  const t = useTranslations("Common");
  const pages = Math.ceil(total / pageSize);
  if (pages <= 1) return null;
  const link = (p: number) => withQuery(base, { ...query, page: p > 1 ? String(p) : undefined }, hash);
  const btn = "inline-flex size-11 items-center justify-center rounded-xl border border-line-2 bg-white font-bold";
  return (
    <nav aria-label={t("pages")} className="flex items-center justify-center gap-2">
      {page > 1 && (
        <Link href={link(page - 1)} aria-label={t("previous")} className={btn}>
          <ChevronLeft className="flip-rtl size-5" aria-hidden="true" />
        </Link>
      )}
      <span className="px-3 text-sm font-semibold text-muted">{t("pageOf", { page, pages })}</span>
      {page < pages && (
        <Link href={link(page + 1)} aria-label={t("next")} className={btn}>
          <ChevronRight className="flip-rtl size-5" aria-hidden="true" />
        </Link>
      )}
    </nav>
  );
}

export { withQuery };
