import { existsSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;
const BACKEND_PORT = 4010;
// Local runs may use an installed Chrome; CI runs `npx playwright install chromium`.
const executablePath =
  process.env.PW_CHROME_PATH ??
  (!process.env.CI && existsSync("/usr/bin/google-chrome") ? "/usr/bin/google-chrome" : undefined);

export default defineConfig({
  testDir: "./e2e",
  // One shared in-memory backend: run serially and reset it per spec.
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
    launchOptions: { executablePath },
  },
  // No saved storageState: refresh tokens rotate, so a shared saved session would be single-use.
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: [
    {
      // Short access-token TTL so the e2e run exercises the refresh path.
      command: `node scripts/mock-backend.mjs`,
      env: { PORT: String(BACKEND_PORT), ACCESS_TTL: "6" },
      url: `http://localhost:${BACKEND_PORT}/health`,
      reuseExistingServer: !process.env.CI,
    },
    {
      command: `npx next start -p ${PORT}`,
      env: { BACKEND_URL: `http://localhost:${BACKEND_PORT}`, NEXT_PUBLIC_TEST_LOGIN: "true" },
      url: `http://localhost:${PORT}/login`,
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
  ],
});
