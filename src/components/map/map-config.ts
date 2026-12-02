/** Shared MapLibre settings. The basemap can be swapped (MapTiler, self-hosted PMTiles) via env. */
export const BASEMAP_STYLE_URL = process.env.NEXT_PUBLIC_MAP_STYLE_URL || "https://tiles.openfreemap.org/styles/liberty";

/** Fonts available on the OpenFreeMap glyph server. */
export const MAP_FONT_BOLD = ["Noto Sans Bold"];

export const MAP_COLORS = {
  primary: "#178A43",
  primaryDeep: "#0F5C2E",
  bright: "#22A04B",
  accent: "#F28C28",
  mint: "#E3F4E8",
  white: "#FFFFFF",
} as const;

/** Used only if no active city has a centre configured. */
export const FALLBACK_VIEW = { center: [44.065, 9.5624] as [number, number], zoom: 12 };

export type LatLng = { lat: number; lng: number };
