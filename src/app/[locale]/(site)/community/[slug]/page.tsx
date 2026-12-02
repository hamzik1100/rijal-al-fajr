import { Building2, Info, Lock, Users } from "lucide-react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { GroupMembershipButton } from "@/components/account/member-actions";
import { EventRow } from "@/components/site/cards";
import { MediaImage } from "@/components/site/media-image";
import { Link } from "@/i18n/navigation";
import { getEventCategories, getGroup } from "@/lib/data/public";
import { localized, toParagraphs } from "@/lib/i18n/localized";

type Params = Promise<{ locale: string; slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug, locale } = await params;
  const group = await getGroup(slug);
  if (!group) return {};
  return { title: localized(group.name, locale), description: localized(group.description, locale).slice(0, 160) || undefined };
}

export default function GroupPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<div aria-busy="true" className="mx-auto h-[60vh] w-full max-w-[1200px] animate-pulse px-4" />}>
      {params.then(({ slug }) => (
        <GroupProfile slug={slug} />
      ))}
    </Suspense>
  );
}

async function GroupProfile({ slug }: { slug: string }) {
  const [group, t, tNav, tCards, locale, eventCategories] = await Promise.all([
    getGroup(slug),
    getTranslations("Community"),
    getTranslations("Nav"),
    getTranslations("Cards"),
    getLocale(),
    getEventCategories(),
  ]);
  if (!group) notFound();

  const name = localized(group.name, locale);
  const description = toParagraphs(localized(group.description, locale));

  return (
    <article className="mx-auto flex w-full max-w-[1200px] flex-col gap-8 px-4 pt-7 pb-[clamp(64px,8vw,104px)] sm:px-6">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm font-semibold text-muted">
        <Link href="/" className="hover:text-primary-ink">{tNav("home")}</Link>
        <span aria-hidden="true">/</span>
        <Link href="/community" className="hover:text-primary-ink">{tNav("community")}</Link>
        <span aria-hidden="true">/</span>
        <span className="text-ink">{name}</span>
      </nav>

      <header className="overflow-hidden rounded-[28px] border border-line bg-white">
        <MediaImage path={group.imagePath} alt={name} icon={Users} warm className="h-[200px]" sizes="100vw" priority />
        <div className="flex flex-wrap items-end justify-between gap-5 px-[clamp(20px,3vw,36px)] py-6">
          <div className="flex flex-col gap-1.5">
            <h1 className="tight text-[clamp(28px,3.4vw,40px)] font-extrabold">{name}</h1>
            {group.districtName && <span className="text-[15px] text-muted">{localized(group.districtName, locale)}</span>}
          </div>
          <span className="inline-flex items-center gap-2 text-sm font-bold text-primary-ink">
            <span className="size-2 rounded-full bg-bright" aria-hidden="true" />
            {group.joinPolicy === "open" ? tCards("openToJoin") : tCards("joinOnRequest")}
          </span>
        </div>
      </header>

      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#CFE6D7] bg-[#F3FAF5] px-4 py-3.5">
        <Info className="size-5 shrink-0 text-primary-ink" aria-hidden="true" />
        <span className="flex-1 text-[15px] font-semibold text-[#24402F]">{t("joinVoluntary")}</span>
        <GroupMembershipButton groupId={group.id} />
      </div>

      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-8">
          <section className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-line bg-white p-6">
            <h2 className="text-xl font-extrabold">{t("aboutGroup")}</h2>
            {description.length ? (
              description.map((p, i) => (
                <p key={i} className="text-[16.5px] leading-relaxed text-[#3E5146]">{p}</p>
              ))
            ) : (
              <p className="text-muted">{t("noDescription")}</p>
            )}
          </section>
          <section className="flex flex-col gap-3.5">
            <h2 className="text-xl font-extrabold">{t("activities")}</h2>
            {group.events.length ? (
              group.events.map((e) => <EventRow key={e.id} event={e} categories={eventCategories} />)
            ) : (
              <p className="text-muted">{t("noActivities")}</p>
            )}
          </section>
          <p className="flex items-start gap-3.5 rounded-2xl border border-dashed border-[#BFD9C7] bg-soft px-5 py-4">
            <Lock className="mt-0.5 size-5 shrink-0 text-primary-ink" aria-hidden="true" />
            <span className="flex flex-col gap-1">
              <strong>{t("privateTitle")}</strong>
              <span className="text-[15px] leading-relaxed text-muted">{t("privateBody")}</span>
            </span>
          </p>
        </div>
        <aside className="flex flex-col gap-4 lg:sticky lg:top-6">
          {group.mosqueName && group.mosqueSlug && (
            <Link
              href={`/mosques/${group.mosqueSlug}`}
              className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-line bg-white p-5 transition-shadow hover:shadow-[var(--shadow-lift)]"
            >
              <span className="text-[13px] font-bold text-muted">{t("mosque")}</span>
              <span className="flex items-center gap-3">
                <span className="inline-flex size-10 items-center justify-center rounded-[11px] bg-mint text-primary-ink">
                  <Building2 className="size-5" aria-hidden="true" />
                </span>
                <strong>{localized(group.mosqueName, locale)}</strong>
              </span>
            </Link>
          )}
        </aside>
      </div>
    </article>
  );
}
