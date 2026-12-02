import { Check, ShieldCheck, Sunrise, Users, X } from "lucide-react";
import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { PageHero, PatternMark, SectionHeading } from "@/components/site/page-hero";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("About");
  return { title: t("crumb"), description: t("lead") };
}

const principles = ["voluntary", "choice", "location", "privacy", "rankings", "community"] as const;
const never = ["track", "qr", "points", "rank", "expose", "pressure"] as const;
const roles = ["city", "mosque", "group", "volunteer"] as const;
const keep = ["account", "area", "choices", "volunteer"] as const;
const neverKeep = ["gps", "prayer", "scores", "ads"] as const;
const faq = ["track", "location", "groups", "mosques", "delete"] as const;

export default function AboutPage() {
  const t = useTranslations("About");
  return (
    <>
      <PageHero crumb={t("crumb")} eyebrow={t("eyebrow")} title={t("title")} lead={t("lead")} />

      {/* Mission / vision */}
      <section className="mx-auto grid w-full max-w-[1200px] gap-10 px-4 py-[clamp(64px,8vw,104px)] sm:px-6 lg:grid-cols-2">
        <div className="reveal-grid flex flex-col gap-5">
          <article className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-line bg-white p-7">
            <span className="self-start rounded-lg bg-mint px-2.5 py-1 text-[13px] font-bold text-primary-ink">{t("missionTag")}</span>
            <p className="text-[19px] leading-relaxed font-semibold">{t("mission")}</p>
          </article>
          <article className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-line bg-white p-7">
            <span className="self-start rounded-lg bg-peach px-2.5 py-1 text-[13px] font-bold text-accent-ink">{t("visionTag")}</span>
            <p className="text-[19px] leading-relaxed font-semibold">{t("vision")}</p>
          </article>
        </div>
        <figure className="reveal scene relative flex flex-col justify-between gap-8 rounded-[28px] bg-primary-deep p-[clamp(32px,4vw,52px)] text-white">
          <PatternMark className="pointer-events-none absolute -bottom-36 -end-24 size-[380px] opacity-20" stroke="#FFEBD6" />
          <Sunrise className="size-11 text-accent" strokeWidth={1.6} aria-hidden="true" />
          <blockquote lang="ar" dir="rtl" className="relative font-naskh text-[clamp(28px,3vw,40px)] leading-relaxed font-bold">
            معاً للفجر، وبالمحبة نبني مجتمعاً أقوى
          </blockquote>
          <figcaption lang="en" dir="ltr" className="relative text-[17px] text-[#D6EBDD]">
            Together for Fajr. Stronger Through Community.
          </figcaption>
        </figure>
      </section>

      {/* Principles */}
      <section className="bg-soft">
        <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-10 px-4 py-[clamp(64px,8vw,104px)] sm:px-6">
          <SectionHeading eyebrow={t("principlesEyebrow")} title={t("principlesTitle")} tone="white" />
          <div className="reveal-grid grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {principles.map((p, i) => (
              <article key={p} className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-line bg-white p-7">
                <span
                  className={`inline-flex size-11 items-center justify-center rounded-xl text-[17px] font-extrabold ${i % 2 ? "bg-peach text-accent-ink" : "bg-mint text-primary-ink"}`}
                >
                  {i + 1}
                </span>
                <h3 className="text-[19px] font-extrabold">{t(`principles.${p}.title`)}</h3>
                <p className="text-[15.5px] leading-relaxed text-muted">{t(`principles.${p}.body`)}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Never */}
      <section className="mx-auto w-full max-w-[1200px] px-4 py-[clamp(64px,8vw,104px)] sm:px-6">
        <div className="grid items-start gap-9 rounded-[28px] bg-ink p-[clamp(28px,5vw,56px)] text-white lg:grid-cols-2">
          <div className="flex flex-col gap-4">
            <span className="self-start rounded-full bg-mint/10 px-3 py-1.5 text-[13.5px] font-bold text-[#BFE6CB]">{t("neverEyebrow")}</span>
            <h2 className="tight text-[clamp(28px,3.4vw,44px)] leading-[1.12] font-extrabold">{t("neverTitle")}</h2>
            <p className="text-[17px] leading-relaxed text-[#C9D6CE]">{t("neverBody")}</p>
          </div>
          <ul className="reveal-grid flex flex-col gap-3">
            {never.map((n) => (
              <li key={n} className="flex items-center gap-3.5 rounded-[14px] border border-white/10 bg-white/5 px-4 py-4 font-semibold">
                <span className="inline-flex size-[30px] shrink-0 items-center justify-center rounded-full bg-accent/20">
                  <X className="size-4 text-[#F7A85C]" strokeWidth={2.6} aria-hidden="true" />
                </span>
                {t(`never.${n}`)}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Roles */}
      <section className="mx-auto flex w-full max-w-[1200px] flex-col gap-9 px-4 pb-[clamp(64px,8vw,104px)] sm:px-6">
        <SectionHeading eyebrow={t("rolesEyebrow")} title={t("rolesTitle")} lead={t("rolesBody")} />
        <div className="reveal-grid grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {roles.map((r) => (
            <article key={r} className="flex flex-col gap-2.5 rounded-[var(--radius-card)] border border-line bg-white p-6">
              <span className="inline-flex size-10 items-center justify-center rounded-[11px] bg-mint text-primary-ink">
                <Users className="size-5" aria-hidden="true" />
              </span>
              <h3 className="text-[17px] font-extrabold">{t(`roles.${r}.title`)}</h3>
              <p className="text-[15px] leading-relaxed text-muted">{t(`roles.${r}.body`)}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Privacy */}
      <section className="bg-soft">
        <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-9 px-4 py-[clamp(64px,8vw,104px)] sm:px-6">
          <SectionHeading eyebrow={t("privacyEyebrow")} title={t("privacyTitle")} tone="white" />
          <div className="reveal-grid grid gap-6 md:grid-cols-2">
            <article className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-line bg-white p-7">
              <h3 className="flex items-center gap-2.5 text-[19px] font-extrabold">
                <Check className="size-5 text-primary-ink" aria-hidden="true" />
                {t("keepTitle")}
              </h3>
              <ul className="flex list-disc flex-col gap-2.5 ps-5 leading-relaxed text-ink-2">
                {keep.map((k) => (
                  <li key={k}>{t(`keep.${k}`)}</li>
                ))}
              </ul>
            </article>
            <article className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-line bg-white p-7">
              <h3 className="flex items-center gap-2.5 text-[19px] font-extrabold">
                <ShieldCheck className="size-5 text-[#B4600F]" aria-hidden="true" />
                {t("neverKeepTitle")}
              </h3>
              <ul className="flex list-disc flex-col gap-2.5 ps-5 leading-relaxed text-ink-2">
                {neverKeep.map((k) => (
                  <li key={k}>{t(`neverKeep.${k}`)}</li>
                ))}
              </ul>
            </article>
          </div>
        </div>
      </section>

      {/* FAQ — native disclosure works without JavaScript */}
      <section className="mx-auto flex w-full max-w-[820px] flex-col gap-7 px-4 py-[clamp(64px,8vw,104px)] sm:px-6">
        <div className="flex flex-col items-center gap-3.5 text-center">
          <span className="rounded-full bg-mint px-3 py-1.5 text-[13.5px] font-bold text-primary-ink">{t("faqEyebrow")}</span>
          <h2 className="tight text-[clamp(28px,3.4vw,44px)] font-extrabold">{t("faqTitle")}</h2>
        </div>
        <div className="reveal-grid flex flex-col gap-3">
          {faq.map((f, i) => (
            <details key={f} open={i === 0} className="group rounded-[var(--radius-card)] border border-line bg-white">
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-[17px] font-bold [&::-webkit-details-marker]:hidden">
                {t(`faq.${f}.q`)}
                <span
                  aria-hidden="true"
                  className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-mint text-xl font-bold text-primary-ink transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="px-5 pb-5 leading-relaxed text-muted">{t(`faq.${f}.a`)}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1200px] px-4 pb-[clamp(64px,8vw,104px)] sm:px-6">
        <div className="reveal flex flex-wrap items-center justify-between gap-6 rounded-[28px] border border-[#DCEADF] bg-[linear-gradient(135deg,#E3F4E8_0%,#F6FBF7_55%,#FFEBD6_100%)] p-[clamp(28px,5vw,56px)]">
          <div className="flex max-w-[620px] flex-col gap-2.5">
            <h2 className="tight text-[clamp(26px,3vw,36px)] font-extrabold">{t("ctaTitle")}</h2>
            <p className="text-[17px] text-[#3E5146]">{t("ctaBody")}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/mosques" className={buttonVariants({ size: "lg" })}>
              {t("ctaMosques")}
            </Link>
            <Link href="/contact" className={buttonVariants({ variant: "ghost", size: "lg" })}>
              {t("ctaContact")}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
