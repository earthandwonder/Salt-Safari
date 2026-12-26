import { defineConfig, devices } from "@playwright/test";

// The app is served under this basePath (see next.config.ts). Tests use
// paths without a leading slash (page.goto("species")) so they resolve
// under it; a leading slash would drop the basePath.
const basePath = "/p/salt-safari";
const origin = process.env.BASE_URL ?? "http://localhost:3000";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [["html", { open: "never" }], ["list"]],
  timeout: 30_000,

  use: {
    baseURL: `${origin}${basePath}/`,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },

  projects: [
    {
      name: "desktop-chrome",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "mobile-safari",
      use: { ...devices["iPhone 13"] },
    },
  ],

  // With BASE_URL set, test that server instead of starting one.
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: "npm run dev",
        url: `http://localhost:3000${basePath}`,
        reuseExistingServer: true,
        timeout: 60_000,
      },
});
