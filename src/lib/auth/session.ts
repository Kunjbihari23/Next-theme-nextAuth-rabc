import "server-only";
import { env } from "@/config/env";

export type Tokens = {
  accessToken: string;
  refreshToken: string;
  /** seconds */
  expiresIn: number;
  /** seconds */
  refreshExpiresIn?: number;
};

/** Anything with Next's ResponseCookies set/delete API: `await cookies()` in route handlers, `response.cookies`. */
type CookieWriter = {
  set: (name: string, value: string, options: CookieOptions) => unknown;
  delete: (name: string) => unknown;
};

type CookieOptions = {
  httpOnly: boolean;
  secure: boolean;
  sameSite: "lax";
  path: string;
  maxAge: number;
};

/** Header set by proxy.ts so server code knows the current path (for ?next=). */
export const PATHNAME_HEADER = "x-pathname";

export const ACCESS_COOKIE = env.SESSION_ACCESS_COOKIE;
export const REFRESH_COOKIE = env.SESSION_REFRESH_COOKIE;

/** The access cookie expires a little before the token so server renders never send a dead token. */
const EXPIRY_SKEW_SECONDS = 5;
const DEFAULT_REFRESH_TTL_SECONDS = 60 * 60 * 24 * 7;

function cookieOptions(maxAge: number): CookieOptions {
  return {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: Math.max(1, Math.floor(maxAge)),
  };
}

export function setSessionCookies(store: CookieWriter, tokens: Tokens) {
  store.set(
    ACCESS_COOKIE,
    tokens.accessToken,
    cookieOptions(tokens.expiresIn - EXPIRY_SKEW_SECONDS),
  );
  store.set(
    REFRESH_COOKIE,
    tokens.refreshToken,
    cookieOptions(tokens.refreshExpiresIn ?? DEFAULT_REFRESH_TTL_SECONDS),
  );
}

export function clearSessionCookies(store: CookieWriter) {
  store.delete(ACCESS_COOKIE);
  store.delete(REFRESH_COOKIE);
}
