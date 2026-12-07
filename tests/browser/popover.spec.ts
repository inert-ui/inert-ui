import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/popover");
});

const anchors = (page: import("@playwright/test").Page) =>
  page.evaluate(() => CSS.supports("position-area: block-end"));

test("the button toggles it, with no script", async ({ page }) => {
  const popover = page.locator("#info");
  await expect(popover).toBeHidden();
  await page.locator("#open-info").click();
  await expect(popover).toBeVisible();
  await page.locator("#open-info").click();
  await expect(popover).toBeHidden();
});

test("Esc closes it, and so does a click outside", async ({ page }) => {
  const popover = page.locator("#info");
  await page.locator("#open-info").click();
  await page.keyboard.press("Escape");
  await expect(popover).toBeHidden();

  await page.locator("#open-info").click();
  await expect(popover).toBeVisible();
  await page.mouse.click(900, 500);
  await expect(popover).toBeHidden();
});

test("it sits just below its button, lined up with its start edge", async ({ page }) => {
  test.skip(!(await anchors(page)), "no anchor positioning: it keeps its place in the page");
  await page.locator("#open-menu").click();
  const button = await page.locator("#open-menu").boundingBox();
  const menu = await page.locator("#more").boundingBox();
  expect(menu?.x).toBeCloseTo(button?.x ?? 0, 0);
  const gap = (menu?.y ?? 0) - ((button?.y ?? 0) + (button?.height ?? 0));
  expect(gap).toBeGreaterThan(0);
  expect(gap).toBeLessThan(12);
});

test("it opens upwards when there is no room below", async ({ page }) => {
  test.skip(!(await anchors(page)), "no anchor positioning: it keeps its place in the page");
  const button = page.locator("#open-low");
  await button.scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await button.click();
  const at = await button.boundingBox();
  const menu = await page.locator("#low").boundingBox();
  expect((menu?.y ?? 0) + (menu?.height ?? 0)).toBeLessThanOrEqual((at?.y ?? 0) + 1);
  expect(menu?.y).toBeGreaterThanOrEqual(0);
});

test("without anchor positioning it still opens where it can be seen", async ({ page }) => {
  await page.locator("#open-menu").click();
  await expect(page.locator("#more")).toBeInViewport();
});

test("Tab moves through the items and skips a disabled one", async ({ page }) => {
  await page.locator("#open-menu").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#more")).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(page.locator("#item-settings")).toBeFocused();
  await expect(page.locator("#item-settings")).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Tab");
  await expect(page.locator("#item-duplicate")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.locator("#item-delete")).toBeFocused();
});

test("a link and a button make the same row", async ({ page }) => {
  await page.locator("#open-menu").click();
  const link = await page.locator("#item-settings").boundingBox();
  const button = await page.locator("#item-duplicate").boundingBox();
  expect(link?.height).toBe(button?.height);
  expect(link?.width).toBe(button?.width);
  expect(link?.x).toBe(button?.x);
  // An item that sends a form of its own sits in that form, and looks the same.
  const sends = await page.locator("#item-delete").boundingBox();
  expect(sends?.height).toBe(button?.height);
  expect(sends?.width).toBe(button?.width);
  expect(sends?.x).toBe(button?.x);
});

test("an item can send a form of its own, with its name and value", async ({ page }) => {
  await page.locator("#open-menu").click();
  await page.locator("#item-delete").click();
  await page.waitForURL(/\?/);
  expect(new URL(page.url()).searchParams.get("deleted")).toBe("812");
});
