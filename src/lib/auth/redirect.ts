/**
 * Only same-origin relative paths are allowed as post-login targets (open-redirect guard).
 */
export function safeNextPath(next: string | null | undefined, fallback = "/"): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\"))
    return fallback;
  if (/[\u0000-\u001f]/.test(next)) return fallback;
  if (next.startsWith("/api/") || next === "/login" || next.startsWith("/login?")) return fallback;
  return next;
}

export function loginPath(next?: string) {
  const target = next ? safeNextPath(next, "") : "";
  return target ? `/login?next=${encodeURIComponent(target)}` : "/login";
}
