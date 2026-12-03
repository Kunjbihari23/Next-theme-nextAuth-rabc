/**
 * One-click accounts for testing the UI against the mock backend
 * (scripts/mock-backend.mjs). Shown only when NEXT_PUBLIC_TEST_LOGIN=true.
 * Remove this file and <TestLogin> before going live.
 */
export const TEST_ACCOUNTS = [
  { key: "admin", email: "admin@example.com", password: "Password123!" },
  { key: "viewer", email: "viewer@example.com", password: "Password123!" },
] as const;
