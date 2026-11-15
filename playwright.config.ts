import { defineConfig, devices } from "@playwright/test";

const PORT = 4173;

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "on-first-retry",
  },
  // Every spec runs on a desktop, a tablet and a phone, each in the light and the dark theme.
  // responsive.spec.ts sets its own viewports, so it runs on the desktop projects only.
  projects: (["light", "dark"] as const).flatMap((colorScheme) => [
    { name: `desktop-${colorScheme}`, use: { ...devices["Desktop Chrome"], colorScheme } },
    {
      name: `tablet-${colorScheme}`,
      use: { ...devices["Galaxy Tab S4"], colorScheme },
      testIgnore: /responsive\.spec/,
    },
    {
      name: `mobile-${colorScheme}`,
      use: { ...devices["Pixel 7"], colorScheme },
      testIgnore: /responsive\.spec/,
    },
  ]),
  // Test the production bundle (same CSP and assets as GitHub Pages).
  webServer: {
    command: `pnpm build && pnpm preview --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
