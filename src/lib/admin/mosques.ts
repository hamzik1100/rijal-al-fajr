/** Facility keys stored in `mosques.facilities` (true = confirmed). */
export const FACILITIES = ["wudu", "women_area", "step_free", "quran_classes", "library", "parking"] as const;

export const VERIFICATION_STATUSES = ["draft", "pending", "changes_requested", "verified", "rejected"] as const;
export type VerificationStatus = (typeof VERIFICATION_STATUSES)[number];

export const STATUS_TONE: Record<VerificationStatus, "green" | "amber" | "red" | "grey" | "blue"> = {
  draft: "grey",
  pending: "amber",
  changes_requested: "blue",
  verified: "green",
  rejected: "red",
};
