// Links from place to place: Skip link, Navbar and its menu, Sidebar, Tree, Bottom nav.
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

test("a navbar is one row: the title, the links, the search, and what comes last at its end", async ({
  page,
}) => {
  const [bar, brand, link, search, action] = await Promise.all([
    box(page.locator("#navbar")),
    box(page.locator("#nav-brand")),
    box(page.locator("#nav-overview")),
    box(page.locator("#nav-search")),
    box(page.locator("#nav-action")),
  ]);
  for (const part of [brand, link, search, action]) {
    expect(Math.abs(middle(part) - middle(bar))).toBeLessThan(1.5);
  }
  expect(link.x).toBeGreaterThan(brand.x + brand.width);
  expect(search.x).toBeGreaterThan(link.x + link.width);
  // What follows the links is pushed to the end, so the button is against the bar's padding.
  const edge =
    parseFloat(await style(page.locator("#navbar"), "padding-right")) +
    parseFloat(await style(page.locator("#navbar"), "border-right-width"));
  expect(Math.abs(action.x + action.width - (bar.x + bar.width - edge))).toBeLessThan(1);
  await expect(page.getByRole("navigation", { name: "Main" })).toBeVisible();
  // While the bar is wide there is no menu button.
  await expect(page.locator("#nav-toggle")).toBeHidden();
});

test("a navbar floats: rounded, with room around it, and a docked one lies against the edge", async ({
  page,
}) => {
  const floating = page.locator("#navbar");
  const docked = page.locator("#navbar-plain");
  expect(parseFloat(await style(floating, "border-top-left-radius"))).toBeGreaterThan(12);
  expect(parseFloat(await style(floating, "margin-top"))).toBeGreaterThan(0);
  expect(await style(floating, "box-shadow")).not.toBe("none");
  await expect(docked).toHaveCSS("border-top-left-radius", "0px");
  await expect(docked).toHaveCSS("margin-top", "0px");
  await expect(docked).toHaveCSS("box-shadow", "none");
  await expect(docked).not.toHaveCSS("border-bottom-width", "0px");
  await expect(docked).toHaveCSS("border-top-width", "0px");
});

test("the search of a navbar holds an icon inside the field, clear of what is typed", async ({
  page,
}) => {
  const [field, icon] = await Promise.all([
    box(page.locator("#nav-search")),
    box(page.locator("#navbar search > .in-icon")),
  ]);
  expect(icon.x).toBeGreaterThan(field.x);
  expect(Math.abs(middle(icon) - middle(field))).toBeLessThan(1.5);
  const padding = parseFloat(await style(page.locator("#nav-search"), "padding-left"));
  expect(field.x + padding).toBeGreaterThanOrEqual(icon.x + icon.width);
  await expect(page.getByRole("searchbox", { name: "Search" })).toBeVisible();
});

test("a navbar marks the page you are on, and a link shows a ring that is not cut off", async ({
  page,
}) => {
  const current = page.locator("#plain-overview");
  const other = page.locator("#plain-subscribers");
  expect(await style(current, "background-color")).not.toBe(await style(other, "background-color"));
  expect(await style(current, "color")).not.toBe(await style(other, "color"));
  await keyboardFocus(page, other);
  await expect(other).toHaveCSS("outline-style", "solid");
  // The links scroll, and a scroll container clips: it keeps room for the ring on every side.
  for (const nav of [page.locator("#navbar-plain > nav"), page.locator("#nav-menu")]) {
    const ring = await other.evaluate(
      (el) =>
        parseFloat(getComputedStyle(el).outlineWidth) +
        parseFloat(getComputedStyle(el).outlineOffset),
    );
    expect(parseFloat(await style(nav, "padding-top"))).toBeGreaterThanOrEqual(ring);
    expect(parseFloat(await style(nav, "padding-left"))).toBeGreaterThanOrEqual(ring);
  }
});

