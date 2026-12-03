"use client";

import type { Permission } from "@/config/permissions";
import { useSession } from "@/components/auth/session-provider";
import { can } from "@/lib/permissions";

/** Cosmetic only (hide/disable UI). The backend and the DAL enforce permissions. */
export function usePermission(permission: Permission): boolean {
  return can(useSession().permissions, permission);
}
