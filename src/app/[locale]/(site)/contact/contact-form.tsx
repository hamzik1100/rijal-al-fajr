"use client";

import { AlertCircle, ArrowRight, Check, Lock } from "lucide-react";
import { useTranslations } from "next-intl";
import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CONTACT_SUBJECTS, ContactSchema, contactFieldErrors, type ContactField, type ContactSubject } from "@/lib/validation/contact";
import { sendContactMessage, type ContactState } from "./actions";

const fieldClass =
  "min-h-12 w-full rounded-[var(--radius-field)] border border-line-2 bg-white px-3.5 py-2.5 text-base text-ink focus:border-primary focus:shadow-[0_0_0_4px_rgb(34_160_75/0.15)] focus:outline-none aria-[invalid=true]:border-danger";

export function ContactForm({ initialSubject }: { initialSubject?: string }) {
  const t = useTranslations("Contact");
  const [state, action, pending] = useActionState<ContactState, FormData>(sendContactMessage, { status: "idle" });
  const [subject, setSubject] = useState<ContactSubject>(
    CONTACT_SUBJECTS.includes(initialSubject as ContactSubject) ? (initialSubject as ContactSubject) : "general",
  );
  const [clientErrors, setClientErrors] = useState<ContactField[]>([]);
  const [formKey, setFormKey] = useState(0);
  const [showSent, setShowSent] = useState(true);

  const errors = clientErrors.length ? clientErrors : (state.fields ?? []);
  const has = (f: ContactField) => errors.includes(f);

  if (state.status === "sent" && showSent) {
    return (
      <div role="status" className="flex flex-col items-start gap-4 rounded-[var(--radius-card)] border border-line bg-white p-[clamp(28px,4vw,44px)]">
        <span className="inline-flex size-16 items-center justify-center rounded-[20px] bg-mint">
          <Check className="size-8 text-primary-ink" strokeWidth={2.6} aria-hidden="true" />
        </span>
        <h2 className="text-2xl font-extrabold">{t("sentTitle")}</h2>
        <p className="leading-relaxed text-muted">{t("sentBody")}</p>
        <Button
          variant="ghost"
          onClick={() => {
            setShowSent(false);
            setFormKey((k) => k + 1);
          }}
        >
          {t("sendAnother")}
        </Button>
      </div>
    );
  }

  return (
    <form
      key={formKey}
      action={action}
      onSubmit={(e) => {
        setShowSent(true);
        const fd = new FormData(e.currentTarget);
        const parsed = ContactSchema.safeParse({
          fullName: fd.get("fullName"),
          email: fd.get("email"),
          subject: fd.get("subject"),
          message: fd.get("message"),
        });
        if (!parsed.success) {
          e.preventDefault();
          setClientErrors(contactFieldErrors(parsed.error));
        } else {
          setClientErrors([]);
        }
      }}
      noValidate
      aria-label={t("form")}
      className="flex flex-col gap-5 rounded-[var(--radius-card)] border border-line bg-white p-[clamp(22px,3vw,36px)] shadow-[0_16px_40px_rgb(19_38_28/0.06)]"
    >
      {state.status === "error" && state.error && (
        <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-[#F5C9C5] bg-danger-soft px-3.5 py-3 text-sm font-semibold text-[#9A2017]">
          <AlertCircle className="mt-0.5 size-[18px] shrink-0" aria-hidden="true" />
          {t(`errors.${state.error}`)}
        </div>
      )}

      <fieldset className="flex flex-col gap-2.5">
        <legend className="mb-2.5 text-[15px] font-extrabold">{t("subject")}</legend>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {CONTACT_SUBJECTS.map((s) => (
            <label
              key={s}
              className={cn(
                "flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl border-[1.5px] bg-white px-3.5 py-2 text-[15px] font-bold transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-accent",
                subject === s ? "border-primary-ink bg-[#F3FAF5]" : "border-line-2 hover:border-primary",
              )}
            >
              <input type="radio" name="subject" value={s} checked={subject === s} onChange={() => setSubject(s)} className="size-5 accent-[var(--color-primary-ink)]" />
              {t(`subjects.${s}`)}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t("name")} error={has("name") ? t("errors.name") : undefined} id="contact-name">
          <input id="contact-name" name="fullName" type="text" autoComplete="name" maxLength={120} aria-invalid={has("name")} aria-describedby={has("name") ? "contact-name-error" : undefined} className={fieldClass} />
        </Field>
        <Field label={t("email")} error={has("email") ? t("errors.email") : undefined} id="contact-email">
          <input id="contact-email" name="email" type="email" autoComplete="email" dir="ltr" maxLength={320} aria-invalid={has("email")} aria-describedby={has("email") ? "contact-email-error" : undefined} className={fieldClass} />
        </Field>
      </div>

      <Field label={t("message")} error={has("message") ? t("errors.message") : undefined} hint={t("messageHint")} id="contact-message">
        <textarea
          id="contact-message"
          name="message"
          rows={6}
          maxLength={5000}
          aria-invalid={has("message")}
          aria-describedby={has("message") ? "contact-message-error" : "contact-message-hint"}
          className={cn(fieldClass, "min-h-[150px] resize-y")}
        />
      </Field>

      {/* Honeypot — hidden from people and assistive tech */}
      <div aria-hidden="true" className="absolute -start-[9999px] size-px overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3.5">
        <span className="inline-flex items-center gap-2 text-[13.5px] text-muted">
          <Lock className="size-4 text-primary-ink" aria-hidden="true" />
          {t("secure")}
        </span>
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? t("sending") : t("send")}
          <ArrowRight className="flip-rtl size-[18px]" aria-hidden="true" />
        </Button>
      </div>
    </form>
  );
}

function Field({ id, label, error, hint, children }: { id: string; label: string; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-[14.5px] font-bold">
        {label}
      </label>
      {children}
      {error ? (
        <span id={`${id}-error`} className="flex items-center gap-1.5 text-[13.5px] font-semibold text-danger">
          <AlertCircle className="size-4" aria-hidden="true" />
          {error}
        </span>
      ) : hint ? (
        <span id={`${id}-hint`} className="text-[13.5px] text-muted">
          {hint}
        </span>
      ) : null}
    </div>
  );
}
