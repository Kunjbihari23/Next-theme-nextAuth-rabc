/**
 * Backend endpoint registry: the one place backend paths live.
 * Server code (lib/api/backend.ts, route handlers) and feature services read
 * from here. Paths are relative to BACKEND_URL; the browser reaches them
 * through the BFF (/api/bff/<path>), never directly.
 */
const API = {
  auth: {
    login: "/auth/login",
    logout: "/auth/logout",
    refresh: "/auth/refresh",
    me: "/auth/me",
    forgotPassword: "/auth/forgot-password",
    resetPassword: "/auth/reset-password",
    changePassword: "/auth/change-password",
  },
  dashboard: {
    stats: "/dashboard/stats",
  },
  users: {
    list: "/users",
    detail: (id: string) => `/users/${encodeURIComponent(id)}`,
    bulkDelete: "/users/bulk-delete",
  },
} as const;

export default API;
