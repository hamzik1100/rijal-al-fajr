/**
 * Public-site feature switches. The site currently focuses on one job: finding
 * and choosing the nearest mosque. Switched-off areas keep their code, data and
 * admin screens; their public pages answer "not found" and all links to them
 * are hidden. Turn one back on here — nothing else needs to change.
 */
export const FEATURES = {
  /** Neighbourhood groups (/community) and joining them. */
  community: false,
  /** Events (/events) and "I'm interested". */
  events: false,
  /** Member accounts: /join, /sign-in, /account and volunteer sign-up (/volunteer). */
  accounts: false,
} as const;
