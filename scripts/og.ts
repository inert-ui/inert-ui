// The picture a link to the site is shown with, site/public/og.png: the hero
// of the built home page, 1200 by 630, in the light scheme. Run it again when
// the hero changes.
//   pnpm og      after `pnpm build` and `pnpm --dir site build`
// BROWSER_PATH=/path/to/binary uses that browser.
import fs from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";
import { search } from "../site/src/data/copy.ts";
import { root } from "./paths.ts";

const dist = path.join(root, "site/dist");
if (!fs.existsSync(path.join(dist, "index.html"))) {
  throw new Error("site/dist is not built: run pnpm build, then pnpm --dir site build");
}
const { width, height } = search.image;

const executablePath = process.env.BROWSER_PATH;
const browser = await chromium.launch(executablePath ? { executablePath } : {});
const page = await browser.newPage({
  colorScheme: "light",
  reducedMotion: "reduce",
  viewport: { width, height },
});
// The built files, with no server: every address is answered from site/dist.
await page.route("**/*", (route) => {
  const wanted = path.join(dist, decodeURIComponent(new URL(route.request().url()).pathname));
  const file = [wanted, path.join(wanted, "index.html")].find((candidate) =>
    fs.statSync(candidate, { throwIfNoEntry: false })?.isFile(),
  );
  return file?.startsWith(dist + path.sep) ? route.fulfill({ path: file }) : route.abort();
});
await page.goto("http://site.invalid/");
// Only the hero, in the middle of the picture.
await page.addStyleTag({ path: path.join(root, "scripts/og.css") });
await page.screenshot({ path: path.join(root, "site/public", search.image.path) });
await browser.close();
