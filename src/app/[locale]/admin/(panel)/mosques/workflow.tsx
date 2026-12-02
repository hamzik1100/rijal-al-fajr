"use client";

import { Check, Eye, EyeOff, RotateCcw, Send, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import { fieldClass, FormAlert } from "@/components/site/form-bits";
import { Button } from "@/components/ui/button";
import { useRouter } from "@/i18n/navigation";
import type { AdminActionState } from "@/lib/admin/forms";
import type { VerificationStatus } from "@/lib/admin/mosques";
import { reviewMosque, setPublished, submitForReview } from "./actions";

/**
 * Verification workflow for one mosque. Buttons follow the database rules:
 * managers submit drafts for review; only verifiers decide and publish.
 */
export function MosqueWorkflow({
  id,
  status,
  published,
  canUpdate,
  canVerify,
  hasLocation,
}: {
  id: string;
  status: VerificationStatus;
  published: boolean;
  canUpdate: boolean;
  canVerify: boolean;
  hasLocation: boolean;
}) {
  const t = useTranslations("Admin.mosques");
  const tc = useTranslations("Admin.common");
  const router = useRouter();
  const [notes, setNotes] = useState("");
  const [result, setResult] = useState<AdminActionState | null>(null);
  const [pending, start] = useTransition();

  const run = (fn: (fd: FormData) => Promise<AdminActionState>, fields: Record<string, string>, confirmText?: string) => {
    if (confirmText && !window.confirm(confirmText)) return;
    const fd = new FormData();
    fd.set("id", id);
    fd.set("notes", notes);
    for (const [k, v] of Object.entries(fields)) fd.set(k, v);
    start(async () => {
      const res = await fn(fd);
      setResult(res);
      if (res.status === "saved") {
        setNotes("");
        router.refresh();
      }
    });
  };

  const reviewable = status === "pending" || status === "draft" || status === "changes_requested";
  const canSubmit = canUpdate && !canVerify && (status === "draft" || status === "changes_requested");

  return (
    <div className="flex flex-col gap-4">
      {result?.status === "error" && <FormAlert>{tc(`errors.${result.error ?? "failed"}`)}</FormAlert>}
      {result?.status === "saved" && <FormAlert tone="success">{tc("saved")}</FormAlert>}

      {(canSubmit || (canVerify && reviewable)) && (
        <label className="flex flex-col gap-2 text-[14.5px] font-bold">
          {canVerify ? t("reviewNotes") : t("submitNotes")}
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} maxLength={2000} className={`${fieldClass} min-h-24`} />
        </label>
      )}

      <div className="flex flex-wrap gap-2.5">
        {canSubmit && (
          <Button size="sm" disabled={pending || !hasLocation} onClick={() => run(submitForReview, {})}>
            <Send className="flip-rtl size-4" aria-hidden="true" />
            {t("submit")}
          </Button>
        )}
        {canVerify && reviewable && (
          <>
            <Button size="sm" disabled={pending || !hasLocation} onClick={() => run(reviewMosque, { decision: "verified" }, t("confirmVerify"))}>
              <Check className="size-4" aria-hidden="true" />
              {t("verify")}
            </Button>
            <Button size="sm" variant="ghost" disabled={pending || !notes.trim()} onClick={() => run(reviewMosque, { decision: "changes_requested" })}>
              <RotateCcw className="size-4" aria-hidden="true" />
              {t("requestChanges")}
            </Button>
            <Button size="sm" variant="ghost" disabled={pending || !notes.trim()} className="text-danger" onClick={() => run(reviewMosque, { decision: "rejected" }, t("confirmReject"))}>
              <X className="size-4" aria-hidden="true" />
              {t("reject")}
            </Button>
          </>
        )}
        {canVerify && status === "verified" && (
          <Button size="sm" variant={published ? "ghost" : "primary"} disabled={pending} onClick={() => run(setPublished, { publish: published ? "0" : "1" })}>
            {published ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
            {published ? t("unpublish") : t("publish")}
          </Button>
        )}
        {canVerify && (status === "verified" || status === "rejected") && (
          <Button size="sm" variant="ghost" disabled={pending} onClick={() => run(reviewMosque, { decision: "changes_requested" }, t("confirmReopen"))}>
            <RotateCcw className="size-4" aria-hidden="true" />
            {t("reopen")}
          </Button>
        )}
      </div>
      {canVerify && reviewable && <p className="text-[13px] text-muted">{t("notesRequired")}</p>}
      {!hasLocation && <p className="text-[13px] font-semibold text-danger">{t("needsLocation")}</p>}
    </div>
  );
}
