"use client";

import { AlertCircle, Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { useRouter } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/client";

type Phase = "checking" | "ready" | "invalid" | "done";

const rules = [
  { key: "length", test: (p: string) => p.length >= 12 },
  { key: "cases", test: (p: string) => /[a-z]/.test(p) && /[A-Z]/.test(p) },
  { key: "number", test: (p: string) => /\d/.test(p) },
  { key: "symbol", test: (p: string) => /[^A-Za-z0-9]/.test(p) },
] as const;

const fieldClass =
  "min-h-12 w-full rounded-[var(--radius-field)] border border-line-2 bg-white px-3.5 text-base text-ink focus:border-primary focus:shadow-[0_0_0_4px_rgb(34_160_75/0.15)] focus:outline-none";

/**
 * Handles Supabase invite and password-recovery links. The link lands here with
 * tokens in the URL fragment (never sent to our server); we turn them into a
 * cookie session, then let the user choose a password.
 */
export function SetPasswordForm({ redirectTo = "/admin" }: { redirectTo?: string }) {
  const t = useTranslations("Admin.setPassword");
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("checking");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    const supabase = createClient();
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const accessToken = hash.get("access_token");
    const refreshToken = hash.get("refresh_token");
    const type = hash.get("type");

    async function init() {
      if (accessToken && refreshToken && (type === "invite" || type === "recovery")) {
        const { error: sessionError } = await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken });
        // Remove tokens from the address bar and history.
        window.history.replaceState(null, "", window.location.pathname);
        setPhase(sessionError ? "invalid" : "ready");
        return;
      }
      const { data } = await supabase.auth.getUser();
      setPhase(data.user ? "ready" : "invalid");
    }
    void init();
  }, []);

  const passed = rules.map((r) => r.test(password));
  const strong = passed.every(Boolean);
  const matches = password.length > 0 && password === confirm;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!strong || !matches) {
      setError(t("weak"));
      return;
    }
    startTransition(async () => {
      const supabase = createClient();
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) {
        setError(t("failed"));
        return;
      }
      setPhase("done");
      router.replace(redirectTo);
    });
  }

  if (phase === "checking") {
    return <p aria-busy="true" className="text-muted">{t("checking")}</p>;
  }

  if (phase === "invalid") {
    return (
      <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-[#F5C9C5] bg-danger-soft px-3.5 py-3 text-sm font-semibold text-[#9A2017]">
        <AlertCircle className="mt-0.5 size-[18px] shrink-0" aria-hidden="true" />
        {t("invalidLink")}
      </div>
    );
  }

  if (phase === "done") {
    return <p role="status" className="font-semibold text-primary-ink">{t("done")}</p>;
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-[18px]" noValidate>
      {error && (
        <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-[#F5C9C5] bg-danger-soft px-3.5 py-3 text-sm font-semibold text-[#9A2017]">
          <AlertCircle className="mt-0.5 size-[18px] shrink-0" aria-hidden="true" />
          {error}
        </div>
      )}
      <label className="flex flex-col gap-2 text-[14.5px] font-bold">
        {t("password")}
        <input
          type="password"
          autoComplete="new-password"
          dir="ltr"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={fieldClass}
        />
      </label>
      <ul className="flex flex-col gap-1.5" aria-live="polite">
        {rules.map((r, i) => (
          <li key={r.key} className={`flex items-center gap-2 text-[13.5px] font-semibold ${passed[i] ? "text-primary-ink" : "text-muted"}`}>
            <Check className={`size-4 ${passed[i] ? "opacity-100" : "opacity-30"}`} aria-hidden="true" />
            {t(`rules.${r.key}`)}
          </li>
        ))}
      </ul>
      <label className="flex flex-col gap-2 text-[14.5px] font-bold">
        {t("confirm")}
        <input
          type="password"
          autoComplete="new-password"
          dir="ltr"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          aria-invalid={confirm.length > 0 && !matches}
          className={fieldClass}
        />
      </label>
      <Button type="submit" size="lg" disabled={pending || !strong || !matches}>
        {pending ? t("saving") : t("save")}
      </Button>
    </form>
  );
}
