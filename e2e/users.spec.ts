import { expect, test } from "@playwright/test";
import { ADMIN, login, resetBackend } from "./helpers";

test.beforeEach(async ({ page }) => {
  await resetBackend();
  await login(page, ADMIN);
});

test("search lives in the URL and survives a reload", async ({ page }) => {
  await page.goto("/users");
  await page.getByPlaceholder("Search name or email").fill("alex");
  await expect(page).toHaveURL(/q=alex/);
  await page.reload();
  await expect(page.getByPlaceholder("Search name or email")).toHaveValue("alex");
  await expect(page.getByRole("table").getByText("admin@example.com")).toBeVisible();
});

test("create (with a server field error), edit and delete a user", async ({ page }) => {
  await page.goto("/users");
  await page.getByRole("button", { name: "Add user" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Save" }).click();
  await expect(dialog.locator("[aria-invalid=true]")).toHaveCount(2);

  await dialog.getByLabel("Name").fill("Zed Tester");
  await dialog.getByLabel("Email").fill("admin@example.com");
  await dialog.getByRole("button", { name: "Save" }).click();
  await expect(dialog.getByText("already in use")).toBeVisible();

  await dialog.getByLabel("Email").fill("zed@example.com");
  await dialog.getByRole("button", { name: "Save" }).click();
  await expect(dialog).toBeHidden();
  const row = page.locator("tbody tr", { hasText: "zed@example.com" });
  await expect(row).toBeVisible();

  await row.getByRole("button", { name: "Edit" }).click();
  await dialog.getByLabel("Name").fill("Zed Edited");
  await dialog.getByRole("button", { name: "Save" }).click();
  await expect(page.locator("tbody tr", { hasText: "Zed Edited" })).toBeVisible();

  await page.locator("tbody tr", { hasText: "Zed Edited" }).getByRole("button", { name: "Delete" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Delete" }).click();
  await expect(page.getByText("zed@example.com")).toHaveCount(0);
});

test("bulk delete only unlocks after typing DELETE", async ({ page }) => {
  await page.goto("/users");
  await page.getByRole("table").waitFor();
  const boxes = page.locator("tbody").getByRole("checkbox");
  await boxes.nth(0).click();
  await boxes.nth(1).click();
  await page.getByRole("region", { name: /2 selected/ }).getByRole("button", { name: "Delete" }).click();

  const dialog = page.getByRole("dialog");
  const confirm = dialog.getByRole("button", { name: "Delete" });
  await expect(confirm).toBeDisabled();
  const field = dialog.getByLabel(/to confirm/);
  await field.fill("DELET");
  await expect(confirm).toBeDisabled();
  await field.fill("delete");
  await expect(confirm).toBeEnabled();
  await confirm.click();
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("heading", { name: "Users (55)" })).toBeVisible();
});
