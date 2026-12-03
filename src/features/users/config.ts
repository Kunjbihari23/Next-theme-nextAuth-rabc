import type { BadgeStatusColor } from "@/components/ui/badge";

export const USER_ROLES = ["admin", "manager", "viewer"] as const;
export const USER_STATUSES = ["active", "invited", "suspended"] as const;
export type UserRole = (typeof USER_ROLES)[number];
export type UserStatus = (typeof USER_STATUSES)[number];

export const usersPermissions = {
  view: "users.view",
  create: "users.create",
  update: "users.update",
  delete: "users.delete",
} as const;

export const USER_STATUS_COLOR: Record<UserStatus, BadgeStatusColor> = {
  active: "green",
  invited: "blue",
  suspended: "red",
};
