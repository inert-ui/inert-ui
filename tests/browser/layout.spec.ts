// The components that only place things: Grid, Stack, Container, AspectRatio.
import { expect, test, type Locator, type Page } from "@playwright/test";
import { readsCounts, withCss } from "./support.ts";

async function box(locator: Locator) {
  const found = await locator.boundingBox();
  if (!found) throw new Error("element is not rendered");
  return found;
}

/** How many of a grid's children are on its first row. */
async function firstRow(grid: Locator): Promise<number> {
  const tops = await grid.evaluate((el) =>
    [...el.children].map((child) => Math.round(child.getBoundingClientRect().top)),
  );
  return tops.filter((top) => top === tops[0]).length;
}

const width = (page: Page, value: number) => page.setViewportSize({ width: value, height: 800 });

test("a grid puts its things in equal columns on one row when there is room", async ({ page }) => {
  await page.goto("/layout");
  const cards = page.locator("#grid > *");
  const [grid, one, two, three] = await Promise.all([
    box(page.locator("#grid")),
    box(cards.nth(0)),
    box(cards.nth(1)),
    box(cards.nth(2)),
  ]);
  expect(one.y).toBe(two.y);
  expect(two.y).toBe(three.y);
  expect(Math.abs(one.width - three.width)).toBeLessThan(1);
  // The columns that are there fill the row.
  expect(Math.abs(three.x + three.width - (grid.x + grid.width))).toBeLessThan(1);
  await expect(page.locator("#grid")).toHaveCSS("column-gap", "16px");
});

test("on a phone a grid is one column, with nothing wider than the screen", async ({ page }) => {
  await width(page, 360);
  await page.goto("/layout");
  expect(await firstRow(page.locator("#grid"))).toBe(1);
  expect(await firstRow(page.locator("#grid-three"))).toBe(1);
  const grid = await box(page.locator("#grid"));
  const card = await box(page.locator("#grid > *").first());
  expect(Math.abs(card.width - grid.width)).toBeLessThan(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});

test("data-cols is the most columns there may be, at every width in between", async ({ page }) => {
  await page.goto("/layout");
  const grid = page.locator("#grid-three");
  // A column is never narrower than 12.8rem, and there is a 1rem gap between two.
  const fits = (room: number) => Math.max(1, Math.min(3, Math.floor((room + 16) / (204.8 + 16))));
  for (const viewport of [1000, 963, 911, 857, 790, 733, 701, 640, 577, 500, 431, 375]) {
    await width(page, viewport);
    const room = (await box(grid)).width;
    expect(await firstRow(grid), `at ${viewport}px`).toBe(fits(room));
  }
});

/** How many columns a grid has room for. With `data-cols` the empty ones count too. */
const columns = (grid: Locator): Promise<number> =>
  grid.evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(" ").length);

test("data-cols takes a count that has no selector, where the engine reads an attribute as a number", async ({
  page,
}) => {
  await page.goto("/layout");
  test.skip(
    !(await readsCounts(page)),
    "this engine has no typed attr(): the count is then what the tokens say, and the next test is for it",
  );
  await width(page, 1000);
  const grid = page.locator("#grid-eight");
  expect(await columns(grid)).toBe(8);
  expect(await firstRow(grid)).toBe(8);
  // A count that has a selector is the same in every engine.
  expect(await columns(page.locator("#grid-fixed"))).toBe(4);
  expect(await columns(page.locator("#outer-grid"))).toBe(2);
});

test("where the engine cannot read the count, a count above six is what the tokens say", async ({
  page,
}) => {
  await page.goto("/layout");
  test.skip(
    await readsCounts(page),
    "this engine reads the count: the test before this one is for it",
  );
  await width(page, 1000);
  // As it was before a count was read: 12 unless `--in-grid-cols` is set.
  expect(await columns(page.locator("#grid-eight"))).toBe(12);
  expect(await columns(page.locator("#grid-fixed"))).toBe(4);
  expect(await columns(page.locator("#outer-grid"))).toBe(2);
});

