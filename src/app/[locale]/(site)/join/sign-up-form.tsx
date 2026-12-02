"use client";

import { Check, MailCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { useActionState, useState } from "react";
import { Field, fieldClass, FormAlert } from "@/components/site/form-bits";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { PASSWORD_RULES, SignUpSchema } from "@/lib/validation/auth";
import { signUpMember, type AuthFormState } from "../auth-actions";

export function SignUpForm() {
  const t = useTranslations("Auth");
  const [state, action, pending] = useActionState<AuthFormState, FormData>(signUpMember, { status: "idle" });
  const [password, setPassword] = useState("");
  const [clientFields, setClientFields] = useState<string[]>([]);
  const fields = clientFields.length ? clientFields : (state.fields ?? []);
  const bad = (f: string) => fields.includes(f);

  if (state.status === "check-email") {
    return (
      <div role="status" className="flex flex-col items-start gap-4 rounded-[var(--radius-card)] border border-line bg-white p-8">
        <span className="inline-flex size-16 items-center justify-center rounded-[20px] bg-mint text-primary-ink">
          <MailCheck className="size-8" aria-hidden="true" />
        </span>
        <h2 className="text-2xl font-extrabold">{t("checkEmailTitle")}</h2>
        <p className="leading-relaxed text-muted">{t("checkEmailSignUp")}</p>
      </div>
    );
  }

  return (
    <form
      action={action}
      noValidate
      onSubmit={(e) => {
        const fd = new FormData(e.currentTarget);
        const parsed = SignUpSchema.safeParse({
          fullName: fd.get("fullName"),
          email: fd.get("email"),
          password: fd.get("password"),
          ageConfirmed: fd.get("ageConfirmed"),
        });
        if (!parsed.success) {
          e.preventDefault();
          setClientFields([...new Set(parsed.error.issues.map((i) => String(i.path[0])))]);
        } else setClientFields([]);
      }}
      className="flex flex-col gap-[18px]"
    >
      {state.error && <FormAlert>{t(`errors.${state.error}`)}</FormAlert>}
      <Field id="su-name" label={t("fullName")} error={bad("fullName") ? t("errors.name") : undefined}>
        <input id="su-name" name="fullName" autoComplete="name" maxLength={120} aria-invalid={bad("fullName")} className={fieldClass} />
      </Field>
      <Field id="su-email" label={t("email")} error={bad("email") ? t("errors.email") : undefined}>
        <input id="su-email" name="email" type="email" autoComplete="email" dir="ltr" maxLength={320} aria-invalid={bad("email")} className={fieldClass} />
      </Field>
      <Field id="su-password" label={t("password")} error={bad("password") ? t("errors.password") : undefined}>
        <input
          id="su-password"
          name="password"
          type="password"
          autoComplete="new-password"
          dir="ltr"
          maxLength={128}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          aria-invalid={bad("password")}
          aria-describedby="su-password-rules"
          className={fieldClass}
        />
      </Field>
      <ul id="su-password-rules" className="-mt-2 flex flex-wrap gap-x-4 gap-y-1.5" aria-live="polite">
        {PASSWORD_RULES.map((r) => {
          const ok = r.test(password);
          return (
            <li key={r.key} className={`flex items-center gap-1.5 text-[13px] font-semibold ${ok ? "text-primary-ink" : "text-muted"}`}>
              <Check className={`size-3.5 ${ok ? "opacity-100" : "opacity-30"}`} aria-hidden="true" />
              {t(`rules.${r.key}`)}
            </li>
          );
        })}
      </ul>
      <label className={`flex cursor-pointer items-start gap-3 rounded-2xl border-[1.5px] p-3.5 ${bad("ageConfirmed") ? "border-danger" : "border-line-2"}`}>
        <input type="checkbox" name="ageConfirmed" className="mt-1 size-5 accent-[var(--color-primary-ink)]" aria-invalid={bad("ageConfirmed")} />
        <span className="text-[14.5px] leading-relaxed text-ink-2">{t("ageConfirm")}</span>
      </label>
      {bad("ageConfirmed") && <span className="-mt-2 text-[13.5px] font-semibold text-danger">{t("errors.age")}</span>}
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? t("creating") : t("createAccount")}
      </Button>
      <p className="text-center text-sm text-muted">
        {t("haveAccount")}{" "}
        <Link href="/sign-in" className="font-bold text-primary-ink">
          {t("signIn")}
        </Link>
      </p>
    </form>
  );
}
