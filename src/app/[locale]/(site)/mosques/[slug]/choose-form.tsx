"use client";

import { CheckCircle2, HeartHandshake, Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useActionState, useEffect, useState } from "react";
import { Field, fieldClass, FormAlert } from "@/components/site/form-bits";
import { Button } from "@/components/ui/button";
import { chooseMosque, type ChooseState } from "./actions";

const STORAGE_KEY = "rijal:my-mosque";

/** Remembers the chosen mosque in this browser only (a convenience, not a record). */
function readSaved(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function ChooseMosqueForm({ mosqueId, mosqueName }: { mosqueId: string; mosqueName: string }) {
  const t = useTranslations("Choose");
  const [state, action, pending] = useActionState<ChooseState, FormData>(chooseMosque, { status: "idle" });
  const [savedHere, setSavedHere] = useState(false);
  const [editing, setEditing] = useState(false);
  const bad = (f: "fullName" | "phone" | "consent") => !!state.fields?.includes(f);

  useEffect(() => {
    // Read after mount so server and client render the same markup.
    const saved = readSaved();
    queueMicrotask(() => setSavedHere(saved === mosqueId));
  }, [mosqueId]);

  useEffect(() => {
    if (state.status !== "chosen") return;
    try {
      window.localStorage.setItem(STORAGE_KEY, mosqueId);
    } catch {
      /* private mode: nothing to remember */
    }
  }, [state.status, mosqueId]);

  if ((state.status === "chosen" || savedHere) && !editing) {
    return (
      <div role="status" className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-[#BFE0C9] bg-mint p-5">
        <span className="flex items-center gap-2.5 text-[17px] font-extrabold text-primary-deep">
          <CheckCircle2 className="size-6 shrink-0" aria-hidden="true" />
          {t("doneTitle")}
        </span>
        <p className="text-[14.5px] leading-relaxed text-[#24402F]">{t("doneBody", { mosque: mosqueName })}</p>
        <button type="button" onClick={() => setEditing(true)} className="min-h-11 self-start text-sm font-bold text-primary-ink underline-offset-4 hover:underline">
          {t("changeDetails")}
        </button>
      </div>
    );
  }

  return (
    <form action={action} noValidate className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-line bg-white p-5">
      <div className="flex items-start gap-3">
        <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-[13px] bg-mint text-primary-ink">
          <HeartHandshake className="size-5" aria-hidden="true" />
        </span>
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-extrabold">{t("title")}</h2>
          <p className="text-[14px] leading-relaxed text-muted">{t("lead")}</p>
        </div>
      </div>

      {state.error && <FormAlert>{t(`errors.${state.error}`)}</FormAlert>}
      <input type="hidden" name="mosqueId" value={mosqueId} />
      {/* Honeypot */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      <Field id="ch-name" label={t("fullName")} error={bad("fullName") ? t("errors.fullName") : undefined}>
        <input id="ch-name" name="fullName" autoComplete="name" maxLength={120} required aria-invalid={bad("fullName")} className={fieldClass} />
      </Field>
      <Field id="ch-phone" label={t("phone")} hint={t("phoneHint")} error={bad("phone") ? t("errors.phone") : undefined}>
        <input
          id="ch-phone"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          dir="ltr"
          maxLength={24}
          placeholder="063 4xx xxxx"
          required
          aria-invalid={bad("phone")}
          className={fieldClass}
        />
      </Field>
      <label className="flex items-start gap-3 text-[14px] leading-relaxed">
        <input type="checkbox" name="consent" required className="mt-0.5 size-5 shrink-0 accent-[var(--color-primary-ink)]" aria-invalid={bad("consent")} />
        <span>
          {t("consent")}
          {bad("consent") && <span className="mt-1 block text-[13px] font-semibold text-danger">{t("errors.consent")}</span>}
        </span>
      </label>
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? <Loader2 className="size-[18px] animate-spin" aria-hidden="true" /> : <CheckCircle2 className="size-[18px]" aria-hidden="true" />}
        {t("submit")}
      </Button>
      <p className="text-[12.5px] leading-relaxed text-muted">{t("privacy")}</p>
    </form>
  );
}
