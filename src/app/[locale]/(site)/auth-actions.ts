"use server";

import { getLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { getSiteOrigin } from "@/lib/site-url";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { EmailSchema, safeNextPath, SignInSchema, SignUpSchema } from "@/lib/validation/auth";

export type AuthFormState = {
  status: "idle" | "error" | "check-email";
  fields?: string[];
  error?: "invalid" | "failed" | "notConfigured";
};

function fieldsOf(issues: { path: PropertyKey[] }[]) {
  return [...new Set(issues.map((i) => String(i.path[0])))];
}

/** Member sign-up. Supabase sends a confirmation email when confirmations are enabled. */
export async function signUpMember(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  if (!isSupabaseConfigured()) return { status: "error", error: "notConfigured" };
  const parsed = SignUpSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    password: formData.get("password"),
    ageConfirmed: formData.get("ageConfirmed"),
  });
  if (!parsed.success) return { status: "error", fields: fieldsOf(parsed.error.issues) };

  const locale = await getLocale();
  const origin = await getSiteOrigin();
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { full_name: parsed.data.fullName, locale, age_confirmed: true },
      emailRedirectTo: `${origin}/${locale}/auth/callback?next=${encodeURIComponent(`/${locale}/account`)}`,
    },
  });

  // Don't reveal whether an email is already registered.
  if (error && error.code !== "user_already_exists") return { status: "error", error: "failed" };
  if (data?.session) redirect({ href: "/account", locale });
  return { status: "check-email" };
}

export async function signInMember(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  if (!isSupabaseConfigured()) return { status: "error", error: "notConfigured" };
  const parsed = SignInSchema.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return { status: "error", fields: fieldsOf(parsed.error.issues) };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { status: "error", error: "invalid" };

  const locale = await getLocale();
  redirect({ href: safeNextPath(formData.get("next"), "/account"), locale });
  return { status: "idle" };
}

/** Always answers "check your email" so accounts can't be discovered. */
export async function requestPasswordReset(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  if (!isSupabaseConfigured()) return { status: "error", error: "notConfigured" };
  const parsed = EmailSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) return { status: "error", fields: ["email"] };

  const locale = await getLocale();
  const origin = await getSiteOrigin();
  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${origin}/${locale}/auth/callback?next=${encodeURIComponent(`/${locale}/account/password`)}`,
  });
  return { status: "check-email" };
}

export async function signOutMember() {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  const locale = await getLocale();
  redirect({ href: "/", locale });
}
