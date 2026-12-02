import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { FEATURES } from "@/lib/features";

/** Switched off in src/lib/features.ts: the page answers "not found". */
export default function FeatureGate({ children }: { children: ReactNode }) {
  if (!FEATURES.community) notFound();
  return children;
}
