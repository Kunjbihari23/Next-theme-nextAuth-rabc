/**
 * Email reset links use query params, e.g.
 * /reset-password?token=<value>&type=reset
 * The API expects the token in the path: /api/v1/auth/reset-password/:token
 */
export function getResetPasswordTokenFromSearchParams(
  searchParams: URLSearchParams,
): string {
  return searchParams.get("token")?.trim() ?? "";
}
