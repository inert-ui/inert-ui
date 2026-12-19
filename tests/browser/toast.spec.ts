// Toast and Toaster: a dialog the server printed open, in a corner, closed by
// its own button with scripting off.
import { expect, test } from "@playwright/test";
import { keyboardFocus, style, withCss } from "./support.ts";

test.beforeEach(async ({ page }) => {
  await page.goto("/toast");
});

test("a toast is shown when the page loads, and its button closes it", async ({ page }) => {
  const toast = page.locator("#toast-success");
  await expect(toast).toBeVisible();
  await expect(toast).toContainText("Campaign sent");
  await toast.getByRole("button", { name: "Dismiss" }).click();
  await expect(toast).toBeHidden();
  // The others stay.
  await expect(page.locator("#toast-plain")).toBeVisible();
  await expect(page.locator("#toast-danger")).toBeVisible();
});

test("a toast is not modal: the page behind still works, and focus was not taken", async ({
  page,
}) => {
  // Read as an attribute: with scripting off, Firefox never answers for a property.
  await expect(page.locator("#toast-plain")).toHaveAttribute("open", "");
  expect(await page.evaluate(() => document.activeElement?.tagName)).toBe("BODY");
  expect(await page.locator("#toast-plain").evaluate((el) => el.matches(":modal"))).toBe(false);
  // A link in the page's own navigation, behind the toasts, still takes a click.
  await page.getByRole("link", { name: "tabs", exact: true }).click();
  await expect(page).toHaveURL(/\/tabs$/);
});

test("the close button is reached with Tab, shows a ring, and Enter closes", async ({ page }) => {
  const close = page.locator("#toast-plain .in-toast-close");
  await keyboardFocus(page, close);
  await expect(close).toBeFocused();
  await expect(close).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Enter");
  await expect(page.locator("#toast-plain")).toBeHidden();
});

test("a link inside a toast works", async ({ page }) => {
  await page.locator("#toast-retry").click();
  await expect(page).toHaveURL(/retry=1/);
});

test("toasts stack in the bottom corner at the end side, one above another", async ({ page }) => {
  const viewport = page.viewportSize();
  const [first, last] = await Promise.all([
    page.locator("#toast-plain").boundingBox(),
    page.locator("#toast-danger").boundingBox(),
  ]);
  if (!viewport || !first || !last) throw new Error("not rendered");
  expect(first.y + first.height, "stacked, not overlapping").toBeLessThanOrEqual(last.y);
  expect(viewport.height - (last.y + last.height), "at the bottom").toBeLessThan(40);
  expect(viewport.width - (last.x + last.width), "at the end side").toBeLessThan(40);
  await expect(page.locator("#toaster")).toHaveCSS("position", "fixed");
  await expect(page.getByRole("region", { name: "Notifications" })).toBeVisible();
});

test("a tone draws a mark and colours the border, and a plain toast has neither", async ({
  page,
}) => {
  const mark = (id: string) =>
    page.locator(id).evaluate((el) => getComputedStyle(el, "::before").content);
  expect(await mark("#toast-plain")).toBe("none");
  for (const id of ["#toast-success", "#toast-danger", "#toast-info", "#toast-warning"]) {
    expect(await mark(id), id).not.toBe("none");
    expect(await style(page.locator(id), "border-top-color"), id).not.toBe(
      await style(page.locator("#toast-plain"), "border-top-color"),
    );
  }
});

test("a toast that leaves by itself has a clock, and the others do not", async ({ page }) => {
  await expect(page.locator("#toast-auto")).toHaveCSS("animation-name", "in-toast-leave");
  await expect(page.locator("#toast-plain")).toHaveCSS("animation-name", "none");
  // Six seconds by default: forty times the duration token.
  await expect(page.locator("#toast-auto")).toHaveCSS("animation-delay", "6s");
});

test("the clock stops while the toast is hovered or holds focus", async ({ page }) => {
  const toast = page.locator("#toast-auto");
  await expect(toast).toHaveCSS("animation-play-state", "running");
  await toast.hover();
  await expect(toast).toHaveCSS("animation-play-state", "paused");
  await page.mouse.move(0, 0);
  await expect(toast).toHaveCSS("animation-play-state", "running");
  await keyboardFocus(page, toast.locator(".in-toast-close"));
  await expect(toast).toHaveCSS("animation-play-state", "paused");
});

test("tokens restyle a toast", async ({ page }) => {
  await page.goto(
    withCss(
      "toast",
      ":root { --in-overlay: rgb(1, 2, 3); --in-toast-life: 2s; --in-info: rgb(9, 9, 9); }",
    ),
  );
  await expect(page.locator("#toast-plain")).toHaveCSS("background-color", "rgb(1, 2, 3)");
  await expect(page.locator("#toast-auto")).toHaveCSS("animation-delay", "2s");
});

test("a word too long for a toast is broken, and the toast keeps its width", async ({ page }) => {
  const toast = page.locator("#toast-success");
  const before = await toast.evaluate((el) => el.getBoundingClientRect().width);
  // One word with nowhere to break, far wider than the toast.
  await toast
    .locator(".in-toast-title")
    .evaluate((title) => (title.textContent = "Wolfeschlegelsteinhausenbergerdorff".repeat(3)));
  const [inside, after] = await toast.evaluate((el) => [
    el.scrollWidth <= el.clientWidth,
    el.getBoundingClientRect().width,
  ]);
  expect(inside, "the word stays inside the toast").toBe(true);
  expect(after, "the toast is as wide as it was").toBe(before);
});
