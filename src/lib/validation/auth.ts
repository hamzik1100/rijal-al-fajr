import { z } from "zod";

export const PASSWORD_RULES = [
  { key: "length", test: (p: string) => p.length >= 12 },
  { key: "cases", test: (p: string) => /[a-z]/.test(p) && /[A-Z]/.test(p) },
  { key: "number", test: (p: string) => /\d/.test(p) },
  { key: "symbol", test: (p: string) => /[^A-Za-z0-9]/.test(p) },
] as const;

export const strongPassword = z
  .string()
  .max(128)
  .refine((p) => PASSWORD_RULES.every((r) => r.test(p)), "password");

export const SignUpSchema = z.object({
  fullName: z.string().trim().min(2, "name").max(120, "name"),
  email: z.email("email").max(320, "email"),
  password: strongPassword,
  ageConfirmed: z.literal("on", { error: "age" }),
});

export const SignInSchema = z.object({
  email: z.email("email").max(320),
  password: z.string().min(1).max(128),
});

export const EmailSchema = z.object({ email: z.email("email").max(320) });

/** Only same-site relative paths are allowed as post-login destinations. */
export function safeNextPath(next: unknown, fallback: string): string {
  if (typeof next !== "string" || !next.startsWith("/") || next.startsWith("//") || next.includes("\\")) return fallback;
  return next;
}
