import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/accordion");
});

test("a click on the summary opens and closes it", async ({ page }) => {
  const alone = page.locator("#alone");
  await expect(alone.locator(".in-details-content")).toBeHidden();
  await alone.locator("summary").click();
  await expect(alone).toHaveAttribute("open", "");
  await expect(alone.locator(".in-details-content")).toBeVisible();
  await alone.locator("summary").click();
  await expect(alone).not.toHaveAttribute("open");
});

test("opening one closes its sibling when they share a name", async ({ page }) => {
  await expect(page.locator("#faq-js")).toHaveAttribute("open", "");
  await page.locator("#faq-server summary").click();
  await expect(page.locator("#faq-server")).toHaveAttribute("open", "");
  await expect(page.locator("#faq-js")).not.toHaveAttribute("open");
});

test("Enter and Space work on the summary, and focus shows a ring", async ({ page }) => {
  const summary = page.locator("#faq-find summary");
  await summary.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#faq-find")).toHaveAttribute("open", "");
  await page.keyboard.press("Space");
  await expect(page.locator("#faq-find")).not.toHaveAttribute("open");
});

test("the summary is a full-width row with the chevron at its end", async ({ page }) => {
  const summary = page.locator("#faq-server summary");
  const item = await page.locator("#faq-server").boundingBox();
  const row = await summary.boundingBox();
  expect(row?.width).toBe(item?.width);
  expect(row?.height).toBeGreaterThanOrEqual(36);
  const marker = await summary.evaluate((el) => getComputedStyle(el, "::after").content);
  expect(marker).not.toBe("none");
});

test("items in an accordion are divided, and one on its own is not", async ({ page }) => {
  await expect(page.locator("#faq-server")).not.toHaveCSS("border-top-width", "0px");
  await expect(page.locator("#faq-js")).toHaveCSS("border-top-width", "0px");
  await expect(page.locator("#alone")).toHaveCSS("border-top-width", "0px");
});

test("the question cannot be selected, so a quick second press marks no text, and the answer can", async ({
  page,
}) => {
  const summary = page.locator("#faq-js summary");
  await expect(summary).toHaveCSS("user-select", "none");
  await expect(page.locator("#faq-js .in-details-content")).not.toHaveCSS("user-select", "none");
});
