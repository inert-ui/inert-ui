import { expect, test } from "@playwright/test";
import { style } from "./support.ts";

test.beforeEach(async ({ page }) => {
  await page.goto("/multi-select");
});

const anchors = (page: import("@playwright/test").Page) =>
  page.evaluate(() => CSS.supports("position-area: block-end"));

test("the button opens the list and closes it, with no script", async ({ page }) => {
  const list = page.locator("#tags-options");
  await expect(list).toBeHidden();
  await page.locator("#tags").click();
  await expect(list).toBeVisible();
  await expect(list).toBeInViewport();
  await page.keyboard.press("Escape");
  await expect(list).toBeHidden();

  await page.locator("#tags").click();
  await expect(list).toBeVisible();
  await page.mouse.click(900, 600);
  await expect(list).toBeHidden();
});

test("ticking does not close the list, and every ticked value is submitted", async ({ page }) => {
  await page.locator("#tags").click();
  await page.getByLabel("CSS", { exact: true }).check();
  await page.getByText("JavaScript").click();
  await expect(page.locator("#tags-options")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.locator("#save-tags").click();
  await expect(page).toHaveURL(/\?tags=css&tags=html&tags=js$/);
});

test("it works from the keyboard: Enter opens, Tab reaches each box, Space ticks", async ({
  page,
}) => {
  await page.locator("#tags").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#tags-options")).toBeVisible();
  await page.keyboard.press("Tab");
  const css = page.getByLabel("CSS", { exact: true });
  await expect(css).toBeFocused();
  await page.keyboard.press("Space");
  await expect(css).toBeChecked();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  // The disabled option is skipped: after JavaScript comes whatever follows the list.
  await expect(page.getByLabel("JavaScript")).toBeFocused();
  await expect(page.getByLabel("WebAssembly")).toBeDisabled();
});

test("a closed list cannot be reached and takes no room", async ({ page }) => {
  await page.locator("#tags").focus();
  await page.keyboard.press("Tab");
  await expect(page.locator("#save-tags")).toBeFocused();
  // The box around the control is as tall as its button, and no taller.
  const box = await page.locator(".in-multiselect").first().boundingBox();
  const button = await page.locator("#tags").boundingBox();
  expect(box?.height).toBeCloseTo(button?.height ?? 0, 0);
});

test("the closed control counts what is ticked", async ({ page }) => {
  // A CSS counter only counts what is rendered, so the closed list stays
  // rendered and is hidden another way.
  const list = page.locator("#tags-options");
  expect(await style(list, "display")).toBe("grid");
  expect(await style(list, "visibility")).toBe("hidden");
  expect(await style(page.getByLabel("HTML", { exact: true }), "counter-increment")).toBe(
    "in-picked 1",
  );
  expect(await style(page.getByLabel("CSS", { exact: true }), "counter-increment")).toBe("none");

  // One is ticked to begin with, so the count shows. With none it goes away.
  const count = page.locator(".in-multiselect-count").first();
  await expect(count).toBeVisible();
  await page.locator("#tags").click();
  await page.getByLabel("HTML", { exact: true }).uncheck();
  await expect(count).toBeHidden();
  await page.getByLabel("CSS", { exact: true }).check();
  await expect(count).toBeVisible();

  // It sits inside the button, clear of its text, and a click on it reaches the button.
  await page.keyboard.press("Escape");
  const at = await count.boundingBox();
  const button = await page.locator("#tags").boundingBox();
  expect(at?.x).toBeGreaterThan(button?.x ?? 0);
  expect((at?.x ?? 0) + (at?.width ?? 0)).toBeLessThan((button?.x ?? 0) + (button?.width ?? 0));
  await page.mouse.click((at?.x ?? 0) + (at?.width ?? 0) / 2, (at?.y ?? 0) + (at?.height ?? 0) / 2);
  await expect(list).toBeVisible();
});

test("it looks like a select: same height, and a chevron that turns when open", async ({
  page,
}) => {
  const button = page.locator("#tags");
  const submit = await page.locator("#save-tags").boundingBox();
  expect((await button.boundingBox())?.height).toBeCloseTo(submit?.height ?? 0, 0);
  const closed = await button.evaluate((el) => getComputedStyle(el, "::after").rotate);
  expect(closed).toBe("45deg");
  await button.click();
  await expect
    .poll(() => button.evaluate((el) => getComputedStyle(el, "::after").rotate))
    .toBe("225deg");
});

test("the list sits just below its button and is at least as wide", async ({ page }) => {
  test.skip(!(await anchors(page)), "no anchor positioning: it keeps its place in the page");
  await page.locator("#tags").click();
  const button = await page.locator("#tags").boundingBox();
  const list = await page.locator("#tags-options").boundingBox();
  expect(list?.x).toBeCloseTo(button?.x ?? 0, 0);
  expect(list?.width).toBeGreaterThanOrEqual((button?.width ?? 0) - 0.5);
  const gap = (list?.y ?? 0) - ((button?.y ?? 0) + (button?.height ?? 0));
  expect(gap).toBeGreaterThan(0);
  expect(gap).toBeLessThan(12);
});

test("in a field, the label and the hint belong to the button", async ({ page }) => {
  await expect(page.locator("#team")).toHaveAccessibleName("Team");
  await expect(page.locator("#team")).toHaveAccessibleDescription(
    "Everyone you pick gets an invitation.",
  );
  // The list is a group, named by the button's own text.
  await page.locator("#small").click();
  await expect(page.getByRole("group", { name: "Small" })).toBeVisible();
});

test("disabled, it cannot be opened and submits nothing", async ({ page }) => {
  await expect(page.locator("#off")).toBeDisabled();
  await expect(page.getByLabel("Europe")).toBeDisabled();
  await page.locator("#save-off").click();
  await expect(page).toHaveURL(/\/multi-select\?$|\/multi-select$/);
});

test("a closing list is hidden at once where it cannot fade in the top layer", async ({ page }) => {
  // Without `overlay` a closing popover leaves the top layer at once. A list
  // that went on fading would be drawn in the page, away from its button.
  const keeps = await page.evaluate(() => CSS.supports("overlay: auto"));
  test.skip(keeps, "this engine keeps a closing popover in the top layer");
  const durations = await style(page.locator("#tags-options"), "transition-duration");
  expect(durations.split(", ").every((duration) => duration === "0s")).toBe(true);
});
