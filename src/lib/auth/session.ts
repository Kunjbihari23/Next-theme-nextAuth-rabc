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
  /** Omitted = browser-session cookie (gone when the browser closes). */
  maxAge?: number;
};

/** Anything with a Next cookie `get` (request.cookies, `await cookies()`). */
type CookieReader = { get: (name: string) => { value: string } | undefined };

/** Header set by proxy.ts so server code knows the current path (for ?next=). */
export const PATHNAME_HEADER = "x-pathname";

export const ACCESS_COOKIE = env.SESSION_ACCESS_COOKIE;
export const REFRESH_COOKIE = env.SESSION_REFRESH_COOKIE;
/** "Remember me" choice, kept so every token rotation keeps the same cookie lifetime. */
export const REMEMBER_COOKIE = `${env.SESSION_REFRESH_COOKIE}_remember`;

/** The access cookie expires a little before the token so server renders never send a dead token. */
const EXPIRY_SKEW_SECONDS = 5;
const DEFAULT_REFRESH_TTL_SECONDS = 60 * 60 * 24 * 7;

function cookieOptions(maxAge?: number): CookieOptions {
  return {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    ...(maxAge === undefined ? {} : { maxAge: Math.max(1, Math.floor(maxAge)) }),
  };
}

export function isRemembered(store: CookieReader) {
  return store.get(REMEMBER_COOKIE)?.value === "1";
}

/**
 * remember = true:  refresh cookie lives for the refresh token's lifetime (survives a browser restart).
 * remember = false: refresh cookie is a browser-session cookie, so closing the browser signs you out.
 * The access cookie always follows the (short) access-token lifetime so a dead token is never sent.
 */
export function setSessionCookies(store: CookieWriter, tokens: Tokens, remember: boolean) {
  const refreshMaxAge = remember
    ? (tokens.refreshExpiresIn ?? DEFAULT_REFRESH_TTL_SECONDS)
    : undefined;
  store.set(
    ACCESS_COOKIE,
    tokens.accessToken,
    cookieOptions(tokens.expiresIn - EXPIRY_SKEW_SECONDS),
  );
  store.set(REFRESH_COOKIE, tokens.refreshToken, cookieOptions(refreshMaxAge));
  if (remember) store.set(REMEMBER_COOKIE, "1", cookieOptions(refreshMaxAge));
  else store.delete(REMEMBER_COOKIE);
}

export function clearSessionCookies(store: CookieWriter) {
  store.delete(ACCESS_COOKIE);
  store.delete(REFRESH_COOKIE);
  store.delete(REMEMBER_COOKIE);
}
