"use client";

import { AlertCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { signIn, type LoginState } from "../actions";

const fieldClass =
  "min-h-12 w-full rounded-[var(--radius-field)] border border-line-2 bg-white px-3.5 text-base text-ink transition-[border-color,box-shadow] focus:border-primary focus:shadow-[0_0_0_4px_rgb(34_160_75/0.15)] focus:outline-none aria-[invalid=true]:border-danger";

export function LoginForm() {
  const t = useTranslations("Admin");
  const [state, action, pending] = useActionState<LoginState, FormData>(signIn, { error: null });

  const errorText =
    state.error === "invalid"
      ? t("login.invalid")
      : state.error === "validation"
        ? t("login.validation")
        : state.error === "notConfigured"
          ? t("notConfigured.body")
          : null;

  return (
    <form action={action} className="flex flex-col gap-[18px]" noValidate>
      {errorText && (
        <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-[#F5C9C5] bg-danger-soft px-3.5 py-3 text-sm font-semibold text-[#9A2017]">
          <AlertCircle className="mt-0.5 size-[18px] shrink-0" aria-hidden="true" />
          {errorText}
        </div>
      )}
      <label className="flex flex-col gap-2 text-[14.5px] font-bold">
        {t("login.email")}
        <input
          name="email"
          type="email"
          autoComplete="username"
          required
          dir="ltr"
          aria-invalid={state.error === "invalid" || state.error === "validation"}
          className={fieldClass}
        />
      </label>
      <label className="flex flex-col gap-2 text-[14.5px] font-bold">
        {t("login.password")}
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          dir="ltr"
          aria-invalid={state.error === "invalid" || state.error === "validation"}
          className={fieldClass}
        />
      </label>
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? t("login.submitting") : t("login.submit")}
      </Button>
      <p className="text-center text-[13.5px] text-muted">{t("login.inviteOnly")}</p>
    </form>
  );
}
