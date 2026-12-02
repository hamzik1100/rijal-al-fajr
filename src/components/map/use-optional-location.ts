"use client";

import { useCallback, useState } from "react";
import type { LatLng } from "./map-config";

export type LocationState = "idle" | "consent" | "locating" | "located" | "denied" | "unavailable";

/**
 * Optional, one-off location lookup. We explain first (our own consent step),
 * then ask the browser. The position stays in memory for this page only —
 * it is never saved to the account or sent to our server.
 */
export function useOptionalLocation() {
  const [state, setState] = useState<LocationState>("idle");
  const [position, setPosition] = useState<LatLng | null>(null);

  const ask = useCallback(() => setState("consent"), []);
  const cancel = useCallback(() => setState((s) => (s === "consent" ? "idle" : s)), []);
  const clear = useCallback(() => {
    setPosition(null);
    setState("idle");
  }, []);

  const confirm = useCallback(() => {
    if (!("geolocation" in navigator)) {
      setState("unavailable");
      return;
    }
    setState("locating");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        // Round to ~11 m: enough for "nearby", less precise than the device fix.
        setPosition({ lat: Math.round(pos.coords.latitude * 1e4) / 1e4, lng: Math.round(pos.coords.longitude * 1e4) / 1e4 });
        setState("located");
      },
      (err) => setState(err.code === err.PERMISSION_DENIED ? "denied" : "unavailable"),
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 60000 },
    );
  }, []);

  return { state, position, ask, confirm, cancel, clear };
}
