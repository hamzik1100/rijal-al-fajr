"use client";

import { Loader2, Save, Trash2, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useActionState, useState, useTransition } from "react";
import {
  clearPreferredMosque,
  deleteAccount,
  saveVolunteerProfile,
  updateProfile,
  withdrawVolunteer,
  type MemberFormState,
} from "@/app/[locale]/(site)/account/actions";
import { Field, fieldClass, FormAlert } from "@/components/site/form-bits";
import { Button } from "@/components/ui/button";
import { useRouter } from "@/i18n/navigation";
import type { Category, City, District } from "@/lib/data/public";
import { localized } from "@/lib/i18n/localized";
import { AVAILABILITY } from "@/lib/validation/member";

const IDLE: MemberFormState = { status: "idle" };

function AreaSelects({
  cities,
  districts,
  cityId,
  districtId,
  requireCity,
  cityError,
}: {
  cities: City[];
  districts: District[];
  cityId: string | null;
  districtId: string | null;
  requireCity?: boolean;
  cityError?: string;
}) {
  const t = useTranslations("Account");
  const locale = useLocale();
  const [city, setCity] = useState(cityId ?? (requireCity && cities.length === 1 ? cities[0].id : ""));
  const options = districts.filter((d) => d.cityId === city);
  return (
    <div className="grid gap-[18px] sm:grid-cols-2">
      <Field id="area-city" label={t("city")} error={cityError}>
        <select
          id="area-city"
          name="cityId"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          aria-invalid={!!cityError}
          className={fieldClass}
        >
          <option value="">{requireCity ? t("chooseCity") : t("notSet")}</option>
          {cities.map((c) => (
            <option key={c.id} value={c.id}>
              {localized(c.name, locale)}
            </option>
          ))}
        </select>
      </Field>
      <Field id="area-district" label={t("district")} hint={t("optional")}>
        <select id="area-district" name="districtId" defaultValue={districtId ?? ""} key={city} disabled={!city} className={fieldClass}>
          <option value="">{t("notSet")}</option>
          {options.map((d) => (
            <option key={d.id} value={d.id}>
              {localized(d.name, locale)}
            </option>
          ))}
        </select>
      </Field>
    </div>
  );
}

function SaveButton({ pending, label }: { pending: boolean; label: string }) {
  return (
    <Button type="submit" disabled={pending} className="self-start">
      {pending ? <Loader2 className="size-[18px] animate-spin" aria-hidden="true" /> : <Save className="size-[18px]" aria-hidden="true" />}
      {label}
    </Button>
  );
}

function StateAlert({ state }: { state: MemberFormState }) {
  const t = useTranslations("Account");
  if (state.status === "saved") return <FormAlert tone="success">{t("saved")}</FormAlert>;
  if (state.error) return <FormAlert>{t(`errors.${state.error}`)}</FormAlert>;
  if (state.fields?.length) return <FormAlert>{t("errors.fields")}</FormAlert>;
  return null;
}

// ---------------------------------------------------------------- profile

export function ProfileForm({
  profile,
  cities,
  districts,
}: {
  profile: { fullName: string; locale: "ar" | "en"; cityId: string | null; districtId: string | null };
  cities: City[];
  districts: District[];
}) {
  const t = useTranslations("Account");
  const [state, action, pending] = useActionState(updateProfile, IDLE);
  const bad = (f: string) => !!state.fields?.includes(f);
  return (
    <form action={action} className="flex flex-col gap-[18px]">
      <StateAlert state={state} />
      <div className="grid gap-[18px] sm:grid-cols-2">
        <Field id="pf-name" label={t("fullName")} error={bad("fullName") ? t("errors.name") : undefined}>
          <input id="pf-name" name="fullName" defaultValue={profile.fullName} autoComplete="name" maxLength={120} required aria-invalid={bad("fullName")} className={fieldClass} />
        </Field>
        <Field id="pf-locale" label={t("language")} hint={t("languageHint")}>
          <select id="pf-locale" name="locale" defaultValue={profile.locale} className={fieldClass}>
            <option value="ar">العربية</option>
            <option value="en">English</option>
          </select>
        </Field>
      </div>
      <AreaSelects cities={cities} districts={districts} cityId={profile.cityId} districtId={profile.districtId} />
      <p className="text-[13.5px] text-muted">{t("areaPrivacy")}</p>
      <SaveButton pending={pending} label={t("save")} />
    </form>
  );
}

// ---------------------------------------------------------------- volunteer

