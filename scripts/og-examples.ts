// The picture a link to a live example is shown with, examples/<name>/public/og.png:
// its first page as a wide screen shows it, 1200 by 630, in the light scheme.
// Run it again when an example's first page changes.
//   pnpm og:examples    while both examples run, as `pnpm test:apps` starts them:
//                       htmx on 127.0.0.1:4306, sdui on 127.0.0.1:4309
// BROWSER_PATH=/path/to/binary uses that browser.
import path from "node:path";
import { chromium } from "@playwright/test";
import { root } from "./paths.ts";

const EXAMPLES = [
  { name: "htmx", address: "http://127.0.0.1:4306/" },
  { name: "sdui", address: "http://127.0.0.1:4309/" },
];

const executablePath = process.env.BROWSER_PATH;
const browser = await chromium.launch(executablePath ? { executablePath } : {});
for (const example of EXAMPLES) {
  // A new visitor each time, so the picture shows the data of a first visit.
  const context = await browser.newContext({
    colorScheme: "light",
    reducedMotion: "reduce",
    viewport: { width: 1200, height: 630 },
  });
  const page = await context.newPage();
  await page.goto(example.address, { waitUntil: "networkidle" });
  await page.screenshot({ path: path.join(root, "examples", example.name, "public/og.png") });
  await context.close();
}
await browser.close();
