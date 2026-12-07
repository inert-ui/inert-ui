// Screenshots of every fixture in light and dark, into out/shots/<engine>/.
// For review by a person. ENGINE=chromium|webkit|firefox, BROWSER_PATH=/path/to/binary.
// Pass fixture names to limit the run: node scripts/shots.ts select field
import fs from "node:fs";
import path from "node:path";
import { chromium, firefox, webkit } from "@playwright/test";
import { root } from "./paths.ts";
import { cssMode, fixtures } from "./page.ts";
import { listen } from "./server.ts";

const engines = { chromium, firefox, webkit };
const engine = (process.env.ENGINE ?? "chromium") as keyof typeof engines;
if (!(engine in engines)) throw new Error(`Unknown ENGINE: ${engine}`);

const outDir = path.join(root, "out", "shots", engine);
fs.mkdirSync(outDir, { recursive: true });

const { server, url } = await listen(0, cssMode(process.env.INERT_CSS, "source"));
const executablePath = process.env.BROWSER_PATH;
const browser = await engines[engine].launch(executablePath ? { executablePath } : {});
const only = process.argv.slice(2);

for (const scheme of ["light", "dark"] as const) {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    reducedMotion: "reduce",
    colorScheme: scheme,
    viewport: { width: 900, height: 700 },
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();
  const shot = (name: string, fullPage = false) =>
    page.screenshot({
      path: path.join(outDir, `${name}-${scheme}.png`),
      fullPage,
    });

  for (const name of [...fixtures(), "snippets", "tokens"]) {
    if (only.length && !only.includes(name)) continue;
    await page.goto(`${url}/${name}`);
    await shot(name, true);

    // States a still page cannot show.
    if (name === "select" && (await page.evaluate(() => CSS.supports("appearance: base-select")))) {
      await page.locator("#subscriber").click();
      await page.locator('#subscriber option[value="813"]').hover();
      await shot("select-open");
      await page.keyboard.press("Escape");
    }
    if (name === "popover") {
      await page.locator("#open-menu").click();
      await page.locator("#item-duplicate").hover();
      await shot("popover-menu");
      await page.keyboard.press("Escape");
      await page.locator("#open-info").click();
      await shot("popover-open");
      await page.keyboard.press("Escape");
    }
    if (name === "tooltip") {
      await page.locator("#open-seats").click();
      await shot("tooltip-open");
      await page.keyboard.press("Escape");
    }
    if (name === "calendar") {
      await page.locator("#due").scrollIntoViewIfNeeded();
      await page
        .getByRole("button", { name: /^Month:/ })
        .first()
        .click();
      await shot("calendar-months");
      await page.keyboard.press("Escape");
    }
    if (name === "hover-card") {
      await page.locator("#anna-link").hover();
      await page
        .locator("#anna")
        .waitFor({ state: "visible", timeout: 2000 })
        .catch(() => {});
      await shot("hover-card-open");
      await page.mouse.move(0, 0);
    }
    if (name === "demo") {
      await page.locator("#demo-add").click();
      await shot("demo-dialog");
      await page.keyboard.press("Escape");
      // The README's picture: the same crop in both themes, of the components
      // alone, from the row of buttons to the end of the table. The page's own
      // sentences are left out: a picture of components needs no caption. The
      // crop is measured in the default theme, which is the taller one, and
      // the sentence above and what follows the table are hidden so that nothing
      // is cut in half.
      let clip: { x: number; y: number; width: number; height: number } | undefined;
      for (const theme of ["default", "ledger"]) {
        await page.goto(`${url}/demo${theme === "ledger" ? "?theme=ledger" : ""}`);
        if (!clip) {
          const main = await page.locator("main").boundingBox();
          const first = await page.locator("#demo-add").boundingBox();
          const table = await page.locator("main .in-table-scroll").first().boundingBox();
          if (!main || !first || !table) continue;
          const top = first.y - 24;
          clip = {
            x: main.x - 24,
            y: top,
            width: main.width + 48,
            height: table.y + table.height + 24 - top,
          };
        }
        const from = await page.locator("#demo-add").boundingBox();
        if (!from) continue;
        await page.screenshot({
          path: path.join(outDir, `readme-${theme}-${scheme}.png`),
          clip: { ...clip, y: from.y - 24 },
          style: "main > section > p, main > section ~ section { visibility: hidden }",
        });
      }
      await shot("demo-ledger", true);
      await page.locator("#demo-add").click();
      await shot("demo-ledger-dialog");
      await page.keyboard.press("Escape");
    }
    if (name === "dialog") {
      await page.locator("#open-edit").click();
      await shot("dialog-open");
      await page.keyboard.press("Escape");
      await page.locator("#open-delete").click();
      await shot("dialog-confirm");
      await page.keyboard.press("Escape");
    }
    if (name === "field") {
      await page.locator("#save").click();
      await page.waitForTimeout(500); // let the browser's own validation bubble finish appearing
      await shot("field-invalid");
    }
  }
  await context.close();
}

await browser.close();
server.closeAllConnections();
server.close();
console.log(`Screenshots in ${path.relative(root, outDir)}`);
