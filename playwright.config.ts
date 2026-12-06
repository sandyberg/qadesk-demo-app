import { defineConfig, devices } from "@playwright/test";

// End-to-end tests run against UAT by default. Set BASE_URL to run them somewhere else (never production).
const baseURL = process.env.BASE_URL || "http://127.0.0.1:4180";

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  reporter: [["list"]],
  use: { baseURL, trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  // Starts UAT when it isn't already running; skipped when BASE_URL points elsewhere.
  webServer: process.env.BASE_URL ? undefined : { command: "npm start", url: baseURL, reuseExistingServer: true },
});
