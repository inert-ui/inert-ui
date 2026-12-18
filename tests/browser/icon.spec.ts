// Icon: a span seen through a mask, and the same box for an SVG of your own.
import { expect, test } from "@playwright/test";
import { pixels, style } from "./support.ts";

test.beforeEach(async ({ page }) => {
  await page.goto("/icon");
});

test("an icon is a square the size of every mark, hidden from a screen reader", async ({
  page,
}) => {
  const icon = page.locator("#icon");
  const box = await icon.boundingBox();
  expect(box?.width).toBe(16);
  expect(box?.height).toBe(16);
  await expect(icon).toHaveAttribute("aria-hidden", "true");
  expect(await style(icon, "mask-image")).toContain("data:image/svg+xml");
  // Beside text it sits on the line, and does not make the line taller.
  const [line, inline] = await Promise.all([
    page.locator("#icon-text").boundingBox(),
    page.locator("#icon-inline").boundingBox(),
  ]);
  if (!line || !inline) throw new Error("not rendered");
  expect(inline.y).toBeGreaterThanOrEqual(line.y);
  expect(inline.y + inline.height).toBeLessThanOrEqual(line.y + line.height);
});

test("an icon has four sizes", async ({ page }) => {
  const widths = await Promise.all(
    ["#icon-sm", "#icon-md", "#icon-lg", "#icon-xl"].map(
      async (id) => (await page.locator(id).boundingBox())?.width,
    ),
  );
  expect(widths).toEqual([14, 16, 20, 24]);
});

test("an icon is drawn in the colour of the text around it", async ({ page }) => {
  // The text colour is the icon's background, and the mask lets it through where the shape is.
  const colour = await style(page.locator("#icon-tinted"), "color");
  await expect(page.locator("#icon-colour")).toHaveCSS("background-color", colour);
  await page.locator("#icon-colour").scrollIntoViewIfNeeded();
  const at = await pixels(page);
  const box = await page.locator("#icon-colour").boundingBox();
  if (!box) throw new Error("not rendered");
  // A tick in a ring. Down the middle from the top edge, the ring is crossed in the first quarter
  // of the box. It is a little over a pixel thick, and which row of pixels it falls on depends on
  // where the engine puts the line of text, so the column is read and its greenest pixel taken.
  const middle = Math.round(box.x + box.width / 2);
  const column = Array.from({ length: Math.ceil(box.height / 4) + 1 }, (_, row) =>
    at(middle, Math.floor(box.y) + row),
  );
  const [red, green, blue] = column.reduce((ring, pixel) =>
    pixel[1] - pixel[0] > ring[1] - ring[0] ? pixel : ring,
  );
  expect(green).toBeGreaterThan(red + 40);
  expect(green).toBeGreaterThan(blue);
  const corner = at(Math.round(box.x + 1), Math.round(box.y + 1));
  expect(Math.min(...corner)).toBeGreaterThan(200);
});

test("every icon the component names has a shape in the stylesheet", async ({ page }) => {
  const icons = page.locator("#icon-all > .in-icon");
  expect(await icons.count()).toBeGreaterThanOrEqual(60);
  const missing = await icons.evaluateAll((all) =>
    all
      .filter((el) => !getComputedStyle(el).maskImage.includes("data:image/svg+xml"))
      .map((el) => el.getAttribute("data-name")),
  );
  expect(missing).toEqual([]);
});

test("an SVG of your own with the class takes the same box, and keeps its own strokes", async ({
  page,
}) => {
  const svg = page.locator("#icon-svg");
  const box = await svg.boundingBox();
  expect(box?.width).toBe(16);
  expect(box?.height).toBe(16);
  expect((await page.locator("#icon-svg-xl").boundingBox())?.width).toBe(24);
  // It is not painted through a mask, and what it says about fill is left alone.
  await expect(svg).toHaveCSS("mask-image", "none");
  await expect(svg).toHaveCSS("fill", "none");
});

test("tokens resize the icons", async ({ page }) => {
  await page.goto("/icon?css=" + encodeURIComponent("#icon { --in-icon-size: 40px; }"));
  expect((await page.locator("#icon").boundingBox())?.width).toBe(40);
  expect((await page.locator("#icon-md").boundingBox())?.width).toBe(16);
});
