// The components that only show something: Alert, Card, Empty, Item, Avatar,
// Kbd, Spinner, Progress, Skeleton, Pagination.
import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/display");
});

test("an alert's variant colours its border, and a danger alert is announced", async ({ page }) => {
  const plain = await page
    .locator("#alert-plain")
    .evaluate((el) => getComputedStyle(el).borderTopColor);
  await expect(page.locator("#alert-danger")).not.toHaveCSS("border-top-color", plain);
  await expect(page.getByRole("alert")).toContainText("Payment failed");
});

test("a card's footer and an empty state put things where they belong", async ({ page }) => {
  const [card, button] = await Promise.all([
    page.locator("#card").boundingBox(),
    page.locator("#card footer button").boundingBox(),
  ]);
  if (!card || !button) throw new Error("not rendered");
  expect(card.x + card.width - (button.x + button.width), "the button is at the end").toBeLessThan(
    40,
  );
  await expect(page.locator("#empty")).toHaveCSS("text-align", "center");
});

test("an item has its text at the start and its button at the end, and items are divided", async ({
  page,
}) => {
  const [item, text, button] = await Promise.all([
    page.locator("#item").boundingBox(),
    page.locator("#item strong").boundingBox(),
    page.locator("#item button").boundingBox(),
  ]);
  if (!item || !text || !button) throw new Error("not rendered");
  expect(text.x - item.x).toBeLessThan(4);
  expect(item.x + item.width - (button.x + button.width)).toBeLessThan(4);
  await expect(page.locator(".in-item").nth(1)).not.toHaveCSS("border-top-width", "0px");
});

test("an avatar is a circle the height of a button, and a spinner says it is loading", async ({
  page,
}) => {
  const avatar = await page.locator("#avatar").boundingBox();
  expect(avatar?.width).toBe(36);
  expect(avatar?.height).toBe(36);
  await expect(page.getByRole("status", { name: "Loading" })).toBeVisible();
});

test("the progress bar is the native one, with its value", async ({ page }) => {
  const bar = page.getByRole("progressbar", { name: "Uploading" });
  await expect(bar).toHaveAttribute("value", "40");
  expect((await bar.boundingBox())?.height).toBe(8);
});

test("pagination is a landmark, and the current page is filled", async ({ page }) => {
  const nav = page.getByRole("navigation", { name: "Pagination" });
  const current = nav.getByRole("link", { name: "2", exact: true });
  await expect(current).toHaveAttribute("aria-current", "page");
  const other = await nav
    .getByRole("link", { name: "3", exact: true })
    .evaluate((el) => getComputedStyle(el).backgroundColor);
  await expect(current).not.toHaveCSS("background-color", other);
});

test("a pagination link without an address keeps its place and is dimmed", async ({ page }) => {
  const previous = page.locator("#pages a").first();
  const one = page.locator("#pages").getByRole("link", { name: "1", exact: true });
  const before = await one.boundingBox();
  // Previous on the first page: the same link, without its address.
  await previous.evaluate((link) => {
    link.removeAttribute("href");
  });
  expect((await one.boundingBox())?.x, "the numbers do not move").toBe(before?.x);
  await expect(previous).toHaveCSS("cursor", "not-allowed");
  await expect(previous).not.toHaveCSS("opacity", "1");
  await previous.hover();
  await expect(previous, "it does not answer the pointer").toHaveCSS(
    "background-color",
    "rgba(0, 0, 0, 0)",
  );
});
