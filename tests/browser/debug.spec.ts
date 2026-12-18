// The opt-in debug stylesheet: every code on a page of mistakes, none on a correct page.
import { expect, test } from "@playwright/test";

const listed = (page: import("@playwright/test").Page) =>
  page.evaluate(() => getComputedStyle(document.documentElement, "::after").content);

const CODES = ["001", "002", "003", "004", "005", "006", "007", "008", "009", "010", "011"];

test("a page of deliberate mistakes lists every code and outlines each one", async ({ page }) => {
  await page.goto("/mistakes?debug");
  const panel = await listed(page);
  for (const code of CODES) expect(panel, code).toContain(`IN${code}`);
  for (const id of [
    "in001",
    "in002",
    "in003",
    "in004",
    "in006",
    "in008",
    "in009",
    "in010",
    "in011",
  ]) {
    await expect(page.locator(`#${id}`), id).toHaveCSS("outline-style", "dashed");
  }
});

for (const fixture of [
  "accordion",
  "button",
  "choice",
  "confirm-dialog",
  "controls",
  "dialog",
  "display",
  "drawer",
  "field",
  "multi-select",
  "popover",
  "select",
  "table",
  "tabs",
  "toast",
  "scroll-area",
  "layout",
  "content",
  "navigation",
  "fields",
  "carousel",
  "ambient",
  "halo",
  "icon",
  "demo",
  // Every copy-paste block from snippets/, on one page.
  "snippets",
]) {
  test(`${fixture} is correct markup: nothing is listed`, async ({ page }) => {
    await page.goto(`/${fixture}?debug`);
    const panel = await listed(page);
    expect(panel === "none" || panel === "normal" || !panel.includes("IN0"), panel).toBe(true);
  });
}

test("without the stylesheet nothing is outlined", async ({ page }) => {
  await page.goto("/mistakes");
  await expect(page.locator("#in003")).not.toHaveCSS("outline-style", "dashed");
});
