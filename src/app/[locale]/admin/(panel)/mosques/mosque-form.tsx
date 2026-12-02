"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { AdminForm, CheckField, L10nField, TextField } from "@/components/admin/form";
import { LocationField } from "@/components/admin/location-field";
import { Field, fieldClass } from "@/components/site/form-bits";
import { FACILITIES } from "@/lib/admin/mosques";
import { saveMosque } from "./actions";

type L10n = { ar: string; en: string };
type Opt = { value: string; label: string; parent?: string };

export type MosqueFormValue = {
  id: string;
  name: L10n;
  slug: string;
  cityId: string;
  districtId: string | null;
  neighborhoodId: string | null;
  location: { lat: number; lng: number } | null;
  address: L10n;
  description: L10n;
  capacity: number | null;
  capacityVerified: boolean;
  facilities: Record<string, boolean>;
  imamName: string;
  imamPublic: boolean;
  contactPhone: string;
  contactEmail: string;
  contactPublic: boolean;
};

export function MosqueForm({
  mosque,
  cities,
  districts,
  neighborhoods,
  centers,
}: {
  mosque?: MosqueFormValue;
  cities: Opt[];
  districts: Opt[];
  neighborhoods: Opt[];
  centers: Record<string, { lat: number; lng: number }>;
}) {
  const t = useTranslations("Admin.mosques");
  const tf = useTranslations("MosqueDetail.facility");
  const [city, setCity] = useState(mosque?.cityId ?? (cities.length === 1 ? cities[0].value : ""));
  const [district, setDistrict] = useState(mosque?.districtId ?? "");
  const cityDistricts = districts.filter((d) => d.parent === city);
  const districtHoods = neighborhoods.filter((n) => n.parent === district);
  const center = centers[city];

  return (
    <AdminForm action={saveMosque} createdHref="/admin/mosques/">
      {mosque && <input type="hidden" name="id" value={mosque.id} />}

      <Section title={t("identity")}>
        <L10nField name="name" label={t("name")} defaultValue={mosque?.name} required maxLength={160} />
        <TextField name="slug" label={t("slug")} hint={t("slugHint")} defaultValue={mosque?.slug} dir="ltr" maxLength={80} />
      </Section>

      <Section title={t("place")}>
        <div className="grid gap-[18px] md:grid-cols-3">
          <Field id="f-cityId" label={t("city")}>
            <select id="f-cityId" name="cityId" value={city} onChange={(e) => { setCity(e.target.value); setDistrict(""); }} required className={fieldClass}>
              <option value="">{t("choose")}</option>
              {cities.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </Field>
          <Field id="f-districtId" label={t("district")} hint={t("districtHint")}>
            <select id="f-districtId" name="districtId" value={district} onChange={(e) => setDistrict(e.target.value)} disabled={!city} className={fieldClass}>
              <option value="">{t("notSet")}</option>
              {cityDistricts.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}
            </select>
          </Field>
          <Field id="f-neighborhoodId" label={t("neighbourhood")} hint={t("optional")}>
            <select id="f-neighborhoodId" name="neighborhoodId" key={district} defaultValue={mosque?.districtId === district ? (mosque?.neighborhoodId ?? "") : ""} disabled={!district} className={fieldClass}>
              <option value="">{t("none")}</option>
              {districtHoods.map((n) => <option key={n.value} value={n.value}>{n.label}</option>)}
            </select>
          </Field>
        </div>
        <LocationField
          name="location"
          label={t("location")}
          hint={t("locationHint")}
          defaultValue={mosque?.location ?? null}
          center={mosque?.location ? undefined : center ? { ...center, zoom: 13 } : undefined}
        />
        <L10nField name="address" label={t("address")} defaultValue={mosque?.address} maxLength={300} />
      </Section>

      <Section title={t("details")}>
        <L10nField name="description" label={t("description")} defaultValue={mosque?.description} multiline rows={5} maxLength={4000} />
        <div className="grid gap-[18px] md:grid-cols-2">
          <TextField name="capacity" label={t("capacity")} hint={t("capacityHint")} type="number" min={1} max={99999} dir="ltr" defaultValue={mosque?.capacity ?? ""} />
          <div className="flex items-end">
            <CheckField name="capacityVerified" label={t("capacityVerified")} defaultChecked={mosque?.capacityVerified} />
          </div>
        </div>
        <fieldset className="flex flex-col gap-2.5">
          <legend className="mb-1 text-[14.5px] font-bold">{t("facilities")}</legend>
          <p className="-mt-1 text-[13.5px] text-muted">{t("facilitiesHint")}</p>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {FACILITIES.map((f) => (
              <CheckField key={f} name={`facility.${f}`} label={tf(f)} defaultChecked={!!mosque?.facilities[f]} />
            ))}
          </div>
        </fieldset>
      </Section>

      <Section title={t("contact")}>
        <div className="grid gap-[18px] md:grid-cols-3">
          <TextField name="imamName" label={t("imam")} defaultValue={mosque?.imamName} maxLength={120} />
          <TextField name="contactPhone" label={t("phone")} type="tel" dir="ltr" defaultValue={mosque?.contactPhone} maxLength={32} />
          <TextField name="contactEmail" label={t("email")} type="email" dir="ltr" defaultValue={mosque?.contactEmail} maxLength={320} />
        </div>
        <div className="grid gap-2.5 md:grid-cols-2">
          <CheckField name="imamPublic" label={t("imamPublic")} hint={t("publicHint")} defaultChecked={mosque?.imamPublic} />
          <CheckField name="contactPublic" label={t("contactPublic")} hint={t("publicHint")} defaultChecked={mosque?.contactPublic} />
        </div>
      </Section>
    </AdminForm>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-[18px] border-t border-line pt-5 first-of-type:border-0 first-of-type:pt-0">
      <legend className="float-start mb-1 w-full text-[15px] font-extrabold text-primary-ink">{title}</legend>
      {children}
    </fieldset>
  );
}
