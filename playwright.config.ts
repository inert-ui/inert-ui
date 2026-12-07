import { defineConfig } from "@playwright/test";

const port = Number(process.env.PORT) || 4183;
// The tests run against the built bundle unless told otherwise:
// INERT_CSS=source skips the build, INERT_CSS=min tests the minified file.
const css = process.env.INERT_CSS ?? "dist";
// BROWSER_PATH points Chromium at a binary that is already on the machine.
const executablePath = process.env.BROWSER_PATH;

export default defineConfig({
  testDir: "tests/browser",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // No retries. A test that passes on the second try is a test that is wrong.
  retries: 0,
  reporter: process.env.CI ? [["list"], ["github"]] : "list",
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    // The contract: everything here works with scripting off.
    javaScriptEnabled: false,
    viewport: { width: 1000, height: 800 },
    // With scripting off, Playwright stalls on a click aimed at an element that
    // is mid-transition. Reduced motion takes the duration token to near zero.
    contextOptions: { reducedMotion: "reduce" },
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: {
        browserName: "chromium",
        launchOptions: executablePath ? { executablePath } : {},
      },
    },
    { name: "webkit", use: { browserName: "webkit" } },
    { name: "firefox", use: { browserName: "firefox" } },
  ],
  webServer: {
    command: "node scripts/dev.ts",
    url: `http://127.0.0.1:${port}/`,
    env: { PORT: String(port), INERT_CSS: css },
    reuseExistingServer: false,
  },
});