test("in a narrow place a navbar folds its links behind the menu button, which opens them", async ({
  page,
}) => {
  const toggle = page.locator("#narrow-toggle");
  const menu = page.locator("#narrow-menu");
  const link = page.locator("#narrow-overview");
  await expect(toggle).toBeVisible();
  await expect(page.getByRole("button", { name: "Menu" }).first()).toBeVisible();
  await expect(link).toBeHidden();
  // The button comes first in the bar, though it is written after the title.
  const [button, title] = await Promise.all([box(toggle), box(page.locator("#narrow-title"))]);
  expect(button.x).toBeLessThan(title.x);

  const lines = () =>
    toggle.evaluate((el) => [
      getComputedStyle(el, "::before").rotate,
      getComputedStyle(el, "::after").rotate,
      getComputedStyle(el).backgroundSize,
    ]);
  const closed = await lines();
  await toggle.click();
  await expect(link).toBeVisible();
  expect(await menu.evaluate((el) => el.matches(":popover-open"))).toBe(true);
  // The three lines fold into a cross: the outer two turn, the middle one is gone.
  await expect.poll(lines).not.toEqual(closed);
  const [before, after] = await lines();
  expect(before).toBe("45deg");
  expect(after).toBe("-45deg");
  await expect.poll(async () => (await lines())[2]).toMatch(/^0px/);

  // In the panel a link is a row, and the page you are on is still marked.
  const [first, second] = await Promise.all([box(link), box(page.locator("#narrow-subscribers"))]);
  expect(second.y).toBeGreaterThan(first.y + first.height - 1);
  expect(first.height).toBeGreaterThanOrEqual(44);
  expect(await style(page.locator("#narrow-subscribers"), "background-color")).not.toBe(
    await style(link, "background-color"),
  );

  // Esc closes it, as it closes any popover, and the lines come back.
  await page.keyboard.press("Escape");
  await expect(link).toBeHidden();
  await expect.poll(lines).toEqual(closed);
});

test("the open menu of a navbar hangs under its own bar, as wide as the bar", async ({ page }) => {
  // Not every engine can anchor a popover to a named element. Where it cannot, the panel opens in the middle of the screen.
  const anchors = await page.evaluate(() => CSS.supports("anchor-scope: all"));
  await page.locator("#narrow-toggle").click();
  const [bar, panel] = await Promise.all([
    box(page.locator("#navbar-narrow")),
    box(page.locator("#narrow-menu")),
  ]);
  if (anchors) {
    expect(Math.abs(panel.x - bar.x)).toBeLessThan(1);
    expect(Math.abs(panel.width - bar.width)).toBeLessThan(1);
    expect(panel.y).toBeGreaterThan(bar.y + bar.height);
    expect(panel.y - (bar.y + bar.height)).toBeLessThan(16);
  } else {
    await expect(page.locator("#narrow-menu")).toBeInViewport();
  }
  // The other bar's menu stays where it is: in its bar.
  await expect(page.locator("#nav-overview")).toBeVisible();
  expect(await page.locator("#nav-menu").evaluate((el) => el.matches(":popover-open"))).toBe(false);
});

test("on a phone a navbar folds its links away and stays one row", async ({ page }) => {
  const wide = await box(page.locator("#navbar"));
  await page.setViewportSize({ width: 360, height: 700 });
  const bar = await box(page.locator("#navbar"));
  expect(bar.height).toBe(wide.height);
  await expect(page.locator("#nav-toggle")).toBeVisible();
  await expect(page.locator("#nav-overview")).toBeHidden();
  // The page is no wider than the screen.
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  // With the bar at the top of the screen, as a bar is, its panel is on the screen under it.
  await page.locator("#navbar").evaluate((el) => {
    el.scrollIntoView({ block: "start" });
  });
  await page.locator("#nav-toggle").click();
  await expect(page.locator("#nav-settings")).toBeVisible();
  const panel = await box(page.locator("#nav-menu"));
  expect(panel.y + panel.height).toBeLessThanOrEqual(700);
  await expect(page.locator("#nav-settings")).toBeInViewport();
});