// What a browser without typed attr() does, made to happen in every engine:
// the value that should hold the count is not a whole number when it is used.
test("with no number read, the six counts and the tokens still answer", async ({ page }) => {
  await page.goto(
    withCss("layout", ".in-grid { --in-grid-read: none; } #grid-three { --in-grid-cols: 5; }"),
  );
  await width(page, 1000);
  expect(await columns(page.locator("#grid-eight"))).toBe(12);
  expect(await columns(page.locator("#grid-fixed"))).toBe(4);
  expect(await columns(page.locator("#outer-grid"))).toBe(2);
  // A count that has a selector is not moved by the token either.
  expect(await firstRow(page.locator("#grid-three"))).toBe(3);
});

test("--in-grid-cols gives a count above six to an engine that cannot read it", async ({
  page,
}) => {
  await page.goto(withCss("layout", "#grid-eight { --in-grid-cols: 8; }"));
  await width(page, 1000);
  const grid = page.locator("#grid-eight");
  expect(await columns(grid)).toBe(8);
  expect(await firstRow(grid)).toBe(8);
});

test("a count that is read wins over --in-grid-cols, and a value that is no count leaves it", async ({
  page,
}) => {
  await page.goto(withCss("layout", "#grid-eight, #grid-fixed { --in-grid-cols: 5; }"));
  await width(page, 1000);
  expect(await columns(page.locator("#grid-eight"))).toBe((await readsCounts(page)) ? 8 : 5);
  expect(await columns(page.locator("#grid-fixed"))).toBe(4);
  for (const value of ["0", "-2", "2.5", "auto", ""]) {
    await page
      .locator("#grid-eight")
      .evaluate((el, cols) => el.setAttribute("data-cols", cols), value);
    expect(await columns(page.locator("#grid-eight")), `data-cols="${value}"`).toBe(5);
  }
});

test("a short last row keeps the width of its columns, and data-span=full crosses them all", async ({
  page,
}) => {
  await page.goto("/layout");
  const [grid, first, fourth, full] = await Promise.all([
    box(page.locator("#grid-three")),
    box(page.locator("#grid-three > *").nth(0)),
    box(page.locator("#grid-three > *").nth(3)),
    box(page.locator("#grid-full")),
  ]);
  expect(fourth.y).toBeGreaterThan(first.y);
  expect(Math.abs(fourth.width - first.width)).toBeLessThan(1);
  expect(Math.abs(full.width - grid.width)).toBeLessThan(1);
});

test("data-min=none keeps the count of columns on any screen", async ({ page }) => {
  await width(page, 320);
  await page.goto("/layout");
  expect(await firstRow(page.locator("#grid-fixed"))).toBe(4);
  await expect(page.locator("#grid-fixed")).toHaveCSS("column-gap", "8px");
  await expect(page.locator("#grid-fixed")).toHaveCSS("align-items", "center");
});

test("a grid is as wide as its place, also where a block would shrink to what it holds", async ({
  page,
}) => {
  await page.goto("/layout");
  // The stack around it starts its things at the start, so a plain block would be as narrow as a badge.
  const [stack, grid] = await Promise.all([
    box(page.locator("#stack-start")),
    box(page.locator("#grid-in-start")),
  ]);
  expect(Math.abs(grid.width - stack.width)).toBeLessThan(1);
  expect(await firstRow(page.locator("#grid-in-start"))).toBe(3);
});

