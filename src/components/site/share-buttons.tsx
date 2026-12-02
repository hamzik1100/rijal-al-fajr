"use client";

import { Check, Link2, MessageCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

const btn =
  "inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-field)] border border-line-2 bg-white px-4 text-[15px] font-bold hover:border-primary hover:text-primary-ink";

export function ShareButtons({ title }: { title: string }) {
  const t = useTranslations("Stories");
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard can be blocked; nothing else to do.
    }
  }

  function whatsapp() {
    const text = `${title} ${window.location.href}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <span className="me-1.5 font-bold">{t("share")}</span>
      <button type="button" onClick={copy} className={btn} aria-live="polite">
        {copied ? <Check className="pop-in size-4" aria-hidden="true" /> : <Link2 className="size-4" aria-hidden="true" />}
        {copied ? t("copied") : t("copyLink")}
      </button>
      <button type="button" onClick={whatsapp} className={btn}>
        <MessageCircle className="size-4" aria-hidden="true" />
        WhatsApp
      </button>
    </div>
  );
}
