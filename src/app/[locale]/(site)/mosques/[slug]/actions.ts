"use server";

import { createHash } from "node:crypto";
import { getLocale } from "next-intl/server";
import { headers } from "next/headers";
import { z } from "zod";
import { createPublicClient } from "@/lib/supabase/public";

export type ChooseState = {
  status: "idle" | "chosen" | "error";
  fields?: ("fullName" | "phone" | "consent")[];
  error?: "rateLimited" | "failed";
};

const ChooseSchema = z.object({
  mosqueId: z.uuid(),
  fullName: z.string().trim().min(2, "fullName").max(120, "fullName"),
  // Somaliland numbers like 063 4xx xxxx or +252 63 …; spaces and dashes allowed.
  phone: z
    .string()
    .trim()
    .max(24, "phone")
    .refine((v) => /^\+?[0-9 ()-]+$/.test(v) && v.replace(/\D/g, "").length >= 6 && v.replace(/\D/g, "").length <= 15, "phone"),
  consent: z.literal("on", { error: "consent" }),
});

/**
 * "This is my mosque": stores name + phone through the rate-limited database
 * function public.choose_mosque. One choice per phone number.
 */
export async function chooseMosque(_prev: ChooseState, formData: FormData): Promise<ChooseState> {
  // Honeypot: real people never see or fill this field.
  if (String(formData.get("website") ?? "").length > 0) return { status: "chosen" };

  const parsed = ChooseSchema.safeParse({
    mosqueId: formData.get("mosqueId"),
    fullName: formData.get("fullName"),
    phone: formData.get("phone"),
    consent: formData.get("consent"),
  });
  if (!parsed.success) {
    const fields = [...new Set(parsed.error.issues.map((i) => String(i.path[0])))].filter((f): f is "fullName" | "phone" | "consent" =>
      ["fullName", "phone", "consent"].includes(f),
    );
    return { status: "error", fields };
  }

  const db = createPublicClient();
  if (!db) return { status: "error", error: "failed" };

  // A one-way hash of IP + user agent: lets the database rate-limit without storing either.
  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "unknown";
  const clientKey = createHash("sha256").update(`${ip}|${h.get("user-agent") ?? ""}`).digest("hex");

  const { error } = await db.rpc("choose_mosque", {
    p_mosque: parsed.data.mosqueId,
    p_full_name: parsed.data.fullName,
    p_phone: parsed.data.phone,
    p_locale: await getLocale(),
    p_client_key: clientKey,
  });
  if (error) {
    if (error.code === "P0429") return { status: "error", error: "rateLimited" };
    if (error.code === "22023") return { status: "error", fields: ["phone"] };
    return { status: "error", error: "failed" };
  }
  return { status: "chosen" };
}
