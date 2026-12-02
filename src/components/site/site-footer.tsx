import { ShieldCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { BrandMark } from "@/components/brand-mark";
import { Link } from "@/i18n/navigation";
import { WHATSAPP_GROUP_URL } from "@/lib/content/campaign";
import { FEATURES } from "@/lib/features";

export function SiteFooter({ year }: { year: number }) {
  const t = useTranslations();

  const columns = [
    {
      title: t("Footer.platform"),
      links: [
        { href: "/mosques", label: t("Nav.mosques") },
        { href: "/fajr", label: t("Nav.fajr") },
        ...(FEATURES.community ? [{ href: "/community", label: t("Nav.community") }] : []),
        { href: "/stories", label: t("Nav.stories") },
        ...(FEATURES.events ? [{ href: "/events", label: t("Nav.events") }] : []),
      ],
    },
    {
      title: t("Footer.getInvolved"),
      links: [
        // Volunteering needs an account; without accounts, volunteers write in.
        { href: "/campaign", label: t("Nav.campaign") },
        { href: WHATSAPP_GROUP_URL, label: t("Campaign.whatsappJoin") },
        { href: FEATURES.accounts ? "/volunteer" : "/contact?subject=volunteer", label: t("Footer.volunteer") },
        ...(FEATURES.accounts ? [{ href: "/join", label: t("Nav.join") }] : []),
      ],
    },
    {
      title: t("Footer.aboutCol"),
      links: [
        { href: "/about", label: t("Nav.about") },
        { href: "/contact", label: t("Nav.contact") },
        { href: "/about", label: t("Footer.privacy") },
      ],
    },
  ];

  return (
    <footer className="bg-ink text-[#C9D6CE]">
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-12 px-4 pt-[72px] pb-8 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div className="flex max-w-[340px] flex-col gap-4">
            <div className="flex items-center gap-3">
              <BrandMark />
              <span className="text-[19px] font-extrabold text-white">{t("Brand.name")}</span>
            </div>
            <p className="text-[15px] leading-relaxed">{t("Footer.about")}</p>
            <span lang="ar" dir="rtl" className="font-naskh text-lg text-[#FFD3A8]">
              معاً للفجر، وبالمحبة نبني مجتمعاً أقوى
            </span>
          </div>
          {columns.map((col) => (
            <nav key={col.title} aria-label={col.title} className="flex flex-col gap-1">
              <span className="mb-2 text-sm font-extrabold text-white">{col.title}</span>
              {col.links.map((l) => (
                <Link key={l.label} href={l.href} className="py-1.5 text-[15px] text-[#C9D6CE] hover:text-white">
                  {l.label}
                </Link>
              ))}
            </nav>
          ))}
        </div>
        <div className="flex flex-wrap justify-between gap-3 border-t border-white/10 pt-6 text-sm">
          <span>{t("Footer.copyright", { year })}</span>
          <span className="inline-flex items-center gap-2">
            <ShieldCheck className="size-4 text-[#8FD1A5]" aria-hidden="true" />
            {t("Footer.principle")}
          </span>
        </div>
      </div>
    </footer>
  );
}
