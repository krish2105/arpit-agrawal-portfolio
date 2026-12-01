import { defineConfig, devices } from "@playwright/test";
import { DEVICE_PROFILES } from "./e2e/device-list";

const PORT = Number(process.env.E2E_PORT ?? 3311);
/** Use the installed Google Chrome for Chromium runs; set E2E_CHANNEL="" to use Playwright's Chromium. */
const channel = process.env.E2E_CHANNEL ?? "chrome";
const chromeChannel = channel ? { channel } : {};
/** Set E2E_BASE_URL (e.g. the Vercel URL) to test a deployed site instead of a local build. */
const remote = process.env.E2E_BASE_URL;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"]],
  timeout: 60_000,
  use: {
    baseURL: remote ?? `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },
  webServer: remote
    ? undefined
    : {
        command: `npm run start -- -p ${PORT}`,
        url: `http://localhost:${PORT}`,
        // Never reuse: a stale server from an older build silently invalidates every result.
        reuseExistingServer: false,
        timeout: 120_000,
      },
  projects: [
    // Main suite: Chrome desktop + Android, Safari (WebKit) desktop + iPhone.
    {
      name: "desktop",
      testMatch: /(portfolio|visual|desktop-layout)\.spec\.ts/,
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 }, ...chromeChannel },
    },
    {
      name: "mobile",
      testMatch: /portfolio\.spec\.ts/,
      use: { ...devices["Pixel 7"], ...chromeChannel },
    },
    {
      name: "desktop-safari",
      testMatch: /(portfolio|desktop-layout)\.spec\.ts/,
      use: { ...devices["Desktop Safari"], viewport: { width: 1440, height: 900 } },
    },
    {
      name: "iphone",
      testMatch: /portfolio\.spec\.ts/,
      use: { ...devices["iPhone 15"] },
    },
    // 3D rendering and alignment across a dozen phone and tablet profiles, one project each.
    ...DEVICE_PROFILES.map((name) => {
      const profile = devices[name];
      return {
        name: `device: ${name}`,
        testMatch: /devices\.spec\.ts/,
        use: { ...profile, ...(profile.defaultBrowserType === "chromium" ? chromeChannel : {}) },
      };
    }),
  ],
});
