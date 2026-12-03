/**
 * Same-origin auth route handlers (src/app/api/auth/*). They set or clear the
 * httpOnly session cookies; the browser never sees a token.
 */
export const AUTH_ROUTES = {
  login: "/api/auth/login",
  logout: "/api/auth/logout",
  forgotPassword: "/api/auth/forgot-password",
  resetPassword: "/api/auth/reset-password",
  changePassword: "/api/auth/change-password",
} as const;