test("a stack spaces its things by its gap alone, and a row puts them side by side", async ({
  page,
}) => {
  await page.goto("/layout");
  const [first, second] = await Promise.all([
    box(page.locator("#stack-first")),
    box(page.locator("#stack-second")),
  ]);
  expect(Math.round(second.y - (first.y + first.height))).toBe(16);

  const [row, label, button] = await Promise.all([
    box(page.locator("#stack-row")),
    box(page.locator("#stack-row > strong")),
    box(page.locator("#stack-row > button")),
  ]);
  // `between` pushes the two to the ends, and a row centres them on each other.
  expect(Math.abs(label.x - row.x)).toBeLessThan(1);
  expect(Math.abs(button.x + button.width - (row.x + row.width))).toBeLessThan(1);
  expect(Math.abs(label.y + label.height / 2 - (button.y + button.height / 2))).toBeLessThan(1);
  await expect(page.locator("#stack-row")).toHaveCSS("column-gap", "8px");
  // `start` lines up their tops, whatever their heights.
  const [avatar, text] = await Promise.all([
    box(page.locator("#stack-top > span")),
    box(page.locator("#stack-top > p")),
  ]);
  expect(Math.abs(avatar.y - text.y)).toBeLessThan(1);
  expect(text.height).toBeGreaterThan(avatar.height);
  await expect(page.locator("#stack-top")).toHaveCSS("column-gap", "24px");
});

test("a container is centred, no wider than its size, with room at its sides", async ({ page }) => {
  await page.goto("/layout");
  const container = page.locator("#container");
  const [outer, inner] = await Promise.all([box(container.locator("xpath=..")), box(container)]);
  expect(inner.width).toBe(640);
  expect(
    Math.abs(inner.x - outer.x - (outer.x + outer.width - (inner.x + inner.width))),
  ).toBeLessThan(1);
  await expect(container).toHaveCSS("padding-left", "16px");

  await width(page, 360);
  const narrow = await box(container);
  expect(narrow.width).toBeLessThan(360);
});

test("an aspect ratio keeps its shape, and what is inside fills it", async ({ page }) => {
  await page.goto("/layout");
  const [wide, square, photo, picture] = await Promise.all([
    box(page.locator("#ratio")),
    box(page.locator("#ratio-square")),
    box(page.locator("#ratio-photo")),
    box(page.locator("#ratio-square > svg")),
  ]);
  expect(Math.abs(wide.width / wide.height - 16 / 9)).toBeLessThan(0.02);
  expect(Math.abs(square.width / square.height - 1)).toBeLessThan(0.02);
  expect(Math.abs(photo.width / photo.height - 4 / 3)).toBeLessThan(0.02);
  expect(Math.abs(picture.width - square.width)).toBeLessThan(1);
  expect(Math.abs(picture.height - square.height)).toBeLessThan(1);
});

test("what a grid or a stack is told is not handed down to one inside it", async ({ page }) => {
  await page.goto("/layout");
  // The outer stack has the largest gap, and the grid around the ratios has small columns.
  await expect(page.locator("#stack")).toHaveCSS("row-gap", "16px");
  await expect(page.locator("#nested-grid")).toHaveCSS("column-gap", "16px");
  expect(await firstRow(page.locator("#nested-grid"))).toBe(1);
});

test("tokens set the gap, the narrowest column, the widths and the shape", async ({ page }) => {
  await page.goto(
    withCss(
      "layout",
      `:root { --in-gap: 8px; }
       #grid-three { --in-grid-gap: 40px; --in-grid-min: 100px; }
       #container-page { --in-container-width: 300px; --in-container-padding: 0px; }
       #ratio { --in-aspect-ratio: 2 / 1; }`,
    ),
  );
  // One variable moves the gap of every Grid and Stack, and their sizes are shares of it.
  await expect(page.locator("#grid")).toHaveCSS("column-gap", "8px");
  await expect(page.locator("#stack")).toHaveCSS("row-gap", "8px");
  await expect(page.locator("#stack-row")).toHaveCSS("column-gap", "4px");
  await expect(page.locator("#grid-three")).toHaveCSS("column-gap", "40px");
  await width(page, 500);
  expect(await firstRow(page.locator("#grid-three"))).toBe(3);
  expect((await box(page.locator("#container-page"))).width).toBe(300);
  const ratio = await box(page.locator("#ratio"));
  expect(Math.abs(ratio.width / ratio.height - 2)).toBeLessThan(0.02);
});
