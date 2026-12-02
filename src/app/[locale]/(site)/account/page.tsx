import { Building2, CalendarHeart, Download, HandHeart, KeyRound, LogOut, ShieldAlert, UserRound, Users } from "lucide-react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { connection } from "next/server";
import type { ReactNode } from "react";
import { Suspense } from "react";
import { ClearMosqueButton, DeleteAccountForm, ProfileForm, WithdrawVolunteerButton } from "@/components/account/account-forms";
import { GroupMembershipButton, InterestButton } from "@/components/account/member-actions";
import { buttonVariants } from "@/components/ui/button";
import { Link, redirect } from "@/i18n/navigation";
import { getCities, getDistricts } from "@/lib/data/public";
import { formatDate } from "@/lib/format";
import { localized } from "@/lib/i18n/localized";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { signOutMember } from "../auth-actions";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Account");
  return { title: t("title"), robots: { index: false } };
}

export default function AccountPage() {
  return (
    <Suspense fallback={<div aria-busy="true" className="mx-auto h-[70vh] w-full max-w-[1000px] animate-pulse px-4" />}>
      <AccountContent />
    </Suspense>
  );
}

function Section({ id, icon: Icon, title, lead, children }: { id: string; icon: typeof Users; title: string; lead?: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-5 rounded-[var(--radius-card)] border border-line bg-white p-[clamp(20px,3vw,32px)]">
      <div className="flex items-start gap-3.5">
        <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-[13px] bg-mint text-primary-ink">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <div className="flex flex-col gap-1">
          <h2 id={id} className="text-xl font-extrabold">{title}</h2>
          {lead && <p className="text-[15px] leading-relaxed text-muted">{lead}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

async function AccountContent() {
  await connection();
  const locale = await getLocale();
  if (!isSupabaseConfigured()) return redirect({ href: "/sign-in", locale });

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return redirect({ href: "/sign-in?next=/account", locale });

  const [t, tV, profileRes, groupsRes, interestsRes, volunteerRes, cities, districts] = await Promise.all([
    getTranslations("Account"),
    getTranslations("Volunteer"),
    supabase.from("profiles").select("full_name, locale, city_id, district_id, preferred_mosque_id, deleted_at").eq("id", user.id).maybeSingle(),
    supabase.from("group_members").select("group_id, status, community_groups(slug, name)").eq("user_id", user.id),
    supabase
      .from("event_interests")
      .select("event_id, events(title, starts_at)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase.from("volunteer_profiles").select("status, created_at").eq("user_id", user.id).maybeSingle(),
    getCities(),
    getDistricts(),
  ]);

  const profile = profileRes.data;
  const mosque = profile?.preferred_mosque_id
    ? (await supabase.from("public_mosques").select("slug, name, district_name").eq("id", profile.preferred_mosque_id).maybeSingle()).data
    : null;
  const groups = groupsRes.data ?? [];
  const interests = (interestsRes.data ?? []).filter((i) => i.events);
  const volunteer = volunteerRes.data;

  if (profile?.deleted_at) {
    return (
      <div className="mx-auto flex w-full max-w-[640px] flex-col gap-5 px-4 py-16">
        <h1 className="tight text-[32px] font-extrabold">{t("deletedTitle")}</h1>
        <p className="leading-relaxed text-muted">{t("deletedBody")}</p>
        <form action={signOutMember}>
          <button type="submit" className={buttonVariants({ variant: "ghost" })}>
            <LogOut className="flip-rtl size-[18px]" aria-hidden="true" />
            {t("signOut")}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-[1000px] flex-col gap-6 px-4 pt-10 pb-[clamp(64px,8vw,104px)] sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <h1 className="tight text-[clamp(30px,3.6vw,42px)] font-extrabold">{t("title")}</h1>
          <p className="text-[15px] text-muted" dir="ltr">{user.email}</p>
        </div>
        <form action={signOutMember}>
          <button type="submit" className={buttonVariants({ variant: "ghost", size: "sm" })}>
            <LogOut className="flip-rtl size-4" aria-hidden="true" />
            {t("signOut")}
          </button>
        </form>
      </header>

      <Section id="acc-profile" icon={UserRound} title={t("profileTitle")} lead={t("profileLead")}>
        <ProfileForm
          profile={{
            fullName: profile?.full_name ?? "",
            locale: profile?.locale === "en" ? "en" : "ar",
            cityId: profile?.city_id ?? null,
            districtId: profile?.district_id ?? null,
          }}
          cities={cities}
          districts={districts}
        />
      </Section>

      <Section id="acc-mosque" icon={Building2} title={t("mosqueTitle")} lead={t("mosqueLead")}>
        {mosque?.slug ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-soft px-4 py-3.5">
            <Link href={`/mosques/${mosque.slug}`} className="flex flex-col font-bold hover:text-primary-ink">
              {localized(mosque.name, locale)}
              {mosque.district_name && <span className="text-[13.5px] font-semibold text-muted">{localized(mosque.district_name, locale)}</span>}
            </Link>
            <ClearMosqueButton />
          </div>
        ) : (
          <Empty text={t("noMosque")} href="/mosques" cta={t("findMosque")} />
        )}
      </Section>

      <Section id="acc-groups" icon={Users} title={t("groupsTitle")} lead={t("groupsLead")}>
        {groups.length ? (
          <ul className="flex flex-col gap-2.5">
            {groups.map((g) => (
              <li key={g.group_id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-soft px-4 py-3">
                {g.community_groups ? (
                  <Link href={`/community/${g.community_groups.slug}`} className="font-bold hover:text-primary-ink">
                    {localized(g.community_groups.name, locale)}
                  </Link>
                ) : (
                  <span className="font-bold text-muted">{t("groupUnavailable")}</span>
                )}
                <GroupMembershipButton groupId={g.group_id} />
              </li>
            ))}
          </ul>
        ) : (
          <Empty text={t("noGroups")} href="/community" cta={t("findGroup")} />
        )}
      </Section>

      <Section id="acc-events" icon={CalendarHeart} title={t("eventsTitle")} lead={t("eventsLead")}>
        {interests.length ? (
          <ul className="flex flex-col gap-2.5">
            {interests.map((i) => (
              <li key={i.event_id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-soft px-4 py-3">
                <span className="flex flex-col">
                  <strong>{localized(i.events!.title, locale)}</strong>
                  <span className="text-[13.5px] text-muted">{formatDate(i.events!.starts_at, locale)}</span>
                </span>
                <InterestButton eventId={i.event_id} />
              </li>
            ))}
          </ul>
        ) : (
          <Empty text={t("noEvents")} href="/events" cta={t("findEvents")} />
        )}
      </Section>

      <Section id="acc-volunteer" icon={HandHeart} title={t("volunteerTitle")} lead={t("volunteerLead")}>
        {volunteer ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-soft px-4 py-3.5">
            <span className="flex flex-col gap-0.5">
              <strong>{tV(`status.${volunteer.status}`)}</strong>
              <span className="text-[13.5px] text-muted">{t("volunteerSince", { date: formatDate(volunteer.created_at, locale) })}</span>
            </span>
            <div className="flex flex-wrap gap-2">
              <Link href="/volunteer" className={buttonVariants({ variant: "ghost", size: "sm" })}>
                {t("editVolunteer")}
              </Link>
              <WithdrawVolunteerButton />
            </div>
          </div>
        ) : (
          <Empty text={t("noVolunteer")} href="/volunteer" cta={t("becomeVolunteer")} />
        )}
      </Section>

      <Section id="acc-privacy" icon={KeyRound} title={t("privacyTitle")} lead={t("privacyLead")}>
        <div className="flex flex-wrap gap-2.5">
          <Link href="/account/password" className={buttonVariants({ variant: "ghost", size: "sm" })}>
            <KeyRound className="size-4" aria-hidden="true" />
            {t("changePassword")}
          </Link>
          <a href={`/${locale}/account/export`} download className={buttonVariants({ variant: "ghost", size: "sm" })}>
            <Download className="size-4" aria-hidden="true" />
            {t("exportData")}
          </a>
        </div>
      </Section>

      <Section id="acc-delete" icon={ShieldAlert} title={t("deleteTitle")} lead={t("deleteLead")}>
        <DeleteAccountForm />
      </Section>
    </div>
  );
}

function Empty({ text, href, cta }: { text: string; href: string; cta: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-line-2 px-4 py-3.5">
      <span className="text-[15px] text-muted">{text}</span>
      <Link href={href} className="min-h-11 content-center font-bold text-primary-ink hover:text-primary-hover">
        {cta}
      </Link>
    </div>
  );
}
