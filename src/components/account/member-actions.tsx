"use client";

import { Check, Heart, Loader2, LogIn, LogOut, Users } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { useSession } from "./use-session";

/*
 * Personal actions on public pages. They run in the browser as the signed-in
 * member; row-level security limits each write to the member's own rows, and
 * database triggers set membership status (open vs. approval groups).
 */

function SignInPrompt({ label, className }: { label: string; className?: string }) {
  return (
    <Link href="/sign-in" className={cn(buttonVariants({ variant: "ghost", size: "sm" }), className)}>
      <LogIn className="flip-rtl size-4" aria-hidden="true" />
      {label}
    </Link>
  );
}

// ---------------------------------------------------------------- mosque choice

export function ChooseMosqueButton({ mosqueId }: { mosqueId: string }) {
  const t = useTranslations("Member");
  const { user, loading } = useSession();
  const [current, setCurrent] = useState<string | null | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!user) return;
    createClient()
      .from("profiles")
      .select("preferred_mosque_id")
      .eq("id", user.id)
      .single()
      .then(({ data }) => setCurrent(data?.preferred_mosque_id ?? null));
  }, [user]);

  if (loading) return <Button size="sm" variant="ghost" disabled aria-busy="true">{t("loading")}</Button>;
  if (!user) return <SignInPrompt label={t("signInToChoose")} />;

  const isMine = current === mosqueId;
  async function toggle() {
    setBusy(true);
    setError(false);
    const next = isMine ? null : mosqueId;
    const { error: err } = await createClient().from("profiles").update({ preferred_mosque_id: next }).eq("id", user!.id);
    if (err) setError(true);
    else setCurrent(next);
    setBusy(false);
  }

  return (
    <div className="flex flex-col gap-1.5">
      <Button size="sm" variant={isMine ? "accent" : "primary"} onClick={toggle} disabled={busy || current === undefined} aria-pressed={isMine}>
        {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Check className="size-4" aria-hidden="true" />}
        {isMine ? t("yourMosque") : t("chooseMosque")}
      </Button>
      {isMine && <span className="text-[13px] text-muted">{t("changeAnyTime")}</span>}
      {error && <span role="alert" className="text-[13px] font-semibold text-danger">{t("error")}</span>}
    </div>
  );
}

// ---------------------------------------------------------------- group membership

type Membership = { status: "pending" | "active"; role: "member" | "coordinator" } | null;

export function GroupMembershipButton({ groupId }: { groupId: string }) {
  const t = useTranslations("Member");
  const { user, loading } = useSession();
  const [membership, setMembership] = useState<Membership | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  const [version, setVersion] = useState(0);
  const reload = () => setVersion((v) => v + 1);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    createClient()
      .from("group_members")
      .select("status, role")
      .eq("group_id", groupId)
      .eq("user_id", user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (!cancelled) setMembership(data ?? null);
      });
    return () => {
      cancelled = true;
    };
  }, [user, groupId, version]);

  if (loading) return <Button size="sm" variant="ghost" disabled aria-busy="true">{t("loading")}</Button>;
  if (!user) return <SignInPrompt label={t("signInToJoin")} />;

  async function join() {
    setBusy(true);
    setError(false);
    // Status and role are decided by the database (open → active, approval → pending).
    const { error: err } = await createClient().from("group_members").insert({ group_id: groupId, user_id: user!.id });
    if (err) setError(true);
    reload();
    setBusy(false);
  }

  async function leave() {
    setBusy(true);
    setError(false);
    const { error: err } = await createClient().from("group_members").delete().eq("group_id", groupId).eq("user_id", user!.id);
    if (err) setError(true);
    reload();
    setBusy(false);
  }

  return (
    <div className="flex flex-col items-start gap-1.5">
      {membership ? (
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-2 text-sm font-bold text-primary-ink">
            <Users className="size-4" aria-hidden="true" />
            {membership.status === "pending" ? t("requestSent") : t("youAreMember")}
          </span>
          <Button size="sm" variant="ghost" onClick={leave} disabled={busy}>
            <LogOut className="flip-rtl size-4" aria-hidden="true" />
            {membership.status === "pending" ? t("cancelRequest") : t("leave")}
          </Button>
        </div>
      ) : (
        <Button size="sm" onClick={join} disabled={busy || membership === undefined}>
          {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Users className="size-4" aria-hidden="true" />}
          {t("join")}
        </Button>
      )}
      {error && <span role="alert" className="text-[13px] font-semibold text-danger">{t("error")}</span>}
    </div>
  );
}

// ---------------------------------------------------------------- event interest

export function InterestButton({ eventId }: { eventId: string }) {
  const t = useTranslations("Member");
  const { user, loading } = useSession();
  const [interested, setInterested] = useState<boolean | undefined>(undefined);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user) return;
    createClient()
      .from("event_interests")
      .select("event_id")
      .eq("event_id", eventId)
      .eq("user_id", user.id)
      .maybeSingle()
      .then(({ data }) => setInterested(!!data));
  }, [user, eventId]);

  if (loading) return null;
  if (!user) {
    return (
      <Link href="/sign-in" className={buttonVariants({ variant: "ghost", size: "sm" })}>
        <Heart className="size-4 text-[#B4600F]" aria-hidden="true" />
        {t("interested")}
      </Link>
    );
  }

  async function toggle() {
    setBusy(true);
    const db = createClient();
    const { error } = interested
      ? await db.from("event_interests").delete().eq("event_id", eventId).eq("user_id", user!.id)
      : await db.from("event_interests").insert({ event_id: eventId, user_id: user!.id });
    if (!error) setInterested(!interested);
    setBusy(false);
  }

  return (
    <Button size="sm" variant={interested ? "accent" : "ghost"} onClick={toggle} disabled={busy || interested === undefined} aria-pressed={!!interested}>
      <Heart className={cn("size-4", interested ? "fill-ink" : "text-[#B4600F]")} aria-hidden="true" />
      {interested ? t("youreInterested") : t("interested")}
    </Button>
  );
}
