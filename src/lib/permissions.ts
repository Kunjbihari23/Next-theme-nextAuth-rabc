import type { Permission } from "@/config/permissions";

/**
 * The one permission check used by the DAL (authoritative), nav, <Can> and hooks (cosmetic).
 * `module.manage` grants every action of that module.
 */
export function can(granted: readonly string[] | undefined, required: Permission): boolean {
  if (!granted?.length) return false;
  if (granted.includes(required)) return true;
  const [module] = required.split(".");
  return granted.includes(`${module}.manage`);
}

export function canAny(granted: readonly string[] | undefined, required: readonly Permission[]) {
  return required.some((permission) => can(granted, permission));
}
