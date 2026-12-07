import { expect, test, type Page } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/tooltip");
});

const anchors = (page: Page) => page.evaluate(() => CSS.supports("position-area: block-start"));

// Scripting is off, so this asks the page's own markup: an engine with interest
// invokers reflects `interestfor` as a property on the button.
const interest = (page: Page) =>
  page.locator("#open-seats").evaluate((b) => "interestForElement" in b);

test("a click opens it in every engine, and a second click keeps it open", async ({ page }) => {
  const tip = page.locator("#seats-tip");
  await expect(tip).toBeHidden();
  await page.locator("#open-seats").click();
  await expect(tip).toBeVisible();
  await page.locator("#open-seats").click();
  await expect(tip).toBeVisible();
});

test("Enter opens it from the keyboard", async ({ page }) => {
  await page.locator("#open-archive").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#archive-tip")).toBeVisible();
});

test("Esc closes it, and so does a click outside", async ({ page }) => {
  const tip = page.locator("#seats-tip");
  await page.locator("#open-seats").click();
  await page.keyboard.press("Escape");
  await expect(tip).toBeHidden();

  await page.locator("#open-seats").click();
  await expect(tip).toBeVisible();
  await page.mouse.click(900, 500);
  await expect(tip).toBeHidden();
});

test("opening one closes the other", async ({ page }) => {
  await page.locator("#open-seats").click();
  await page.locator("#open-archive").click();
  await expect(page.locator("#archive-tip")).toBeVisible();
  await expect(page.locator("#seats-tip")).toBeHidden();
});

// Centred on the button, unless that would cross the edge of the window: then it
// is pushed in, and still covers the middle of the button.
test("it sits just above its button, over its middle, off the window's edge", async ({ page }) => {
  test.skip(!(await anchors(page)), "no anchor positioning: the browser centres it");
  await page.locator("#open-archive").click();
  const button = await page.locator("#open-archive").boundingBox();
  const tip = await page.locator("#archive-tip").boundingBox();
  if (!button || !tip) throw new Error("not rendered");
  const middle = button.x + button.width / 2;
  expect(tip.x).toBeLessThan(middle);
  expect(tip.x + tip.width).toBeGreaterThan(middle);
  expect(tip.x).toBeGreaterThanOrEqual(4);
  const gap = button.y - (tip.y + tip.height);
  expect(gap).toBeGreaterThan(0);
  expect(gap).toBeLessThan(12);
});

test("it opens below when there is no room above", async ({ page }) => {
  test.skip(!(await anchors(page)), "no anchor positioning: the browser centres it");
  const button = page.locator("#open-seats");
  await button.evaluate((b) => b.scrollIntoView({ block: "start" }));
  await button.click();
  const at = await button.boundingBox();
  const tip = await page.locator("#seats-tip").boundingBox();
  if (!at || !tip) throw new Error("not rendered");
  expect(tip.y).toBeGreaterThanOrEqual(at.y + at.height);
});

test("it opens where it can be seen, anchored or not", async ({ page }) => {
  await page.locator("#open-seats").click();
  await expect(page.locator("#seats-tip")).toBeInViewport({ ratio: 1 });
});

test("hovering opens it where the engine has interest invokers", async ({ page }) => {
  test.skip(!(await interest(page)), "no interest invokers: a click opens it");
  await page.locator("#open-seats").hover();
  await expect(page.locator("#seats-tip")).toBeVisible();
  await page.mouse.move(900, 600);
  await expect(page.locator("#seats-tip")).toBeHidden();
});

test("the note is the button's tooltip, and the button keeps its own name", async ({ page }) => {
  await expect(page.locator("#open-seats")).toHaveAccessibleName("About seats");
  await expect(page.getByRole("tooltip", { includeHidden: true })).toHaveCount(2);
});
