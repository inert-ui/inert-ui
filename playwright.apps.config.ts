// The apps in tests/apps and examples: the library as a consumer has it,
// installed from the packed tarball and built by a real toolchain. Run
// `pnpm apps` first; `pnpm test:apps` does both.
//
// Unlike the fixture tests, scripting is on here: this is where hydration and
// callbacks are checked. A test that needs it off says so itself.
import { defineConfig } from "@playwright/test";

const executablePath = process.env.BROWSER_PATH;

interface App {
  name: string;
  dir: string;
  port: number;
  /** Serves the app as built. */
  command: string;
  specs: string[];
}

const APPS: App[] = [
  {
    name: "react",
    dir: "tests/apps/react",
    port: 4301,
    // The host is spelled out: `localhost` is ::1 on some machines, and the
    // tests ask for 127.0.0.1.
    command: "pnpm exec vite preview --strictPort --host 127.0.0.1 --port 4301",
    specs: ["served.spec.ts", "hydrated.spec.ts", "react.spec.ts"],
  },
  {
    name: "solid",
    dir: "tests/apps/solid",
    port: 4302,
    command: "node dist/server/node.js",
    specs: ["served.spec.ts", "hydrated.spec.ts", "solid.spec.ts"],
  },
  {
    name: "astro",
    dir: "tests/apps/astro",
    port: 4303,
    // A static build needs no more than a static server. (`astro preview`
    // starts a background process and returns, which a test run cannot own.)
    command: "node ../../../scripts/static.ts dist 4303",
    // Astro components render on the server only: there is nothing to hydrate.
    specs: ["served.spec.ts", "astro.spec.ts"],
  },
  {
    name: "svelte",
    dir: "tests/apps/svelte",
    port: 4305,
    // SvelteKit, prerendered: static files that hydrate in the browser.
    command: "node ../../../scripts/static.ts build 4305",
    specs: ["served.spec.ts", "hydrated.spec.ts", "svelte.spec.ts"],
  },
  {
    name: "vue",
    dir: "tests/apps/vue",
    port: 4310,
    command: "pnpm exec vite preview --strictPort --host 127.0.0.1 --port 4310",
    specs: ["served.spec.ts", "hydrated.spec.ts", "vue.spec.ts"],
  },
  {
    name: "kitchen-sink",
    dir: "examples/kitchen-sink",
    port: 4304,
    command: "pnpm exec next start --hostname 127.0.0.1 --port 4304",
    specs: ["kitchen-sink.spec.ts"],
  },
  {
    name: "web-components",
    dir: "tests/apps/web-components",
    port: 4307,
    command: "node ../../../scripts/static.ts dist 4307",
    specs: ["web-components.spec.ts"],
  },
  {
    name: "site",
    dir: "site",
    port: 4308,
    command: "node ../scripts/static.ts dist 4308",
    specs: ["site.spec.ts"],
  },
  {
    name: "htmx",
    dir: "examples/htmx",
    port: 4306,
    // The Worker it is deployed as, in Cloudflare's runtime on this machine.
    command: "pnpm exec wrangler dev --config dist/server/wrangler.json --ip 127.0.0.1 --port 4306",
    specs: ["htmx.spec.ts"],
  },
  {
    name: "sdui",
    dir: "examples/sdui",
    port: 4309,
    // A Worker too, run the same way.
    command: "pnpm exec wrangler dev --config dist/server/wrangler.json --ip 127.0.0.1 --port 4309",
    specs: ["sdui.spec.ts"],
  },
];

const ENGINES = ["chromium", "webkit", "firefox"] as const;

export default defineConfig({
  testDir: "tests/apps",
  // One at a time: the kitchen sink keeps its list in memory, and every test shares it.
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: process.env.CI ? [["list"], ["github"]] : "list",
  use: {
    viewport: { width: 1000, height: 800 },
    // As in the fixture tests: an element mid-transition is "not stable", and a
    // click retried while a popover animates in can scroll a page taller than
    // the window, which moves the anchored popover from under the pointer.
    contextOptions: { reducedMotion: "reduce" },
    trace: "retain-on-failure",
  },
  projects: APPS.flatMap((app) =>
    ENGINES.map((engine) => ({
      name: `${app.name}-${engine}`,
      testMatch: app.specs,
      use: {
        browserName: engine,
        baseURL: `http://127.0.0.1:${app.port}`,
        launchOptions: engine === "chromium" && executablePath ? { executablePath } : {},
      },
    })),
  ),
  webServer: APPS.map((app) => ({
    command: app.command,
    cwd: app.dir,
    url: `http://127.0.0.1:${app.port}/`,
    env: { PORT: String(app.port), HOST: "127.0.0.1", NEXT_TELEMETRY_DISABLED: "1" },
    reuseExistingServer: false,
    // A server that fails to start should say why in the test run's own output.
    stdout: "pipe",
    stderr: "pipe",
  })),
});
