// Links from place to place: Skip link, Navbar, Sidebar, Tree, Bottom nav.
import { expect, test, type Locator } from "@playwright/test";
import { keyboardFocus, style, withCss } from "./support.ts";

test.beforeEach(async ({ page }) => {
  await page.goto("/navigation");
});

async function box(locator: Locator) {
  const found = await locator.boundingBox();
  if (!found) throw new Error("element is not rendered");
  return found;
}

const middle = (b: { y: number; height: number }) => b.y + b.height / 2;

test("a skip link is off the screen until it has focus, and then jumps to the content", async ({
  page,
}) => {
  const skip = page.locator("#skip");
  const hidden = await box(skip);
  expect(hidden.y + hidden.height).toBeLessThan(0);
  await keyboardFocus(page, skip);
  await expect(skip).toBeFocused();
  // Shown where anyone can see it: at the top, over the page.
  await expect.poll(async () => (await box(skip)).y).toBeGreaterThanOrEqual(0);
  await expect(skip).toHaveCSS("position", "fixed");
  await expect(skip).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#skip-target$/);
  await expect(page.locator("#skip-target")).toBeInViewport();
});

test("a navbar is one row: the name, the links, and what comes last at its end", async ({
  page,
}) => {
  const [bar, brand, link, action] = await Promise.all([
    box(page.locator("#navbar")),
    box(page.locator("#nav-brand")),
    box(page.locator("#nav-overview")),
    box(page.locator("#nav-action")),
  ]);
  expect(Math.abs(middle(brand) - middle(bar))).toBeLessThan(1.5);
  expect(Math.abs(middle(link) - middle(bar))).toBeLessThan(1.5);
  expect(Math.abs(middle(action) - middle(bar))).toBeLessThan(1.5);
  expect(link.x).toBeGreaterThan(brand.x + brand.width);
  // The links take the room that is left, so the button is at the end.
  const padding = parseFloat(await style(page.locator("#navbar"), "padding-right"));
  expect(Math.abs(action.x + action.width - (bar.x + bar.width - padding))).toBeLessThan(1);
  await expect(page.getByRole("navigation", { name: "Main" })).toBeVisible();
});

test("a navbar marks the page you are on, and a link shows a ring that is not cut off", async ({
  page,
}) => {
  const current = page.locator("#nav-overview");
  const other = page.locator("#nav-subscribers");
  expect(await style(current, "background-color")).not.toBe(await style(other, "background-color"));
  expect(await style(current, "color")).not.toBe(await style(other, "color"));
  await keyboardFocus(page, other);
  await expect(other).toHaveCSS("outline-style", "solid");
  // The links scroll, and a scroll container clips: it keeps room for the ring on every side.
  const nav = page.locator("#navbar > nav");
  const ring = await other.evaluate(
    (el) =>
      parseFloat(getComputedStyle(el).outlineWidth) +
      parseFloat(getComputedStyle(el).outlineOffset),
  );
  expect(parseFloat(await style(nav, "padding-top"))).toBeGreaterThanOrEqual(ring);
  expect(parseFloat(await style(nav, "padding-left"))).toBeGreaterThanOrEqual(ring);
});

test("on a phone a navbar is still one row, and its links scroll sideways", async ({ page }) => {
  const wide = await box(page.locator("#navbar"));
  await page.setViewportSize({ width: 360, height: 700 });
  const bar = await box(page.locator("#navbar"));
  expect(bar.height).toBe(wide.height);
  const nav = page.locator("#navbar > nav");
  expect(await nav.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
  // The name and the button are still on the screen, and the page is no wider than it.
  const action = await box(page.locator("#nav-action"));
  expect(action.x + action.width).toBeLessThanOrEqual(360);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  // A link past the edge can be brought into view.
  await page.locator("#nav-settings").scrollIntoViewIfNeeded();
  await expect(page.locator("#nav-settings")).toBeInViewport();
});

test("a navbar with more than fits scrolls itself, and never makes the page wider", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 700 });
  const bar = page.locator("#navbar-busy");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  const box = await bar.boundingBox();
  expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(360);
  // The links keep a third of the bar, and the bar scrolls to what is past its edge.
  const [nav, whole] = await Promise.all([
    bar.locator("nav").boundingBox(),
    bar.evaluate((el) => [el.scrollWidth, el.clientWidth]),
  ]);
  expect(nav?.width ?? 0).toBeGreaterThanOrEqual(((box?.width ?? 0) - 32) / 3 - 1);
  expect(whole[0]).toBeGreaterThan(whole[1] ?? 0);
  await page.locator("#busy-last").scrollIntoViewIfNeeded();
  await expect(page.locator("#busy-last")).toBeInViewport();
});

