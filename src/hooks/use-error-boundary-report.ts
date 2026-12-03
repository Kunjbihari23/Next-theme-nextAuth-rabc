"use client";

import { useEffect } from "react";

export type BoundaryError = Error & { digest?: string };

const CHUNK_ERROR_PATTERN =
  /Loading (CSS )?chunk|Failed to load chunk|Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed/i;

/**
 * A JS/CSS file of the build this tab was opened with is gone - almost always
 * a deploy happened while the tab was open. Re-rendering cannot fix it; only a
 * full reload (which fetches the new build) can.
 */
export function isChunkLoadError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  return (
    error.name === "ChunkLoadError" || CHUNK_ERROR_PATTERN.test(error.message)
  );
}

const RELOAD_KEY = "gg:chunk-reload-at";
/** One automatic reload per window - a broken deploy must not loop forever. */
const RELOAD_WINDOW_MS = 30_000;

function reloadOnceForChunkError(): boolean {
  try {
    const last = Number(sessionStorage.getItem(RELOAD_KEY) ?? 0);
    if (Date.now() - last < RELOAD_WINDOW_MS) return false;
    sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
  } catch {
    // Storage blocked: reloading without a guard could loop, so don't.
    return false;
  }
  window.location.reload();
  return true;
}

/** Shared by every error.tsx: log the real error and recover from stale-deploy chunks. */
export function useErrorBoundaryReport(error: BoundaryError) {
  useEffect(() => {
    console.error(error);
    if (isChunkLoadError(error)) reloadOnceForChunkError();
  }, [error]);
}
