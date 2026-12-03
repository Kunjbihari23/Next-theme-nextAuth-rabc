import { expect, type Page } from "@playwright/test";

export const BACKEND = "http://localhost:4010";
export const ADMIN = { email: "admin@example.com", password: "Password123!" };
export const VIEWER = { email: "viewer@example.com", password: "Password123!" };

export async function resetBackend() {
  await fetch(`${BACKEND}/__reset`, { method: "POST" });
}

export async function refreshCalls(): Promise<number> {
  const body = (await (await fetch(`${BACKEND}/__stats`)).json()) as {
    data: { refreshCalls: number };
  };
  return body.data.refreshCalls;
}

export async function login(page: Page, user: { email: string; password: string }) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(user.email);
  await page.getByLabel("Password", { exact: true }).fill(user.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).not.toHaveURL(/\/login/);
}
