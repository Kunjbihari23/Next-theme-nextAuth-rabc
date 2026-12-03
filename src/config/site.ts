import { appConfig } from "@/config/app";

export const siteConfig = {
  name: appConfig.name,
  /** Where a signed-in user lands when no (valid) ?next= is given. */
  homePath: "/",
  loginPath: "/login",
  forbiddenPath: "/forbidden",
  pageSizes: [10, 20, 50, 100] as const,
  defaultPageSize: 10,
  searchDebounceMs: 300,
} as const;

/** Routes reachable without a session. proxy.ts and the login redirect both read this. */
export const publicPaths = [
  "/login",
  "/forgot-password",
  "/reset-password",
] as const;