export function VolunteerForm({
  current,
  cities,
  districts,
  skills,
}: {
  current: {
    cityId: string;
    districtId: string | null;
    availability: string[];
    skills: string[];
    phone: string | null;
    skillsNote: string | null;
  } | null;
  cities: City[];
  districts: District[];
  skills: Category[];
}) {
  const t = useTranslations("Volunteer");
  const tA = useTranslations("Account");
  const locale = useLocale();
  const [state, action, pending] = useActionState(saveVolunteerProfile, IDLE);
  const bad = (f: string) => !!state.fields?.includes(f);
  const checkClass = "flex min-h-12 cursor-pointer items-center gap-3 rounded-[14px] border border-line-2 bg-white px-3.5 py-2.5 text-[15px] font-semibold has-[:checked]:border-primary has-[:checked]:bg-mint";

  return (
    <form action={action} className="flex flex-col gap-[22px]">
      <StateAlert state={state} />
      <AreaSelects
        cities={cities}
        districts={districts}
        cityId={current?.cityId ?? null}
        districtId={current?.districtId ?? null}
        requireCity
        cityError={bad("cityId") ? t("errors.city") : undefined}
      />

      <fieldset className="flex flex-col gap-2.5">
        <legend className="mb-2 text-[14.5px] font-bold">{t("availability")}</legend>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {AVAILABILITY.map((a) => (
            <label key={a} className={checkClass}>
              <input type="checkbox" name="availability" value={a} defaultChecked={current?.availability.includes(a)} className="size-5 accent-[var(--color-primary-ink)]" />
              {t(`when.${a}`)}
            </label>
          ))}
        </div>
      </fieldset>

      {skills.length > 0 && (
        <fieldset className="flex flex-col gap-2.5">
          <legend className="mb-2 text-[14.5px] font-bold">{t("skills")}</legend>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {skills.map((s) => (
              <label key={s.id} className={checkClass}>
                <input type="checkbox" name="skills" value={s.id} defaultChecked={current?.skills.includes(s.id)} className="size-5 accent-[var(--color-primary-ink)]" />
                {localized(s.name, locale)}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <div className="grid gap-[18px] sm:grid-cols-2">
        <Field id="vf-phone" label={t("phone")} hint={t("phoneHint")} error={bad("phone") ? t("errors.phone") : undefined}>
          <input id="vf-phone" name="phone" type="tel" dir="ltr" autoComplete="tel" maxLength={32} defaultValue={current?.phone ?? ""} aria-invalid={bad("phone")} className={fieldClass} />
        </Field>
      </div>
      <Field id="vf-note" label={t("note")} hint={t("noteHint")}>
        <textarea id="vf-note" name="skillsNote" rows={4} maxLength={1000} defaultValue={current?.skillsNote ?? ""} className={`${fieldClass} min-h-28`} />
      </Field>

      <label className="flex items-start gap-3 text-[15px] leading-relaxed">
        <input type="checkbox" name="consent" className="mt-1 size-5 shrink-0 accent-[var(--color-primary-ink)]" aria-invalid={bad("consent")} />
        <span>
          {t("consent")}
          {bad("consent") && <span className="mt-1 block text-[13.5px] font-semibold text-danger">{t("errors.consent")}</span>}
        </span>
      </label>

      <SaveButton pending={pending} label={current ? tA("save") : t("submit")} />
    </form>
  );
}

export function WithdrawVolunteerButton() {
  const t = useTranslations("Volunteer");
  const router = useRouter();
  const [pending, start] = useTransition();
  const [failed, setFailed] = useState(false);
  return (
    <div className="flex flex-col items-start gap-1.5">
      <Button
        variant="ghost"
        size="sm"
        disabled={pending}
        onClick={() => {
          if (!window.confirm(t("withdrawConfirm"))) return;
          start(async () => {
            const res = await withdrawVolunteer();
            setFailed(res.status === "error");
            router.refresh();
          });
        }}
      >
        {pending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <X className="size-4" aria-hidden="true" />}
        {t("withdraw")}
      </Button>
      {failed && <span role="alert" className="text-[13px] font-semibold text-danger">{t("errors.failed")}</span>}
    </div>
  );
}

// ---------------------------------------------------------------- mosque

export function ClearMosqueButton() {
  const t = useTranslations("Account");
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <Button
      variant="ghost"
      size="sm"
      disabled={pending}
      onClick={() =>
        start(async () => {
          await clearPreferredMosque();
          router.refresh();
        })
      }
    >
      {pending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <X className="size-4" aria-hidden="true" />}
      {t("clearMosque")}
    </Button>
  );
}

// ---------------------------------------------------------------- delete

export function DeleteAccountForm() {
  const t = useTranslations("Account");
  const [state, action, pending] = useActionState(deleteAccount, IDLE);
  const [open, setOpen] = useState(false);
  if (!open) {
    return (
      <Button variant="ghost" size="sm" onClick={() => setOpen(true)} className="self-start border-[#F5C9C5] text-danger hover:border-danger hover:text-danger">
        <Trash2 className="size-4" aria-hidden="true" />
        {t("deleteStart")}
      </Button>
    );
  }
  return (
    <form action={action} className="flex flex-col gap-4 rounded-2xl border border-[#F5C9C5] bg-danger-soft p-4">
      {state.error && <FormAlert>{t(`errors.${state.error}`)}</FormAlert>}
      <ul className="flex list-disc flex-col gap-1 ps-5 text-[14.5px] leading-relaxed text-[#5C1A14]">
        <li>{t("deleteWhat1")}</li>
        <li>{t("deleteWhat2")}</li>
        <li>{t("deleteWhat3")}</li>
      </ul>
      <label className="flex items-start gap-3 text-[15px] font-semibold text-[#5C1A14]">
        <input type="checkbox" name="confirm" required className="mt-1 size-5 shrink-0 accent-[var(--color-danger)]" aria-invalid={!!state.fields?.includes("confirm")} />
        {t("deleteConfirm")}
      </label>
      <div className="flex flex-wrap gap-2.5">
        <Button type="submit" size="sm" disabled={pending} className="bg-danger shadow-none hover:bg-[#9A2017]">
          {pending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Trash2 className="size-4" aria-hidden="true" />}
          {t("deleteFinal")}
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setOpen(false)} disabled={pending}>
          {t("cancel")}
        </Button>
      </div>
    </form>
  );
}
