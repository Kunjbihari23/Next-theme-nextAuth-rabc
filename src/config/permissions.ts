/**
 * Permission catalog: modules x actions. Keys are `module.action`.
 * `manage` implies every other action of the same module (see lib/permissions.ts).
 * Add a module here first; nav, pages, <Can> and the DAL all use these keys.
 */
export const permissionCatalog = {
  dashboard: ["view"],
  users: ["view", "create", "update", "delete", "manage"],
} as const satisfies Record<string, readonly PermissionAction[]>;

export type PermissionAction = "view" | "create" | "update" | "delete" | "manage";
export type PermissionModule = keyof typeof permissionCatalog;
export type Permission = {
  [M in PermissionModule]: `${M}.${(typeof permissionCatalog)[M][number]}`;
}[PermissionModule];
