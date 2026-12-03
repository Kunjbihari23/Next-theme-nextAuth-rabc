import "server-only";
import type { Route } from "next";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { z } from "zod";
import { permissionCatalog, type Permission } from "@/config/permissions";
import { siteConfig } from "@/config/site";
import API from "@/config/api/api";
import { backendJson } from "@/lib/api/backend";
import { isApiError } from "@/lib/api/errors";
import { ACCESS_COOKIE, PATHNAME_HEADER, REFRESH_COOKIE } from "@/lib/auth/session";
import { loginPath } from "@/lib/auth/redirect";
import { can } from "@/lib/permissions";
import type { Session } from "@/types/session";

/**
 * Data Access Layer: the AUTHORITATIVE auth check. Call requireSession()/requirePermission()
 * in every page and route handler. proxy.ts is only an optimistic redirect; <Can> is cosmetic.
 */

const knownPermissions = new Set<string>(
  Object.entries(permissionCatalog).flatMap(([module, actions]) =>
    actions.map((a) => `${module}.${a}`),
  ),
);

const meSchema = z.object({
  id: z.coerce.string(),
  name: z.string(),
  email: z.string(),
  role: z.string(),
  permissions: z.array(z.string()),
});

/** One /me call per request, shared by layout, page and route handlers (React cache). */
export const getSession = cache(async (): Promise<Session | null> => {
  const accessToken = (await cookies()).get(ACCESS_COOKIE)?.value;
  if (!accessToken) return null;
  try {
    const me = await backendJson(API.auth.me, { accessToken, schema: meSchema });
    return {
      user: { id: me.id, name: me.name, email: me.email, role: me.role },
      permissions: me.permissions.filter((p): p is Permission => knownPermissions.has(p)),
    };
  } catch (error) {
    if (isApiError(error) && (error.status === 401 || error.status === 403)) return null;
    throw error;
  }
});

async function currentPath() {
  return (await headers()).get(PATHNAME_HEADER) ?? siteConfig.homePath;
}

export async function requireSession(): Promise<Session> {
  const session = await getSession();
  if (session) return session;
  const next = await currentPath();
  const hasCookies = (await cookies()).has(REFRESH_COOKIE) || (await cookies()).has(ACCESS_COOKIE);
  // Server components cannot clear cookies; let the logout route clear them, then go to /login.
  // Without that step proxy.ts would bounce /login back to / while stale cookies remain.
  if (hasCookies) redirect(`/api/auth/logout?next=${encodeURIComponent(next)}` as Route);
  redirect(loginPath(next) as Route);
}

export async function requirePermission(permission: Permission): Promise<Session> {
  const session = await requireSession();
  if (!can(session.permissions, permission)) redirect(siteConfig.forbiddenPath);
  return session;
}
