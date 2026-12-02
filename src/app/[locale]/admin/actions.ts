"use server";

import { getLocale } from "next-intl/server";
import { z } from "zod";
import { redirect } from "@/i18n/navigation";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export type LoginState = { error: "invalid" | "validation" | "notConfigured" | null };

const LoginSchema = z.object({
  email: z.email().max(320),
  password: z.string().min(1).max(256),
});

/** Email + password sign-in for invited admins. Supabase Auth applies its own rate limits. */
export async function signIn(_prev: LoginState, formData: FormData): Promise<LoginState> {
  if (!isSupabaseConfigured()) return { error: "notConfigured" };

  const parsed = LoginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: "validation" };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  // Same message for unknown email and wrong password, so accounts can't be enumerated.
  if (error) return { error: "invalid" };

  const locale = await getLocale();
  redirect({ href: "/admin", locale });
  return { error: null };
}

export async function signOut() {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  const locale = await getLocale();
  redirect({ href: "/admin/login", locale });
}
