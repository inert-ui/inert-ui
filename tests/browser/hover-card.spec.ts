import { expect, test, type Page } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/hover-card");
});

const anchors = (page: Page) => page.evaluate(() => CSS.supports("position-area: block-end"));

// Scripting is off, so this asks the page's own markup: an engine with interest
// invokers reflects `interestfor` as a property on the link.
const interest = (page: Page) =>
  page.locator("#anna-link").evaluate((a) => "interestForElement" in a);

test("hovering the link opens its card, and moving away closes it", async ({ page }) => {
  test.skip(!(await interest(page)), "no interest invokers: the link is a plain link");
  const card = page.locator("#anna");
  await expect(card).toBeHidden();
  await page.locator("#anna-link").hover();
  await expect(card).toBeVisible();
  await page.mouse.move(900, 700);
  await expect(card).toBeHidden();
});

test("focusing the link from the keyboard opens its card", async ({ page }) => {
  test.skip(!(await interest(page)), "no interest invokers: the link is a plain link");
  await page.keyboard.press("Tab");
  await page.locator("#anna-link").focus();
  await expect(page.locator("#anna")).toBeVisible();
});

test("without interest invokers the link is a plain link and the card stays hidden", async ({
  page,
}) => {
  test.skip(await interest(page), "interest invokers: hovering opens the card");
  await page.locator("#anna-link").hover();
  await page.locator("#anna-link").click();
  await expect(page).toHaveURL(/#anna$/);
  await expect(page.locator("#anna")).toBeHidden();
});

test("the card sits below its link, over its middle", async ({ page }) => {
  test.skip(!(await interest(page)), "no interest invokers: the card never opens");
  test.skip(!(await anchors(page)), "no anchor positioning: the browser centres it");
  await page.locator("#anna-link").hover();
  await expect(page.locator("#anna")).toBeVisible();
  const link = await page.locator("#anna-link").boundingBox();
  const card = await page.locator("#anna").boundingBox();
  if (!link || !card) throw new Error("not rendered");
  const middle = link.x + link.width / 2;
  expect(card.x).toBeLessThan(middle);
  expect(card.x + card.width).toBeGreaterThan(middle);
  const gap = card.y - (link.y + link.height);
  expect(gap).toBeGreaterThanOrEqual(0);
  expect(gap).toBeLessThan(12);
});

test("the card has the look of a Popover", async ({ page }) => {
  const look = (selector: string) =>
    page.locator(selector).evaluate((el) => {
      const s = getComputedStyle(el);
      return [s.backgroundColor, s.borderTopColor, s.borderTopLeftRadius, s.boxShadow];
    });
  expect(await look("#anna")).toEqual(await look("#jan"));
  await expect(page.locator("#anna .in-hover-card-header > strong")).toHaveCSS(
    "font-weight",
    "500",
  );
});
