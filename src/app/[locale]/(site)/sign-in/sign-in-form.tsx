"use client";

import { MailCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { useActionState, useState } from "react";
import { Field, fieldClass, FormAlert } from "@/components/site/form-bits";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { requestPasswordReset, signInMember, type AuthFormState } from "../auth-actions";

export function SignInForm({ next, linkError }: { next?: string; linkError?: boolean }) {
  const t = useTranslations("Auth");
  const [mode, setMode] = useState<"sign-in" | "forgot">("sign-in");
  const [signInState, signInAction, signingIn] = useActionState<AuthFormState, FormData>(signInMember, { status: "idle" });
  const [resetState, resetAction, resetting] = useActionState<AuthFormState, FormData>(requestPasswordReset, { status: "idle" });

  if (mode === "forgot") {
    if (resetState.status === "check-email") {
      return (
        <div role="status" className="flex flex-col items-start gap-4 rounded-[var(--radius-card)] border border-line bg-white p-8">
          <span className="inline-flex size-16 items-center justify-center rounded-[20px] bg-mint text-primary-ink">
            <MailCheck className="size-8" aria-hidden="true" />
          </span>
          <h2 className="text-2xl font-extrabold">{t("checkEmailTitle")}</h2>
          <p className="leading-relaxed text-muted">{t("checkEmailReset")}</p>
          <Button variant="link" onClick={() => setMode("sign-in")}>
            {t("backToSignIn")}
          </Button>
        </div>
      );
    }
    return (
      <form action={resetAction} noValidate className="flex flex-col gap-[18px]">
        <div className="flex flex-col gap-1.5">
          <h2 className="tight text-[28px] font-extrabold">{t("forgotTitle")}</h2>
          <p className="text-[15px] text-muted">{t("forgotLead")}</p>
        </div>
        {resetState.error && <FormAlert>{t(`errors.${resetState.error}`)}</FormAlert>}
        <Field id="fp-email" label={t("email")} error={resetState.fields?.includes("email") ? t("errors.email") : undefined}>
          <input id="fp-email" name="email" type="email" autoComplete="email" dir="ltr" className={fieldClass} />
        </Field>
        <Button type="submit" size="lg" disabled={resetting}>
          {resetting ? t("sending") : t("sendResetLink")}
        </Button>
        <Button variant="link" onClick={() => setMode("sign-in")}>
          {t("backToSignIn")}
        </Button>
      </form>
    );
  }

  return (
    <form action={signInAction} noValidate className="flex flex-col gap-[18px]">
      <div className="flex flex-col gap-1.5">
        <h2 className="tight text-[28px] font-extrabold">{t("signInTitle")}</h2>
        <p className="text-[15px] text-muted">{t("signInLead")}</p>
      </div>
      {linkError && <FormAlert tone="info">{t("errors.link")}</FormAlert>}
      {signInState.error && <FormAlert>{t(`errors.${signInState.error}`)}</FormAlert>}
      {next && <input type="hidden" name="next" value={next} />}
      <Field id="si-email" label={t("email")}>
        <input id="si-email" name="email" type="email" autoComplete="username" dir="ltr" className={fieldClass} aria-invalid={signInState.error === "invalid"} />
      </Field>
      <Field id="si-password" label={t("password")}>
        <input id="si-password" name="password" type="password" autoComplete="current-password" dir="ltr" className={fieldClass} aria-invalid={signInState.error === "invalid"} />
      </Field>
      <button type="button" onClick={() => setMode("forgot")} className="-mt-2 self-start text-sm font-bold text-primary-ink">
        {t("forgot")}
      </button>
      <Button type="submit" size="lg" disabled={signingIn}>
        {signingIn ? t("signingIn") : t("signIn")}
      </Button>
      <p className="text-center text-sm text-muted">
        {t("noAccount")}{" "}
        <Link href="/join" className="font-bold text-primary-ink">
          {t("createAccount")}
        </Link>
      </p>
    </form>
  );
}
