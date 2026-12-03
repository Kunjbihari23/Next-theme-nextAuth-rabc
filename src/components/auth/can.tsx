"use client";

import type { ReactNode } from "react";
import type { Permission } from "@/config/permissions";
import { usePermission } from "@/hooks/use-permission";

/** UI-only gate: hides children without the permission. Never a security boundary. */
export function Can({
  permission,
  children,
  fallback = null,
}: {
  permission: Permission;
  children: ReactNode;
  fallback?: ReactNode;
}) {
  return usePermission(permission) ? children : fallback;
}
