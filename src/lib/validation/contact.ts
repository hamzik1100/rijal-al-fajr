import { z } from "zod";

/** Mosques are added by administrators only, so "mosque_registration" is not offered publicly. */
export const CONTACT_SUBJECTS = ["general", "partnership", "volunteer", "technical", "other"] as const;
export type ContactSubject = (typeof CONTACT_SUBJECTS)[number];

/** Shared by the browser (instant feedback) and the server action (authoritative). Mirrors DB checks. */
export const ContactSchema = z.object({
  fullName: z.string().trim().min(2, "name").max(120, "name"),
  email: z.email("email").max(320, "email"),
  subject: z.enum(CONTACT_SUBJECTS),
  message: z.string().trim().min(10, "message").max(5000, "message"),
});

export type ContactInput = z.infer<typeof ContactSchema>;
export type ContactField = "name" | "email" | "message";

export function contactFieldErrors(error: z.ZodError): ContactField[] {
  const fields = new Set<ContactField>();
  for (const issue of error.issues) {
    const key = issue.path[0];
    if (key === "fullName") fields.add("name");
    else if (key === "email") fields.add("email");
    else if (key === "message") fields.add("message");
  }
  return [...fields];
}
