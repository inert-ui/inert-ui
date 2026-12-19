// A consumer's bundler decides the order our files load in, and may load one
// twice. `?reverse` links every file separately, last first. Nothing may change.
import { expect, test } from "@playwright/test";
import { height, isChecked, press, stretchesRows, style, stylesPicker } from "./support.ts";

test("controls keep one height when the files load in reverse", async ({ page }) => {
  await page.goto("/controls?reverse");
  const heights = await Promise.all((await page.locator("#size-md > *").all()).map(height));
  expect(heights).toEqual([36, 36, 36, 36]);
});

test("a button keeps its own token and its cursor rules", async ({ page }) => {
  await page.goto(
    "/button?reverse&css=" + encodeURIComponent(":root { --in-button-radius: 999px; }"),
  );
  await expect(page.locator(".in-button").first()).toHaveCSS("border-top-left-radius", "999px");
  await expect(page.locator(".in-button:disabled").first()).toHaveCSS("cursor", "not-allowed");
  await expect(page.locator(".in-button:not(:disabled)").first()).toHaveCSS("cursor", "pointer");
});

test("a select still hides the badge in its closed control", async ({ page }) => {
  await page.goto("/select?reverse");
  test.skip(!(await stylesPicker(page)), "this engine shows the native select");
  const shown = page.locator("#subscriber selectedcontent");
  await expect(shown).toContainText("Anna Kowalska");
  await expect(shown.locator(".in-badge")).toBeHidden();
});

test("a control in a field still fills it", async ({ page }) => {
  await page.goto("/field?reverse");
  const field = await page.locator("#email-field").boundingBox();
  const input = await page.locator("#email").boundingBox();
  expect(input?.width).toBe(field?.width);
});

// Several files import the shared recipe. Loaded again by a later file, it must
// not undo what an earlier component set, such as an input's invalid border.
test("a recipe imported again by a later file does not undo an earlier component", async ({
  page,
}) => {
  await page.goto("/field?reverse");
  const danger = await style(page.locator("#username-error"), "color");
  await expect(page.locator("#username")).toHaveCSS("border-top-color", danger);
});

// The rules that stretch a control undo what the control does when it is
// pressed, so they have to win whatever order the files arrive in.
test("a row and a card are still pressed as a whole when the files load in reverse", async ({
  page,
}) => {
  await page.goto("/table?reverse");
  if (await stretchesRows(page)) {
    const row = page.locator("#members tbody tr").first();
    await press(page, row.locator("td", { hasText: "Owner" }));
    expect(await isChecked(row.locator(".in-checkbox"))).toBe(true);
  }
  // The cell of actions is as narrow as its buttons, whatever came after the rule that says so.
  await expect(page.locator("#members tbody .in-table-actions").first()).toHaveCSS(
    "white-space",
    "nowrap",
  );
  await page.goto("/display?reverse");
  await press(page, page.locator("#item-button .in-item-content span"));
  await page.waitForURL(/export=1/);
});
