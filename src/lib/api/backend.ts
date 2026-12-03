import "server-only";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import API from "@/config/api/api";
import { env } from "@/config/env";
import { errorFromBody, unwrap } from "@/lib/api/envelope";
import { ApiError, toApiError } from "@/lib/api/errors";
import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  clearSessionCookies,
  isRemembered,
  setSessionCookies,
  type Tokens,
} from "@/lib/auth/session";

/**
 * Server -> backend. The ONLY module allowed to call fetch() (the browser uses
 * the axios client in config/instance/instance.ts, which only talks to the BFF).
 * Backend response shapes are adapted in lib/api/envelope.ts; paths live in
 * config/api/api.ts.
 * Tokens live in httpOnly cookies and are attached here; the browser never sees them.
 */

const tokensSchema = z.object({
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
  expiresIn: z.number().positive(),
  refreshExpiresIn: z.number().positive().optional(),
});

function backendUrl(path: string, search = "") {
  return `${env.BACKEND_URL.replace(/\/$/, "")}${path.startsWith("/") ? path : `/${path}`}${search}`;
}

async function readJson(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

/** JSON call to the backend that throws ApiError on non-2xx and returns the unwrapped envelope. */
export async function backendJson<T>(
  path: string,
  init: { method?: string; body?: unknown; accessToken?: string; schema?: z.ZodType<T> } = {},
): Promise<T> {
  const headers = new Headers({ Accept: "application/json" });
  if (init.body !== undefined) headers.set("Content-Type", "application/json");
  if (init.accessToken) headers.set("Authorization", `Bearer ${init.accessToken}`);
  let response: Response;
  try {
    response = await fetch(backendUrl(path), {
      method: init.method ?? "GET",
      headers,
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
      cache: "no-store",
    });
  } catch (error) {
    throw toApiError(error);
  }
  const body = await readJson(response);
  if (!response.ok) throw errorFromBody(response.status, body);
  const data = unwrap<unknown>(body);
  if (!init.schema) return data as T;
  const parsed = init.schema.safeParse(data);
  if (!parsed.success) {
    throw new ApiError({
      status: 502,
      code: "invalid_response",
      message: "Unexpected backend response",
    });
  }
  return parsed.data;
}

export function loginWithPassword(credentials: { email: string; password: string }) {
  return backendJson(API.auth.login, { method: "POST", body: credentials, schema: tokensSchema });
}

export async function logoutFromBackend(refreshToken: string | undefined) {
  if (!refreshToken) return;
  await backendJson(API.auth.logout, { method: "POST", body: { refreshToken } }).catch(
    () => undefined,
  );
}

// ---------------------------------------------------------------------------------------------
// Single-flight refresh.
// N parallel requests that hit an expired token share ONE refresh call. With rotating refresh
// tokens a second call with the same (now used) token would fail and log the user out.
// The settled result is kept for a short grace window so a request that still carries the old
// refresh cookie (sent before the browser stored the new one) gets the same new tokens.
// ponytail: per-process memory. With several server instances, put this in a shared store
// (Redis) or have the backend accept a just-rotated refresh token for a few seconds.
// ---------------------------------------------------------------------------------------------
const REFRESH_GRACE_MS = 10_000;
const refreshes = new Map<string, { promise: Promise<Tokens>; settledAt?: number }>();

export function refreshTokens(refreshToken: string): Promise<Tokens> {
  const now = Date.now();
  for (const [key, entry] of refreshes) {
    if (entry.settledAt !== undefined && now - entry.settledAt > REFRESH_GRACE_MS)
      refreshes.delete(key);
  }
  const existing = refreshes.get(refreshToken);
  if (existing) return existing.promise;

  const entry: { promise: Promise<Tokens>; settledAt?: number } = {
    promise: backendJson(API.auth.refresh, {
      method: "POST",
      body: { refreshToken },
      schema: tokensSchema,
    }),
  };
  entry.promise.then(
    () => {
      entry.settledAt = Date.now();
    },
    () => {
      refreshes.delete(refreshToken);
    },
  );
  refreshes.set(refreshToken, entry);
  return entry.promise;
}

/** Test hook. */
export function resetRefreshCache() {
  refreshes.clear();
}

// ---------------------------------------------------------------------------------------------
// BFF proxy: /api/bff/<path> -> BACKEND_URL/<path>
// ---------------------------------------------------------------------------------------------
const FORWARDED_REQUEST_HEADERS = ["accept", "accept-language", "content-type"];
const FORWARDED_RESPONSE_HEADERS = ["content-type", "content-disposition", "cache-control", "etag"];
const UNSAFE_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

function jsonError(status: number, code: string, message: string) {
  return NextResponse.json({ message, code }, { status });
}

/** CSRF defence in depth on top of SameSite=Lax: unsafe methods must come from our own origin. */
function isSameOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!origin) return true; // same-origin fetches from some browsers omit Origin on GET only; unsafe methods send it
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function proxyToBackend(
  request: NextRequest,
  segments: string[],
): Promise<NextResponse> {
  if (segments.some((segment) => segment === ".." || segment === ".")) {
    return jsonError(400, "bad_request", "Invalid path");
  }
  if (UNSAFE_METHODS.has(request.method) && !isSameOrigin(request)) {
    return jsonError(403, "forbidden", "Cross-origin request blocked");
  }

  const target = backendUrl(
    `/${segments.map(encodeURIComponent).join("/")}`,
    request.nextUrl.search,
  );
  const body =
    request.method === "GET" || request.method === "HEAD" ? undefined : await request.arrayBuffer();
  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;
  let accessToken = request.cookies.get(ACCESS_COOKIE)?.value;
  let rotated: Tokens | undefined;

  const send = (token: string | undefined) => {
    const headers = new Headers();
    for (const name of FORWARDED_REQUEST_HEADERS) {
      const value = request.headers.get(name);
      if (value) headers.set(name, value);
    }
    if (token) headers.set("Authorization", `Bearer ${token}`);
    return fetch(target, {
      method: request.method,
      headers,
      body,
      cache: "no-store",
      redirect: "manual",
    });
  };

  const refresh = async () => {
    if (!refreshToken) return false;
    try {
      rotated = await refreshTokens(refreshToken);
      accessToken = rotated.accessToken;
      return true;
    } catch {
      return false;
    }
  };

  let upstream: Response;
  try {
    if (!accessToken && refreshToken) await refresh();
    upstream = await send(accessToken);
    if (upstream.status === 401 && refreshToken && !rotated && (await refresh())) {
      upstream = await send(accessToken);
    }
  } catch {
    return jsonError(502, "server", "Backend unreachable");
  }

  if (upstream.status === 401 && refreshToken) {
    const response = jsonError(401, "unauthorized", "Session expired");
    clearSessionCookies(response.cookies);
    return response;
  }

  const headers = new Headers();
  for (const name of FORWARDED_RESPONSE_HEADERS) {
    const value = upstream.headers.get(name);
    if (value) headers.set(name, value);
  }
  const response = new NextResponse(upstream.status === 204 ? null : upstream.body, {
    status: upstream.status,
    headers,
  });
  if (rotated) setSessionCookies(response.cookies, rotated, isRemembered(request.cookies));
  return response;
}
