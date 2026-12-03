import { NextResponse, type NextRequest } from "next/server";
import { publicPaths, siteConfig } from "@/config/site";
import { refreshTokens } from "@/lib/api/backend";
import { loginPath, safeNextPath } from "@/lib/auth/redirect";
import {
  ACCESS_COOKIE,
  PATHNAME_HEADER,
  REFRESH_COOKIE,
  clearSessionCookies,
  isRemembered,
  setSessionCookies,
  type Tokens,
} from "@/lib/auth/session";

/**
 * OPTIMISTIC only: redirects on cookie presence, never decides authorization.
 * Pages and route handlers re-check through lib/auth/dal (authoritative).
 *
 * It also refreshes an expired access token when only the refresh cookie is left, because
 * Server Components cannot write cookies and would otherwise render a signed-out page.
 */
function isPublic(pathname: string) {
  return publicPaths.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;
  let accessToken = request.cookies.get(ACCESS_COOKIE)?.value;
  let rotated: Tokens | undefined;
  let refreshFailed = false;

  if (!accessToken && refreshToken) {
    try {
      rotated = await refreshTokens(refreshToken);
      accessToken = rotated.accessToken;
      // Make the fresh token visible to this render as well as to the browser.
      request.cookies.set(ACCESS_COOKIE, rotated.accessToken);
      request.cookies.set(REFRESH_COOKIE, rotated.refreshToken);
    } catch {
      refreshFailed = true;
    }
  }

  let response: NextResponse;
  if (!accessToken && !isPublic(pathname)) {
    response = NextResponse.redirect(new URL(loginPath(`${pathname}${search}`), request.url));
  } else if (accessToken && pathname === siteConfig.loginPath) {
    const next = safeNextPath(request.nextUrl.searchParams.get("next"), siteConfig.homePath);
    response = NextResponse.redirect(new URL(next, request.url));
  } else {
    const headers = new Headers(request.headers);
    headers.set(PATHNAME_HEADER, `${pathname}${search}`);
    response = NextResponse.next({ request: { headers } });
  }

  if (rotated) setSessionCookies(response.cookies, rotated, isRemembered(request.cookies));
  if (refreshFailed) clearSessionCookies(response.cookies);
  return response;
}

export const config = {
  // Skip API routes (they authenticate themselves), Next internals and files with an extension.
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
