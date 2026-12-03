import { NextResponse, type NextRequest } from "next/server";
import { logoutFromBackend } from "@/lib/api/backend";
import { loginPath } from "@/lib/auth/redirect";
import { REFRESH_COOKIE, clearSessionCookies } from "@/lib/auth/session";

/** POST: user-initiated logout (JSON). */
export async function POST(request: NextRequest) {
  await logoutFromBackend(request.cookies.get(REFRESH_COOKIE)?.value);
  const response = NextResponse.json({ data: { ok: true } });
  clearSessionCookies(response.cookies);
  return response;
}

/** GET: used by the DAL when the session is dead (RSCs cannot clear cookies). Clears, then -> /login?next=. */
export async function GET(request: NextRequest) {
  const response = NextResponse.redirect(
    new URL(loginPath(request.nextUrl.searchParams.get("next") ?? undefined), request.url),
  );
  clearSessionCookies(response.cookies);
  return response;
}
