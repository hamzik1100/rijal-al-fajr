import { MessageCircle } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { WHATSAPP_GROUP_URL, WHATSAPP_QR_IMAGE } from "@/lib/content/campaign";
import { cn } from "@/lib/utils";

/** Opens the campaign's WhatsApp group (new tab; no data is sent from this site). */
export function WhatsAppButton({ className, size = "md" }: { className?: string; size?: "sm" | "md" }) {
  const t = useTranslations("Campaign");
  return (
    <a
      href={WHATSAPP_GROUP_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-[var(--radius-field)] bg-[#1F9D55] font-bold text-white transition-colors hover:bg-[#178A43]",
        size === "sm" ? "min-h-11 px-4 text-[15px]" : "min-h-12 px-[22px] text-base",
        className,
      )}
    >
      <MessageCircle className="size-[18px]" aria-hidden="true" />
      {t("whatsappJoin")}
    </a>
  );
}

/** QR code + button: scan on another phone, or tap on this one. */
export function WhatsAppCard({ className }: { className?: string }) {
  const t = useTranslations("Campaign");
  return (
    <div className={cn("reveal grid items-center gap-6 rounded-[28px] border border-[#BFE0C9] bg-white p-[clamp(20px,3vw,32px)] md:grid-cols-[minmax(0,1fr)_240px]", className)}>
      <div className="flex flex-col gap-3">
        <span className="self-start rounded-full bg-mint px-3 py-1.5 text-[13px] font-bold text-primary-ink">{t("whatsappEyebrow")}</span>
        <h2 className="tight text-[clamp(24px,2.6vw,32px)] font-extrabold">{t("whatsappTitle")}</h2>
        <p className="max-w-[520px] text-[16px] leading-relaxed text-muted">{t("whatsappBody")}</p>
        <WhatsAppButton className="self-start" />
      </div>
      <Image
        src={WHATSAPP_QR_IMAGE}
        alt={t("whatsappQrAlt")}
        width={240}
        height={290}
        className="mx-auto h-auto w-[220px] rounded-2xl border border-line bg-white md:w-full"
      />
    </div>
  );
}
