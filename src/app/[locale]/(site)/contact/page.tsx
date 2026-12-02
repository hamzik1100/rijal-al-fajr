import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { PageHero } from "@/components/site/page-hero";
import { getPublicSettings } from "@/lib/data/public";
import { localized } from "@/lib/i18n/localized";
import { ContactForm } from "./contact-form";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Contact");
  return { title: t("title"), description: t("lead") };
}

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const faqKeys = ["track", "location", "mosques", "delete"] as const;

export default function ContactPage({ searchParams }: { searchParams: SearchParams }) {
  const t = useTranslations("Contact");
  const tAbout = useTranslations("About");
  return (
    <>
      <PageHero crumb={t("crumb")} title={t("title")} lead={t("lead")} />
      <section className="mx-auto grid w-full max-w-[1200px] items-start gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <Suspense fallback={<div aria-busy="true" className="h-[520px] animate-pulse rounded-[var(--radius-card)] bg-white" />}>
          {searchParams.then((sp) => (
            <ContactForm initialSubject={Array.isArray(sp.subject) ? sp.subject[0] : sp.subject} />
          ))}
        </Suspense>
        <ContactDetails />
      </section>
      <section className="bg-soft">
        <div className="mx-auto flex w-full max-w-[820px] flex-col gap-5 px-4 py-14 sm:px-6">
          <h2 className="tight text-[clamp(24px,2.6vw,32px)] font-extrabold">{t("faqTitle")}</h2>
          <div className="flex flex-col divide-y divide-line rounded-[var(--radius-card)] border border-line bg-white px-5">
            {faqKeys.map((k) => (
              <div key={k} className="flex flex-col gap-1.5 py-4">
                <h3 className="font-bold">{tAbout(`faq.${k}.q`)}</h3>
                <p className="leading-relaxed text-muted">{tAbout(`faq.${k}.a`)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

async function ContactDetails() {
  const [{ contact, social }, t, locale] = await Promise.all([getPublicSettings(), getTranslations("Contact"), getLocale()]);
  const location = localized(contact.location, locale);
  const rows = [
    { icon: Mail, label: t("emailLabel"), value: contact.email, href: contact.email ? `mailto:${contact.email}` : undefined },
    { icon: Phone, label: t("phoneLabel"), value: contact.phone, href: contact.phone ? `tel:${contact.phone}` : undefined },
    {
      icon: MessageCircle,
      label: t("whatsappLabel"),
      value: contact.whatsapp,
      href: contact.whatsapp ? `https://wa.me/${contact.whatsapp.replace(/[^\d]/g, "")}` : undefined,
    },
    { icon: MapPin, label: t("locationLabel"), value: location || null, href: undefined },
  ];
  const socialLinks = Object.entries(social).filter((e): e is [string, string] => typeof e[1] === "string" && /^https:\/\//.test(e[1]));

  return (
    <aside aria-label={t("details")} className="flex flex-col gap-3 lg:sticky lg:top-6">
      {rows.map(({ icon: Icon, label, value, href }) => (
        <div key={label} className="flex items-center gap-3.5 rounded-[var(--radius-card)] border border-line bg-white px-4 py-3.5">
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-[11px] bg-mint text-primary-ink">
            <Icon className="size-5" aria-hidden="true" />
          </span>
          <span className="flex min-w-0 flex-col">
            <span className="text-[13px] font-semibold text-muted">{label}</span>
            {value ? (
              href ? (
                <a href={href} dir="ltr" className="truncate font-bold hover:text-primary-ink" {...(href.startsWith("https") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                  {value}
                </a>
              ) : (
                <span className="font-bold">{value}</span>
              )
            ) : (
              <span className="text-[15px] text-muted">{t("notPublished")}</span>
            )}
          </span>
        </div>
      ))}
      {socialLinks.length > 0 && (
        <div className="flex flex-col gap-2.5 rounded-[var(--radius-card)] border border-line bg-white p-4">
          <span className="text-[13px] font-semibold text-muted">{t("social")}</span>
          <div className="flex flex-wrap gap-2">
            {socialLinks.map(([name, url]) => (
              <a key={name} href={url} target="_blank" rel="noopener noreferrer" className="rounded-lg border border-line-2 px-3 py-2 text-sm font-bold capitalize hover:border-primary">
                {name}
              </a>
            ))}
          </div>
        </div>
      )}
      {!contact.email && !contact.phone && <p className="text-[13px] text-muted">{t("detailsHint")}</p>}
    </aside>
  );
}
