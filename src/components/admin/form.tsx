"use client";

import { Loader2, Save } from "lucide-react";
import { useTranslations } from "next-intl";
import { createContext, useActionState, useContext, useEffect, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { Field, fieldClass, FormAlert } from "@/components/site/form-bits";
import { Button, type ButtonProps } from "@/components/ui/button";
import { useRouter } from "@/i18n/navigation";
import { IDLE, type AdminActionState } from "@/lib/admin/forms";
import { cn } from "@/lib/utils";

type Action = (prev: AdminActionState, formData: FormData) => Promise<AdminActionState>;

const FieldErrors = createContext<string[]>([]);
const useBad = (name: string) => useContext(FieldErrors).some((f) => f === name || f.startsWith(`${name}.`));

export function AdminForm({
  action,
  children,
  submitLabel,
  createdHref,
  className,
}: {
  action: Action;
  children: ReactNode;
  submitLabel?: string;
  /** After a create, go to this path + the new id (e.g. "/admin/mosques/"). */
  createdHref?: string;
  className?: string;
}) {
  const t = useTranslations("Admin.common");
  const router = useRouter();
  const [state, formAction] = useActionState(action, IDLE);

  useEffect(() => {
    if (state.status === "saved" && state.id && createdHref) router.replace(`${createdHref}${state.id}`);
    else if (state.status === "saved") router.refresh();
  }, [state, createdHref, router]);

  return (
    <form action={formAction} noValidate className={cn("flex flex-col gap-[18px]", className)}>
      {state.status === "saved" && !state.id && <FormAlert tone="success">{t("saved")}</FormAlert>}
      {state.status === "error" && <FormAlert>{t(`errors.${state.error ?? "validation"}`)}</FormAlert>}
      <FieldErrors.Provider value={state.fields ?? []}>{children}</FieldErrors.Provider>
      <div className="flex flex-wrap gap-2.5">
        <SubmitButton>{submitLabel ?? t("save")}</SubmitButton>
      </div>
    </form>
  );
}

export function SubmitButton({ children, icon = true, ...props }: ButtonProps & { icon?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending || props.disabled} {...props}>
      {pending ? <Loader2 className="size-[18px] animate-spin" aria-hidden="true" /> : icon ? <Save className="size-[18px]" aria-hidden="true" /> : null}
      {children}
    </Button>
  );
}

/** Arabic + English inputs for one localized value (`name.ar`, `name.en`). */
export function L10nField({
  name,
  label,
  defaultValue,
  required,
  multiline,
  rows = 4,
  maxLength = 200,
}: {
  name: string;
  label: string;
  defaultValue?: { ar?: string; en?: string } | null;
  required?: boolean;
  multiline?: boolean;
  rows?: number;
  maxLength?: number;
}) {
  const t = useTranslations("Admin.common");
  const badAr = useBad(`${name}.ar`);
  const langs = [
    { code: "ar", dir: "rtl", label: t("arabic"), bad: badAr, req: required },
    { code: "en", dir: "ltr", label: t("english"), bad: false, req: false },
  ] as const;
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-[14.5px] font-bold">
        {label}
        {required && <span className="text-danger" aria-hidden="true"> *</span>}
      </legend>
      <div className="grid gap-3 md:grid-cols-2">
        {langs.map((l) => {
          const id = `${name}-${l.code}`;
          const common = {
            id,
            name: `${name}.${l.code}`,
            lang: l.code,
            dir: l.dir,
            defaultValue: defaultValue?.[l.code] ?? "",
            maxLength,
            required: l.req,
            "aria-invalid": l.bad,
            className: cn(fieldClass, multiline && "min-h-28"),
          };
          return (
            <Field key={l.code} id={id} label={l.label} error={l.bad ? t("required") : undefined}>
              {multiline ? <textarea rows={rows} {...common} /> : <input {...common} />}
            </Field>
          );
        })}
      </div>
    </fieldset>
  );
}

export function TextField({
  name,
  label,
  hint,
  errorText,
  className,
  ...props
}: { name: string; label: string; hint?: string; errorText?: string } & React.ComponentProps<"input">) {
  const t = useTranslations("Admin.common");
  const bad = useBad(name);
  return (
    <Field id={`f-${name}`} label={label} hint={hint} error={bad ? (errorText ?? t("invalid")) : undefined}>
      <input id={`f-${name}`} name={name} aria-invalid={bad} className={cn(fieldClass, className)} {...props} />
    </Field>
  );
}

export function SelectField({
  name,
  label,
  hint,
  options,
  placeholder,
  ...props
}: {
  name: string;
  label: string;
  hint?: string;
  options: { value: string; label: string }[];
  placeholder?: string;
} & React.ComponentProps<"select">) {
  const t = useTranslations("Admin.common");
  const bad = useBad(name);
  return (
    <Field id={`f-${name}`} label={label} hint={hint} error={bad ? t("invalid") : undefined}>
      <select id={`f-${name}`} name={name} aria-invalid={bad} className={fieldClass} {...props}>
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

export function CheckField({ name, label, hint, defaultChecked }: { name: string; label: string; hint?: string; defaultChecked?: boolean }) {
  return (
    <label className="flex items-start gap-3 rounded-[14px] border border-line-2 bg-white px-3.5 py-3 text-[15px] font-semibold has-[:checked]:border-primary has-[:checked]:bg-mint">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="mt-0.5 size-5 shrink-0 accent-[var(--color-primary-ink)]" />
      <span className="flex flex-col gap-0.5">
        {label}
        {hint && <span className="text-[13px] font-normal text-muted">{hint}</span>}
      </span>
    </label>
  );
}

/**
 * A one-button form for row actions (publish, delete, approve…). Hidden inputs
 * carry the ids; `confirm` asks before submitting.
 */
export function ActionButton({
  action,
  fields,
  children,
  confirm,
  variant = "ghost",
  className,
}: {
  action: (formData: FormData) => Promise<AdminActionState | void>;
  fields: Record<string, string>;
  children: ReactNode;
  confirm?: string;
  variant?: ButtonProps["variant"];
  className?: string;
}) {
  const t = useTranslations("Admin.common");
  const router = useRouter();
  return (
    <form
      action={async (fd) => {
        const res = await action(fd);
        if (res && res.status === "error") window.alert(t(`errors.${res.error ?? "failed"}`));
        router.refresh();
      }}
      onSubmit={(e) => {
        if (confirm && !window.confirm(confirm)) e.preventDefault();
      }}
    >
      {Object.entries(fields).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      <SubmitButton size="sm" variant={variant} icon={false} className={className}>
        {children}
      </SubmitButton>
    </form>
  );
}
