"use client";

import { Navigation } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";

/** Explains what happens to the location before the browser prompt appears. */
export function LocationConsent({ onAllow, onCancel }: { onAllow: () => void; onCancel: () => void }) {
  const t = useTranslations("Map");
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      onCancel={(e) => {
        e.preventDefault();
        onCancel();
      }}
      aria-labelledby="location-consent-title"
      className="m-auto w-[min(440px,calc(100%-32px))] rounded-[22px] border-0 bg-white p-0 text-ink shadow-[0_30px_60px_rgb(19_38_28/0.25)] backdrop:bg-ink/30"
    >
      <div className="flex flex-col gap-3.5 p-6">
        <span className="inline-flex size-[52px] items-center justify-center rounded-[15px] bg-mint text-primary-ink">
          <Navigation className="size-6" aria-hidden="true" />
        </span>
        <h2 id="location-consent-title" className="text-[21px] font-extrabold">
          {t("consentTitle")}
        </h2>
        <p className="text-[15.5px] leading-relaxed text-muted">{t("consentBody")}</p>
        <div className="mt-1.5 flex flex-wrap gap-2.5">
          <Button onClick={onAllow}>{t("allowOnce")}</Button>
          <Button variant="ghost" onClick={onCancel}>
            {t("notNow")}
          </Button>
        </div>
      </div>
    </dialog>
  );
}
