import { expect, test } from "@playwright/test";
import { ADMIN, login, refreshCalls, resetBackend } from "./helpers";

test.beforeEach(resetBackend);

test("unauthenticated /users redirects to /login?next=/users", async ({ page }) => {
  await page.goto("/users");
  await expect(page).toHaveURL(/\/login\?next=%2Fusers$/);
});

test("empty submit shows field errors; wrong password keeps you on login", async ({ page }) => {
  await page.goto("/login?next=%2Fusers");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.locator("[aria-invalid=true]")).toHaveCount(2);
  await page.getByLabel("Email").fill(ADMIN.email);
  await page.getByLabel("Password", { exact: true }).fill("wrong");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("Invalid email or password")).toBeVisible();
  await page.getByLabel("Password", { exact: true }).fill(ADMIN.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/users$/);
});

test("tokens are httpOnly and parallel requests refresh once", async ({ page, context }) => {
  await login(page, ADMIN);
  const cookies = await context.cookies();
  expect(cookies.filter((c) => c.name.startsWith("admin_")).every((c) => c.httpOnly)).toBe(true);
  expect(await page.evaluate(() => document.cookie)).not.toContain("admin_");

  await page.waitForTimeout(7_000); // ACCESS_TTL=6s in playwright.config
  const before = await refreshCalls();
  const statuses = await page.evaluate(() =>
    Promise.all(
      Array.from({ length: 5 }, () => fetch("/api/bff/users?pageSize=1").then((r) => r.status)),
    ),
  );
  expect(statuses).toEqual([200, 200, 200, 200, 200]);
  expect((await refreshCalls()) - before).toBe(1);
});

test("sign out clears the session", async ({ page, context }) => {
  await login(page, ADMIN);
  await page.getByRole("button", { name: "Account menu" }).click();
  await page.getByRole("menuitem", { name: "Sign out" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/login/);
  expect((await context.cookies()).filter((c) => c.name.startsWith("admin_"))).toEqual([]);
});

test("remember me keeps the refresh cookie across browser restarts; without it the cookie is session-only", async ({
  page,
  context,
}) => {
  const refreshCookie = async () =>
    (await context.cookies()).find((c) => c.name === "admin_rt");

  await login(page, ADMIN);
  expect((await refreshCookie())?.expires).toBe(-1); // session cookie

  await context.clearCookies();
  await page.goto("/login");
  await page.getByLabel("Email").fill(ADMIN.email);
  await page.getByLabel("Password", { exact: true }).fill(ADMIN.password);
  await page.getByLabel("Remember me").check();
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).not.toHaveURL(/\/login/);
  const rt = await refreshCookie();
  expect(rt?.expires).toBeGreaterThan(Date.now() / 1000 + 60 * 60 * 24);
  expect(rt?.httpOnly).toBe(true);
  expect((await context.cookies()).some((c) => c.name === "admin_rt_remember")).toBe(true);
});

test("test-login button signs in with a demo account", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: /Login as Viewer/ }).click();
  await expect(page).not.toHaveURL(/\/login/);
  await page.getByRole("button", { name: "Account menu" }).click();
  await expect(page.getByText("viewer@example.com")).toBeVisible();
});
