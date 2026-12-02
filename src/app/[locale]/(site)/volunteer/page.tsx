import { CheckCircle2, HandHeart, LogIn, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { connection } from "next/server";
import { Suspense } from "react";
import { VolunteerForm } from "@/components/account/account-forms";
import { PageHero } from "@/components/site/page-hero";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { getCities, getDistricts, getVolunteerSkills } from "@/lib/data/public";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Volunteer");
  return { title: t("title"), description: t("lead") };
}

export default function VolunteerPage() {
  const t = useTranslations("Volunteer");
  const points = [t("point1"), t("point2"), t("point3")];
  return (
    <>
      <PageHero crumb={t("title")} eyebrow={t("eyebrow")} title={t("title")} lead={t("lead")} />
      <div className="mx-auto grid w-full max-w-[1200px] items-start gap-10 px-4 pb-[clamp(64px,8vw,104px)] sm:px-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Suspense fallback={<div aria-busy="true" className="h-[560px] animate-pulse rounded-[var(--radius-card)] bg-white" />}>
          <VolunteerPanel />
        </Suspense>
        <aside className="flex flex-col gap-4 lg:sticky lg:top-6">
          <section className="flex flex-col gap-3.5 rounded-[var(--radius-card)] border border-line bg-white p-5">
            <h2 className="font-extrabold">{t("howTitle")}</h2>
            <ul className="flex flex-col gap-3">
              {points.map((p) => (
                <li key={p} className="flex items-start gap-2.5 text-[15px] leading-relaxed">
                  <CheckCircle2 className="mt-0.5 size-[18px] shrink-0 text-primary-ink" aria-hidden="true" />
                  {p}
                </li>
              ))}
            </ul>
          </section>
          <p className="flex items-start gap-3 rounded-2xl border border-dashed border-[#BFD9C7] bg-soft px-4 py-3.5 text-[14.5px] leading-relaxed text-muted">
            <ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary-ink" aria-hidden="true" />
            {t("privacy")}
          </p>
        </aside>
      </div>
    </>
  );
}

async function VolunteerPanel() {
  await connection();
  const [t, locale] = await Promise.all([getTranslations("Volunteer"), getLocale()]);
  const user = isSupabaseConfigured() ? (await (await createClient()).auth.getUser()).data.user : null;

  if (!user) {
    return (
      <section className="flex flex-col items-start gap-4 rounded-[var(--radius-card)] border border-line bg-white p-[clamp(24px,3vw,36px)]">
        <span className="inline-flex size-14 items-center justify-center rounded-[18px] bg-peach text-[#B4600F]">
          <HandHeart className="size-7" aria-hidden="true" />
        </span>
        <h2 className="text-2xl font-extrabold">{t("signInTitle")}</h2>
        <p className="leading-relaxed text-muted">{t("signInBody")}</p>
        <div className="flex flex-wrap gap-2.5">
          <Link href="/join" className={buttonVariants()}>
            {t("createAccount")}
          </Link>
          <Link href="/sign-in?next=/volunteer" className={buttonVariants({ variant: "ghost" })}>
            <LogIn className="flip-rtl size-[18px]" aria-hidden="true" />
            {t("signIn")}
          </Link>
        </div>
      </section>
    );
  }

  const supabase = await createClient();
  const [cities, districts, skills, profileRes, skillRes] = await Promise.all([
    getCities(),
    getDistricts(),
    getVolunteerSkills(),
    supabase.from("volunteer_profiles").select("city_id, district_id, availability, phone, skills_note, status").eq("user_id", user.id).maybeSingle(),
    supabase.from("volunteer_profile_skills").select("skill_id").eq("user_id", user.id),
  ]);
  const v = profileRes.data;

  return (
    <section className="flex flex-col gap-5 rounded-[var(--radius-card)] border border-line bg-white p-[clamp(20px,3vw,36px)]" lang={locale}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-extrabold">{v ? t("editTitle") : t("formTitle")}</h2>
        {v && (
          <span className="rounded-lg bg-mint px-2.5 py-1 text-[13px] font-bold text-primary-ink">{t(`status.${v.status}`)}</span>
        )}
      </div>
      <VolunteerForm
        current={
          v
            ? {
                cityId: v.city_id,
                districtId: v.district_id,
                availability: v.availability,
                skills: (skillRes.data ?? []).map((s) => s.skill_id),
                phone: v.phone,
                skillsNote: v.skills_note,
              }
            : null
        }
        cities={cities}
        districts={districts}
        skills={skills}
      />
    </section>
  );
}
