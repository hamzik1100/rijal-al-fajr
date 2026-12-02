import { Check } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { PatternMark } from "./page-hero";

/** Two-panel layout for member sign-up / sign-in pages. */
export function AuthShell({ title, lead, children }: { title: string; lead: string; children: ReactNode }) {
  const t = useTranslations("Auth");
  const promises = [t("promise.free"), t("promise.location"), t("promise.tracking"), t("promise.delete")];
  return (
    <div className="flex flex-wrap">
      <aside className="scene relative flex min-h-[340px] flex-[1_1_420px] flex-col justify-between gap-10 bg-[linear-gradient(180deg,#0F5C2E_0%,#13261C_100%)] p-[clamp(32px,5vw,72px)] text-white">
        <PatternMark className="pointer-events-none absolute -top-40 -end-40 size-[520px] opacity-15" stroke="#E3F4E8" />
        <div className="relative flex flex-col gap-5">
          <span lang="ar" dir="rtl" className="font-naskh text-[clamp(30px,3.4vw,44px)] leading-normal font-bold text-[#FFD3A8]">
            رجال الفجر
          </span>
          <h1 className="tight text-[clamp(30px,3.4vw,44px)] leading-tight font-extrabold">{title}</h1>
          <p className="max-w-[460px] text-[17px] leading-relaxed text-[#D6EBDD]">{lead}</p>
        </div>
        <ul className="relative flex flex-col gap-3">
          {promises.map((p) => (
            <li key={p} className="flex items-center gap-3 text-[15.5px] font-semibold text-mint">
              <span className="inline-flex size-[26px] shrink-0 items-center justify-center rounded-full bg-accent/20">
                <Check className="size-3.5 text-[#F7A85C]" strokeWidth={3} aria-hidden="true" />
              </span>
              {p}
            </li>
          ))}
        </ul>
      </aside>
      <div className="flex flex-[1.2_1_520px] justify-center px-[clamp(16px,5vw,72px)] py-[clamp(28px,5vw,72px)]">
        <div className="flex w-full max-w-[520px] flex-col gap-6">{children}</div>
      </div>
    </div>
  );
}