test("a sidebar is a named navigation of grouped links, with the current page marked", async ({
  page,
}) => {
  await expect(page.getByRole("navigation", { name: "Workspace" })).toBeVisible();
  expect((await box(page.locator("#sidebar"))).width).toBe(256);
  await expect(page.locator("#side-audience > .in-sidebar-label")).toHaveText("Audience");
  const current = page.locator("#side-subscribers");
  const other = page.locator("#side-segments");
  expect(await style(current, "background-color")).not.toBe(await style(other, "background-color"));
  // A link is a whole row: as wide as its group.
  const [group, link] = await Promise.all([box(page.locator("#side-audience")), box(other)]);
  expect(Math.abs(link.width - group.width)).toBeLessThan(1);
  await keyboardFocus(page, other);
  await expect(other).toHaveCSS("outline-style", "solid");
});

test("a group of a sidebar in a details closes and opens", async ({ page }) => {
  const group = page.locator("#side-settings");
  const team = group.getByRole("link", { name: "Team" });
  await expect(team).toBeVisible();
  await group.locator("summary").click();
  await expect(team).toBeHidden();
  await group.locator("summary").focus();
  await page.keyboard.press("Enter");
  await expect(team).toBeVisible();
});

test("a branch of a tree opens with a click and with Enter, and what is inside is set in", async ({
  page,
}) => {
  const leaf = page.locator("#tree-button");
  await expect(leaf).toBeHidden();
  await page.locator("#tree-components > summary").click();
  await expect(leaf).toBeVisible();
  await page.locator("#tree-components > summary").focus();
  await page.keyboard.press("Enter");
  await expect(leaf).toBeHidden();

  const [root, inner, top] = await Promise.all([
    box(page.locator("#tree-src > summary")),
    box(page.locator("#tree-index")),
    box(page.locator("#tree-readme")),
  ]);
  expect(inner.x).toBeGreaterThan(root.x);
  expect(Math.abs(top.x - root.x)).toBeLessThan(1);
});

test("a tree is a list, marks the current leaf, and shows a ring on what has focus", async ({
  page,
}) => {
  await expect(page.getByRole("list", { name: "Files" })).toBeVisible();
  const current = page.locator("#tree-index");
  const other = page.locator("#tree-readme");
  expect(await style(current, "background-color")).not.toBe(await style(other, "background-color"));
  const summary = page.locator("#tree-src > summary");
  await keyboardFocus(page, summary);
  await expect(summary).toHaveCSS("outline-style", "solid");
  // The chevron of an open branch is turned.
  const turned = (locator: Locator) =>
    locator.evaluate((el) => getComputedStyle(el, "::before").rotate);
  expect(await turned(summary)).not.toBe(await turned(page.locator("#tree-components > summary")));
});

test("a bottom nav shares its width between its links and sticks to the bottom", async ({
  page,
}) => {
  const nav = page.locator("#bottom-nav");
  await expect(nav).toHaveCSS("position", "sticky");
  await expect(page.getByRole("navigation", { name: "App" })).toBeVisible();
  const links = nav.locator("a");
  const [bar, first, last] = await Promise.all([box(nav), box(links.first()), box(links.last())]);
  expect(Math.abs(first.width - last.width)).toBeLessThan(1);
  expect(Math.abs(first.width * 4 - bar.width)).toBeLessThan(2);
  // Tall enough for a thumb.
  expect(first.height).toBeGreaterThanOrEqual(44);
  const current = page.locator("#bottom-home");
  expect(await style(current, "color")).not.toBe(
    await style(page.locator("#bottom-search"), "color"),
  );
  await keyboardFocus(page, current);
  await expect(current).toHaveCSS("outline-style", "solid");
});

test("tokens restyle the bars and the sidebar", async ({ page }) => {
  await page.goto(
    withCss(
      "navigation",
      `#navbar { --in-navbar-height: 80px; --in-navbar-bg: rgb(250, 240, 230); }
       #sidebar { --in-sidebar-width: 300px; --in-sidebar-bg: rgb(240, 250, 230); --in-sidebar-current: rgb(255, 255, 0); }
       #bottom-nav { --in-bottom-nav-tone: rgb(255, 0, 0); --in-bottom-nav-bg: rgb(230, 240, 250); }`,
    ),
  );
  expect((await box(page.locator("#navbar"))).height).toBeGreaterThanOrEqual(80);
  await expect(page.locator("#navbar")).toHaveCSS("background-color", "rgb(250, 240, 230)");
  expect((await box(page.locator("#sidebar"))).width).toBe(300);
  await expect(page.locator("#sidebar")).toHaveCSS("background-color", "rgb(240, 250, 230)");
  await expect(page.locator("#side-subscribers")).toHaveCSS("background-color", "rgb(255, 255, 0)");
  await expect(page.locator("#bottom-home")).toHaveCSS("color", "rgb(255, 0, 0)");
  await expect(page.locator("#bottom-nav")).toHaveCSS("background-color", "rgb(230, 240, 250)");
});
