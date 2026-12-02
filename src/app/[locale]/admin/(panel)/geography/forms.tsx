"use client";

import { useTranslations } from "next-intl";
import { AdminForm, CheckField, L10nField, SelectField, TextField } from "@/components/admin/form";
import { LocationField } from "@/components/admin/location-field";
import { saveCity, saveDistrict, saveNeighborhood } from "./actions";

type L10n = { ar: string; en: string };
type Option = { value: string; label: string };

function SlugField({ defaultValue }: { defaultValue?: string }) {
  const t = useTranslations("Admin.common");
  return (
    <TextField
      name="slug"
      label={t("slug")}
      hint={t("slugHint")}
      errorText={t("slugError")}
      defaultValue={defaultValue}
      dir="ltr"
      maxLength={60}
      pattern="[a-z0-9-]{2,60}"
    />
  );
}

export function CityForm({
  city,
}: {
  city?: { id: string; name: L10n; slug: string; isActive: boolean; center: { lat: number; lng: number } | null };
}) {
  const t = useTranslations("Admin.geo");
  return (
    <AdminForm action={saveCity} createdHref="/admin/cities/">
      {city && <input type="hidden" name="id" value={city.id} />}
      <L10nField name="name" label={t("name")} defaultValue={city?.name} required maxLength={120} />
      <SlugField defaultValue={city?.slug} />
      <CheckField name="isActive" label={t("active")} hint={t("activeHint")} defaultChecked={city?.isActive ?? false} />
      <LocationField name="center" label={t("center")} hint={t("centerHint")} defaultValue={city?.center ?? null} />
    </AdminForm>
  );
}

export function DistrictForm({ district, cities }: { district?: { id: string; name: L10n; slug: string; cityId: string }; cities: Option[] }) {
  const t = useTranslations("Admin.geo");
  return (
    <AdminForm action={saveDistrict} createdHref="/admin/districts/">
      {district && <input type="hidden" name="id" value={district.id} />}
      <SelectField name="cityId" label={t("city")} options={cities} defaultValue={district?.cityId ?? (cities.length === 1 ? cities[0].value : "")} placeholder={t("chooseCity")} required />
      <L10nField name="name" label={t("name")} defaultValue={district?.name} required maxLength={120} />
      <SlugField defaultValue={district?.slug} />
    </AdminForm>
  );
}

export function NeighborhoodForm({
  neighborhood,
  districts,
}: {
  neighborhood?: { id: string; name: L10n; slug: string; districtId: string };
  districts: Option[];
}) {
  const t = useTranslations("Admin.geo");
  return (
    <AdminForm action={saveNeighborhood} createdHref="/admin/neighbourhoods/">
      {neighborhood && <input type="hidden" name="id" value={neighborhood.id} />}
      <SelectField name="districtId" label={t("district")} options={districts} defaultValue={neighborhood?.districtId ?? ""} placeholder={t("chooseDistrict")} required />
      <L10nField name="name" label={t("name")} defaultValue={neighborhood?.name} required maxLength={120} />
      <SlugField defaultValue={neighborhood?.slug} />
    </AdminForm>
  );
}