test("links in a plain nav stay in the bar on a phone, and scroll sideways", async ({ page }) => {
  const wide = await box(page.locator("#navbar-plain"));
  await page.setViewportSize({ width: 360, height: 700 });
  const bar = await box(page.locator("#navbar-plain"));
  expect(bar.height).toBe(wide.height);
  const nav = page.locator("#navbar-plain > nav");
  expect(await nav.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
  // The name and the button are still on the screen, and the page is no wider than it.
  const action = await box(page.locator("#plain-action"));
  expect(action.x + action.width).toBeLessThanOrEqual(360);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  // A link past the edge can be brought into view.
  await page.locator("#plain-settings").scrollIntoViewIfNeeded();
  await expect(page.locator("#plain-settings")).toBeInViewport();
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

test("a sidebar link starts with its icon and ends with its badge", async ({ page }) => {
  const link = page.locator("#side-subscribers");
  const [row, icon, badge, svg] = await Promise.all([
    box(link),
    box(link.locator(".in-icon")),
    box(page.locator("#side-count")),
    box(page.locator("#side-templates > svg")),
  ]);
  // An Icon and an SVG of your own are the same size, whatever the file says.
  expect(icon.width).toBe(18);
  expect(svg.width).toBe(18);
  expect(svg.height).toBe(18);
  expect(Math.abs(middle(icon) - middle(row))).toBeLessThan(1.5);
  const padding = parseFloat(await style(link, "padding-right"));
  expect(Math.abs(badge.x + badge.width - (row.x + row.width - padding))).toBeLessThan(1);
  // The chevron of a group that opens is at the end of its row, after the icon and the words.
  const summary = page.locator("#side-settings > summary");
  const chevron = await summary.evaluate((el) => getComputedStyle(el, "::after").marginLeft);
  expect(parseFloat(chevron)).toBeGreaterThan(40);
  // A page under it has no icon, and its words start where the summary's do.
  const words = (el: Element): number => {
    const range = document.createRange();
    range.selectNodeContents(el.lastChild ?? el);
    return range.getBoundingClientRect().x;
  };
  const [group, team] = await Promise.all([
    summary.evaluate(words),
    page.locator("#side-settings").getByRole("link", { name: "Team" }).evaluate(words),
  ]);
  expect(Math.abs(team - group)).toBeLessThan(1);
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

test("a bottom nav floats over the bottom, shares its width between its places, and sticks", async ({
  page,
}) => {
  const nav = page.locator("#bottom-nav");
  await expect(nav).toHaveCSS("position", "sticky");
  await expect(page.getByRole("navigation", { name: "App" })).toBeVisible();
  expect(parseFloat(await style(nav, "border-top-left-radius"))).toBeGreaterThan(12);
  expect(await style(nav, "box-shadow")).not.toBe("none");
  expect(parseFloat(await style(nav, "bottom"))).toBeGreaterThan(0);
  const places = nav.locator(":scope > :is(a, button)");
  await expect(places).toHaveCount(5);
  const [bar, first, last] = await Promise.all([box(nav), box(places.first()), box(places.last())]);
  // A link and a button are places alike.
  expect(Math.abs(first.width - last.width)).toBeLessThan(1);
  expect(first.width * 5).toBeLessThanOrEqual(bar.width);
  // Tall enough for a thumb.
  expect(first.height).toBeGreaterThanOrEqual(44);
  // It is no wider than is easy to cross, and sits in the middle of its place.
  const main = await box(page.locator("main"));
  expect(bar.width).toBeLessThanOrEqual(512);
  expect(Math.abs(bar.x + bar.width / 2 - (main.x + main.width / 2))).toBeLessThan(1);
});

test("a place of a bottom nav is an icon over a word, and the one you are in has a pill behind its icon", async ({
  page,
}) => {
  const current = page.locator("#bottom-discover");
  const other = page.locator("#bottom-home");
  const [icon, svg, place] = await Promise.all([
    box(current.locator(".in-icon")),
    box(page.locator("#bottom-portfolio > svg")),
    box(current),
  ]);
  // An Icon and an SVG of your own are the same size, in the middle of the place, over the word.
  expect(icon.width).toBe(20);
  expect(svg.width).toBe(20);
  expect(svg.height).toBe(20);
  expect(Math.abs(icon.x + icon.width / 2 - (place.x + place.width / 2))).toBeLessThan(1);
  expect(icon.y + icon.height).toBeLessThan(place.y + place.height - 12);
  expect(await style(current, "color")).not.toBe(await style(other, "color"));
  const pill = (locator: Locator, property: string) =>
    locator.evaluate((el, p) => getComputedStyle(el, "::before").getPropertyValue(p), property);
  // It grows into place when the page arrives, so it is asked for until it has.
  await expect.poll(() => pill(current, "opacity")).toBe("1");
  expect(await pill(other, "opacity")).toBe("0");
  // The pill is wider than the icon and no taller than its row.
  expect(parseFloat(await pill(current, "width"))).toBeGreaterThan(icon.width * 2);
  await keyboardFocus(page, current);
  await expect(current).toHaveCSS("outline-style", "solid");
  // A button among the links is drawn as they are.
  await expect(page.getByRole("button", { name: "More" })).toHaveCSS(
    "background-color",
    "rgba(0, 0, 0, 0)",
  );
});

test("a bottom nav is compact, and has a short size and a tall one", async ({ page }) => {
  const [large, compact, small] = await Promise.all([
    box(page.locator("#bottom-large")),
    box(page.locator("#bottom-nav")),
    box(page.locator("#bottom-small")),
  ]);
  // The default is about three tenths shorter than the tall bar, and the short one about four.
  expect(compact.height / large.height).toBeGreaterThan(0.65);
  expect(compact.height / large.height).toBeLessThan(0.75);
  expect(small.height / large.height).toBeGreaterThan(0.55);
  expect(small.height / large.height).toBeLessThan(0.65);
  // The icons follow the bar.
  const icons = await Promise.all(
    ["#large-home", "#bottom-home", "#small-home"].map(
      async (id) => (await box(page.locator(`${id} > .in-icon`))).width,
    ),
  );
  expect(icons).toEqual([22, 20, 18]);
  // A link and a button are as tall as each other, at the height the bar gives them.
  const [link, button] = await Promise.all([
    box(page.locator("#bottom-home")),
    box(page.locator("#bottom-more")),
  ]);
  expect(Math.abs(link.height - button.height)).toBeLessThan(0.5);
  // A docked bar of words alone is as compact as a floating one.
  const docked = await box(page.locator("#bottom-docked"));
  expect(Math.abs(docked.height - compact.height)).toBeLessThan(2);
});

test("a place of a bottom nav is pressed over the whole height of the bar", async ({ page }) => {
  for (const id of ["#bottom-large", "#bottom-nav", "#bottom-small"]) {
    const nav = page.locator(id);
    await nav.scrollIntoViewIfNeeded();
    const place = nav.locator(":scope > :is(a, button)").first();
    const [bar, drawn] = await Promise.all([box(nav), box(place)]);
    // What is drawn stops short of the bar's edges.
    expect(drawn.height, id).toBeLessThan(bar.height - 4);
    // What answers a press does not: just inside the bar's border, top and bottom, it is the place.
    const middle = drawn.x + drawn.width / 2;
    for (const y of [bar.y + 2, bar.y + bar.height - 2]) {
      const hit = await place.evaluate(
        (el, point) => document.elementFromPoint(point.x, point.y) === el,
        { x: middle, y },
      );
      expect(hit, `${id} at ${y}`).toBe(true);
    }
  }
});

test.describe("on a touch screen", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 780 } });

  test("a place of a bottom nav is never shorter to press than a thumb needs", async ({
    page,
    browserName,
  }) => {
    test.skip(browserName === "firefox", "Playwright cannot make Firefox a touch device");
    await page.goto("/navigation");
    expect(await page.evaluate(() => matchMedia("(pointer: coarse)").matches)).toBe(true);
    for (const id of ["#bottom-large", "#bottom-nav", "#bottom-small", "#bottom-docked"]) {
      const nav = page.locator(id);
      await nav.scrollIntoViewIfNeeded();
      // What answers a press is the bar's whole height inside its border: a point just inside the
      // border, at the top and at the bottom, is the place's own.
      const target = await nav
        .locator(":scope > :is(a, button)")
        .first()
        .evaluate((el) => {
          const bar = el.parentElement;
          if (!bar) throw new Error("a place is in a bar");
          const [outer, style, drawn] = [
            bar.getBoundingClientRect(),
            getComputedStyle(bar),
            el.getBoundingClientRect(),
          ];
          const top = outer.top + parseFloat(style.borderTopWidth);
          const bottom = outer.bottom - parseFloat(style.borderBottomWidth);
          const x = drawn.x + drawn.width / 2;
          const own = [top + 0.5, bottom - 0.5].every(
            (y) => document.elementFromPoint(x, y) === el,
          );
          return own ? bottom - top : 0;
        });
      expect(target, id).toBeGreaterThanOrEqual(44);
    }
    // Only the short bar had to grow for it, and it is still the shortest.
    const [compact, small] = await Promise.all([
      box(page.locator("#bottom-nav")),
      box(page.locator("#bottom-small")),
    ]);
    expect(small.height).toBeLessThan(compact.height);
  });
});

test("a badge in a place of a bottom nav is a count at the corner of its icon", async ({
  page,
}) => {
  const [icon, count] = await Promise.all([
    box(page.locator("#bottom-inbox > .in-icon")),
    box(page.locator("#bottom-count")),
  ]);
  expect(count.x).toBeGreaterThan(icon.x + icon.width / 2);
  expect(count.y).toBeLessThan(icon.y + icon.height / 2);
  // At every size it is over the icon's corner and inside its place.
  for (const size of ["large", "small"]) {
    const [mark, badge, place] = await Promise.all([
      box(page.locator(`#${size}-inbox > .in-icon`)),
      box(page.locator(`#${size}-count`)),
      box(page.locator(`#${size}-inbox`)),
    ]);
    expect(badge.x, size).toBeGreaterThan(mark.x + mark.width / 2);
    expect(badge.y, size).toBeLessThan(mark.y + mark.height / 2);
    expect(badge.y, size).toBeGreaterThanOrEqual(place.y);
  }
  // Solid, so it reads on any bar: not the tint a badge has elsewhere.
  expect(await style(page.locator("#bottom-count"), "background-color")).not.toBe(
    await style(page.locator("#side-count"), "background-color"),
  );
});

test("a docked bottom nav lies against the edge, and a word alone is its own pill", async ({
  page,
}) => {
  const nav = page.locator("#bottom-docked");
  await expect(nav).toHaveCSS("position", "sticky");
  await expect(nav).toHaveCSS("bottom", "0px");
  await expect(nav).toHaveCSS("border-top-left-radius", "0px");
  await expect(nav).toHaveCSS("box-shadow", "none");
  const [bar, main, first, last] = await Promise.all([
    box(nav),
    box(page.locator("main")),
    box(nav.locator("a").first()),
    box(nav.locator("a").last()),
  ]);
  expect(Math.abs(bar.width - main.width)).toBeLessThan(1);
  expect(Math.abs(first.width - last.width)).toBeLessThan(1);
  // With no icon the pill is the whole place.
  const pill = await page.locator("#docked-home").evaluate((el) => {
    const s = getComputedStyle(el, "::before");
    return [s.position, parseFloat(s.width), parseFloat(s.height)];
  });
  expect(pill[0]).toBe("absolute");
  expect(Math.abs(Number(pill[1]) - first.width)).toBeLessThan(1);
  expect(Math.abs(Number(pill[2]) - first.height)).toBeLessThan(1);
});

test("in a bar too narrow for its pills, the places stay equal and their icons in the middle", async ({
  page,
}) => {
  await page.goto(withCss("navigation", `#bottom-nav { --in-bottom-nav-width: 200px; }`));
  const bar = await box(page.locator("#bottom-nav"));
  expect(bar.width).toBe(200);
  const places = page.locator("#bottom-nav > :is(a, button)");
  const boxes = await Promise.all((await places.all()).map((place) => box(place)));
  expect(boxes).toHaveLength(5);
  for (const place of boxes) {
    expect(Math.abs(place.width - (boxes[0]?.width ?? 0))).toBeLessThan(0.5);
    expect(place.x).toBeGreaterThanOrEqual(bar.x);
    expect(place.x + place.width).toBeLessThanOrEqual(bar.x + bar.width);
  }
  const [place, icon] = await Promise.all([
    box(page.locator("#bottom-discover")),
    box(page.locator("#bottom-discover > .in-icon")),
  ]);
  expect(Math.abs(icon.x + icon.width / 2 - (place.x + place.width / 2))).toBeLessThan(1);
  // The pill is no wider than its place.
  const pill = await page
    .locator("#bottom-discover")
    .evaluate((el) => parseFloat(getComputedStyle(el, "::before").width));
  expect(pill).toBeLessThanOrEqual(place.width);
});

test("tokens restyle the bars and the sidebar", async ({ page }) => {
  await page.goto(
    withCss(
      "navigation",
      `#navbar { --in-navbar-height: 80px; --in-navbar-bg: rgb(250, 240, 230); --in-navbar-radius: 4px; --in-navbar-gap: 0px; }
       #sidebar { --in-sidebar-width: 300px; --in-sidebar-bg: rgb(240, 250, 230); --in-sidebar-current: rgb(255, 255, 0); }
       #bottom-nav { --in-bottom-nav-tone: rgb(255, 0, 0); --in-bottom-nav-width: 300px; --in-bottom-nav-radius: 6px; --in-bottom-nav-count: rgb(0, 0, 255); }`,
    ),
  );
  expect((await box(page.locator("#navbar"))).height).toBeGreaterThanOrEqual(80);
  await expect(page.locator("#navbar")).toHaveCSS("background-color", "rgb(250, 240, 230)");
  await expect(page.locator("#navbar")).toHaveCSS("border-top-left-radius", "4px");
  await expect(page.locator("#navbar")).toHaveCSS("margin-top", "0px");
  expect((await box(page.locator("#sidebar"))).width).toBe(300);
  await expect(page.locator("#sidebar")).toHaveCSS("background-color", "rgb(240, 250, 230)");
  await expect(page.locator("#side-subscribers")).toHaveCSS("background-color", "rgb(255, 255, 0)");
  await expect(page.locator("#bottom-discover")).toHaveCSS("color", "rgb(255, 0, 0)");
  expect((await box(page.locator("#bottom-nav"))).width).toBe(300);
  await expect(page.locator("#bottom-nav")).toHaveCSS("border-top-left-radius", "6px");
  await expect(page.locator("#bottom-count")).toHaveCSS("background-color", "rgb(0, 0, 255)");
});
