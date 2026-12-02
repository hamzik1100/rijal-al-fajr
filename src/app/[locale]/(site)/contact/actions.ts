"use server";

import { createHash } from "node:crypto";
import { getLocale } from "next-intl/server";
import { headers } from "next/headers";
import { createPublicClient } from "@/lib/supabase/public";
import { ContactSchema, contactFieldErrors, type ContactField } from "@/lib/validation/contact";

export type ContactState = {
  status: "idle" | "sent" | "error";
  fields?: ContactField[];
  error?: "rateLimited" | "failed";
};

/**
 * Stores a contact message through the rate-limited database function
 * public.submit_contact_message (3 per email and 5 per client per hour).
 */
export async function sendContactMessage(_prev: ContactState, formData: FormData): Promise<ContactState> {
  // Honeypot: real people never see or fill this field.
  if (String(formData.get("website") ?? "").length > 0) return { status: "sent" };

  const parsed = ContactSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    subject: formData.get("subject"),
    message: formData.get("message"),
  });
  if (!parsed.success) return { status: "error", fields: contactFieldErrors(parsed.error) };

  const db = createPublicClient();
  if (!db) return { status: "error", error: "failed" };

  // A one-way hash of IP + user agent: lets the database rate-limit without storing either.
  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "unknown";
  const clientKey = createHash("sha256").update(`${ip}|${h.get("user-agent") ?? ""}`).digest("hex");

  const { fullName, email, subject, message } = parsed.data;
  const { error } = await db.rpc("submit_contact_message", {
    p_full_name: fullName,
    p_email: email,
    p_subject: subject,
    p_message: message,
    p_locale: await getLocale(),
    p_client_key: clientKey,
  });

  if (error) return { status: "error", error: error.code === "P0429" ? "rateLimited" : "failed" };
  return { status: "sent" };
}
