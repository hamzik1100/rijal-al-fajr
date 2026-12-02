import { z } from "zod";

const optionalUuid = z
  .string()
  .trim()
  .transform((v) => (v === "" ? null : v))
  .pipe(z.uuid().nullable());

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => (v === "" ? null : v));

export const ProfileSchema = z.object({
  fullName: z.string().trim().min(2, "name").max(120, "name"),
  locale: z.enum(["ar", "en"]),
  cityId: optionalUuid,
  districtId: optionalUuid,
});

export const AVAILABILITY = ["early_morning", "evening", "weekend", "ramadan"] as const;

export const VolunteerSchema = z.object({
  cityId: z.uuid("city"),
  districtId: optionalUuid,
  availability: z.array(z.enum(AVAILABILITY)).max(AVAILABILITY.length),
  skills: z.array(z.uuid()).max(30),
  phone: optionalText(32).refine((v) => v === null || /^[+0-9 ()-]{6,32}$/.test(v), "phone"),
  skillsNote: optionalText(1000),
  consent: z.literal("on", { error: "consent" }),
});
