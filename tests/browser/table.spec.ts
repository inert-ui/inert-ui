import { expect, test } from "@playwright/test";
import { style } from "./support.ts";

test.beforeEach(async ({ page }) => {
  await page.goto("/table");
});

test("a wide table scrolls inside its container and never widens the page", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  const scroll = page.locator("#subscribers-scroll");
  expect(await scroll.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
  const pageFits = await page.evaluate(
    () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
  );
  expect(pageFits).toBe(true);
});

test("the header stays in view while the rows scroll", async ({ page }) => {
  const scroll = page.locator("#subscribers-scroll");
  const heading = page.locator("#subscribers thead th").nth(1);
  const before = await heading.boundingBox();
  await scroll.evaluate((el) => el.scrollTo(0, 200));
  await expect.poll(() => scroll.evaluate((el) => el.scrollTop)).toBeGreaterThan(50);
  const after = await heading.boundingBox();
  expect(after?.y).toBeCloseTo(before?.y ?? 0, 0);
  await expect(heading).toBeInViewport();
});

test("a ticked row is marked, and unticking clears it", async ({ page }) => {
  const rows = page.locator("#subscribers tbody tr");
  const plain = await style(rows.nth(0), "background-color");
  const ticked = await style(rows.nth(1), "background-color");
  expect(ticked).not.toBe(plain);
  await rows.nth(1).locator(".in-checkbox").uncheck();
  await page.mouse.move(0, 0);
  await expect(rows.nth(1)).toHaveCSS("background-color", plain);
});

test("a sortable heading is a real link and shows the current order", async ({ page }) => {
  const link = page.locator("#subscribers th[aria-sort] a");
  await expect(link).toHaveAttribute("href", "?sort=name&dir=desc");
  const arrow = await page
    .locator('#subscribers th[aria-sort="ascending"]')
    .evaluate((el) => getComputedStyle(el, "::after").content);
  expect(arrow).not.toBe("none");
  await link.click();
  await page.waitForURL(/sort=name/);
});

test("numbers line up at the end, and zebra rows alternate", async ({ page }) => {
  await expect(page.locator("#compact tbody td").first()).toHaveCSS("text-align", "end");
  const rows = page.locator("#compact tbody tr");
  expect(await style(rows.nth(1), "background-color")).not.toBe(
    await style(rows.nth(0), "background-color"),
  );
});

test("small rows are shorter than default rows", async ({ page }) => {
  const small = await page.locator("#compact tbody tr").first().boundingBox();
  const normal = await page.locator("#subscribers tbody tr").first().boundingBox();
  expect(small?.height).toBeLessThan(normal?.height ?? 0);
});
