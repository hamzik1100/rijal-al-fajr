"use client";

import type { Map as MapLibreMap, MapOptions } from "maplibre-gl";
import { useCallback, useEffect, useRef, useState } from "react";
import { BASEMAP_STYLE_URL } from "./map-config";
import "maplibre-gl/dist/maplibre-gl.css";

export type MapLibreModule = typeof import("maplibre-gl");

/** How long the map may take before we give up and show the list fallback. */
const LOAD_TIMEOUT_MS = 30_000;
/** After an early non-tile error, how long the style still has to finish loading. */
const ERROR_GRACE_MS = 10_000;

/**
 * Creates a MapLibre map in `containerRef` after the library loads (it is
 * browser-only and large, so it is imported on demand). Cleans up on unmount.
 * Size the container with width and height (e.g. `size-full`), not `absolute
 * inset-0`: MapLibre's CSS makes it `position: relative`, so it would be 0px tall.
 *
 * Only a map that never finishes loading counts as failed: a missing tile,
 * glyph or icon during start-up is recoverable and must not hide the map.
 */
export function useMapLibre(options: Omit<MapOptions, "container" | "style">) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const libRef = useRef<MapLibreModule | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error" | "unsupported">("loading");
  const [attempt, setAttempt] = useState(0);
  const optionsRef = useRef(options);

  const retry = useCallback(() => {
    setStatus("loading");
    setAttempt((n) => n + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    let loaded = false;
    let map: MapLibreMap | null = null;
    const timers: ReturnType<typeof setTimeout>[] = [];

    // MapLibre needs WebGL2; skip the download on devices that can't draw it.
    if (!document.createElement("canvas").getContext("webgl2")) {
      queueMicrotask(() => !cancelled && setStatus("unsupported"));
      return () => {
        cancelled = true;
      };
    }

    const fail = (reason: unknown) => {
      if (cancelled || loaded) return;
      console.error("[map] failed to load:", reason);
      setStatus("error");
    };
    timers.push(setTimeout(() => fail(new Error(`not loaded after ${LOAD_TIMEOUT_MS / 1000}s`)), LOAD_TIMEOUT_MS));

    import("maplibre-gl")
      .then((lib) => {
        if (cancelled || !containerRef.current) return;
        libRef.current = lib;
        // MapLibre looks for its worker next to its own file, which it cannot
        // find once bundled: it falls back to an empty URL and no map loads.
        // The bundler serves this copy from the same installed package, so the
        // worker always matches the library version.
        lib.setWorkerUrl(new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).href);
        try {
          map = new lib.Map({
            container: containerRef.current,
            style: BASEMAP_STYLE_URL,
            attributionControl: { compact: true },
            ...optionsRef.current,
          });
        } catch (err) {
          // e.g. WebGL context could not be created on this device
          fail(err);
          return;
        }
        map.addControl(new lib.NavigationControl({ showCompass: false }), "top-right");
        map.on("load", () => {
          if (cancelled) return;
          loaded = true;
          mapRef.current = map;
          setStatus("ready");
        });
        map.on("error", (e) => {
          if (loaded) return; // after load, errors are tile hiccups the map recovers from
          const ev = e as unknown as { sourceId?: string; tile?: unknown; error?: Error };
          if (ev.sourceId || ev.tile) {
            console.warn("[map] tile error (ignored):", ev.error?.message);
            return;
          }
          console.warn("[map] start-up error, waiting for the style:", ev.error?.message);
          timers.push(setTimeout(() => fail(ev.error), ERROR_GRACE_MS));
        });
      })
      .catch(fail);

    return () => {
      cancelled = true;
      for (const t of timers) clearTimeout(t);
      map?.remove();
      mapRef.current = null;
    };
  }, [attempt]);

  return { containerRef, mapRef, libRef, status, retry };
}
