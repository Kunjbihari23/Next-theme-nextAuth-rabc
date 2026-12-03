import { expect, test } from "@playwright/test";
import { VIEWER, login, resetBackend } from "./helpers";

test("viewer sees users but no write actions", async ({ page }) => {
  await resetBackend();
  await login(page, VIEWER);
  await page.goto("/users");
  await expect(page.locator("tbody tr").first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Add user" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Delete" })).toHaveCount(0);
});
