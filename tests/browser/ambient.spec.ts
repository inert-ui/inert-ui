// Ambient: a surface lit from one corner. The light is drawn by a blur and a
// mask, which no computed style describes, so most of these look at pixels.
import { expect, test, type Locator, type Page } from "@playwright/test";
import { pixels, withCss, type Rgb } from "./support.ts";

/**
 * A surface as it is drawn: the colour a little inside each corner, and at any
 * point measured from its top left.
 */
async function look(page: Page, surface: Locator) {
  await surface.scrollIntoViewIfNeeded();
  const box = await surface.boundingBox();
  if (!box) throw new Error("the surface is not rendered");
  const at = await pixels(page);
  const point = (x: number, y: number): Rgb => at(box.x + x, box.y + y);
  return {
    box,
    point,
    "top-left": point(6, 6),
    "top-right": point(box.width - 6, 6),
    "bottom-left": point(6, box.height - 6),
    "bottom-right": point(box.width - 6, box.height - 6),
  };
}

/** How red a colour is: far above zero in red light, near zero on a white or grey surface. */
const redness = ([red, green]: Rgb): number => red - green;

// Light at full strength in one known colour, so that where it falls can be told from where it does not.
const red = ".in-ambient { --in-ambient-strength: 1; --in-ambient-color: #e11d48; }";

const before = (surface: Locator, property: string): Promise<string> =>
  surface.evaluate((el, p) => getComputedStyle(el, "::before").getPropertyValue(p), property);

test("the light is at the corner it leaves and gone by the corner it goes to", async ({ page }) => {
  await page.goto(withCss("ambient", red));
  for (const [id, from, to] of [
    ["#to-bottom-end", "top-left", "bottom-right"],
    ["#to-bottom-start", "top-right", "bottom-left"],
    ["#to-top-end", "bottom-left", "top-right"],
    ["#to-top-start", "bottom-right", "top-left"],
  ] as const) {
    const surface = await look(page, page.locator(id));
    expect(redness(surface[from]), `${id}, where it leaves`).toBeGreaterThan(60);
    expect(redness(surface[to]), `${id}, where it goes`).toBeLessThan(8);
  }
});

test("with no data-to it leaves the first corner, which is the other side from right to left", async ({
  page,
}) => {
  await page.goto(withCss("ambient", red));
  const plain = await look(page, page.locator("#ambient-spot"));
  expect(redness(plain["top-left"])).toBeGreaterThan(60);
  expect(redness(plain["top-right"])).toBeLessThan(8);
  const rtl = await look(page, page.locator("#ambient-rtl"));
  expect(redness(rtl["top-right"])).toBeGreaterThan(60);
  expect(redness(rtl["top-left"])).toBeLessThan(8);
});

test("it takes its colours from a picture, from one colour, or from the accent", async ({
  page,
}) => {
  await page.goto(withCss("ambient", ".in-ambient { --in-ambient-strength: 1; }"));
  // The picture is oranges and browns, the colour a sea blue, and the accent an indigo.
  const [pictureRed, , pictureBlue] = (await look(page, page.locator("#ambient")))["top-left"];
  expect(pictureRed - pictureBlue).toBeGreaterThan(40);
  const [colourRed, , colourBlue] = (await look(page, page.locator("#ambient-color")))["top-left"];
  expect(colourBlue - colourRed).toBeGreaterThan(40);
  const [accentRed, accentGreen, accentBlue] = (await look(page, page.locator("#ambient-plain")))[
    "top-left"
  ];
  expect(accentBlue - accentGreen).toBeGreaterThan(40);
  expect(accentBlue).toBeGreaterThan(accentRed);
});

test("each shape is a mask of its own", async ({ page }) => {
  await page.goto(withCss("ambient", red));
  expect(await before(page.locator("#ambient-cone"), "mask-image")).toMatch(/^conic-gradient/);
  expect(await before(page.locator("#ambient-spot"), "mask-image")).toMatch(/^radial-gradient/);
  expect(await before(page.locator("#ambient-beam"), "mask-image")).toMatch(
    /^linear-gradient.+linear-gradient/,
  );
  expect(await before(page.locator("#ambient-wash"), "mask-image")).toMatch(/^linear-gradient/);
  // A wash reaches the two corners beside the one it leaves, and a cone does not.
  expect(redness((await look(page, page.locator("#ambient-wash")))["top-right"])).toBeGreaterThan(
    15,
  );
  expect(redness((await look(page, page.locator("#ambient-cone")))["top-right"])).toBeLessThan(8);
  // A beam is strong where it leaves, and leaves the corners beside that one dark.
  const beam = await look(page, page.locator("#ambient-beam"));
  expect(redness(beam["top-left"])).toBeGreaterThan(60);
  expect(redness(beam["bottom-left"])).toBeLessThan(8);
});

test("--in-ambient-at moves the centre of the light", async ({ page }) => {
  await page.goto(withCss("ambient", red));
  const surface = await look(page, page.locator("#ambient-at"));
  // Above the text, half way across: lit. The first corner, where it would have left: not.
  expect(redness(surface.point(surface.box.width / 2, 8))).toBeGreaterThan(10);
  expect(redness(surface["top-left"])).toBeLessThan(8);
});

test("a surface inside a lit surface starts again from its own first corner", async ({ page }) => {
  await page.goto(withCss("ambient", red));
  expect(
    redness((await look(page, page.locator("#ambient-outer")))["bottom-right"]),
  ).toBeGreaterThan(60);
  const inner = await look(page, page.locator("#ambient-inner"));
  expect(redness(inner["top-left"])).toBeGreaterThan(60);
  expect(redness(inner["bottom-right"])).toBeLessThan(8);
});

test("--in-ambient-strength of nothing leaves the surface as it was", async ({ page }) => {
  await page.goto(
    withCss("ambient", ".in-ambient { --in-ambient-strength: 0; --in-ambient-color: #e11d48; }"),
  );
  expect(redness((await look(page, page.locator("#ambient-spot")))["top-left"])).toBeLessThan(8);
});

test("what the surface holds is in front of the light and still works", async ({ page }) => {
  await page.goto("/ambient");
  const follow = page.getByRole("checkbox", { name: "Follow" });
  await follow.check();
  expect(await follow.evaluate((el: HTMLInputElement) => el.checked)).toBe(true);
  // The light is not something to point at.
  expect(await before(page.locator("#ambient"), "pointer-events")).toBe("none");
});

test("it drifts, and stands still under reduced motion or with data-motion=still", async ({
  page,
}) => {
  await page.goto("/ambient");
  // These tests run with reduced motion.
  expect(await before(page.locator("#ambient"), "animation-name")).toBe("none");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  expect(await before(page.locator("#ambient"), "animation-name")).toBe(
    "in-ambient-reach, in-ambient-breathe",
  );
  expect(await before(page.locator("#ambient-still"), "animation-name")).toBe("none");
});

test.describe("in forced colours", () => {
  test.use({ contextOptions: { reducedMotion: "reduce", forcedColors: "active" } });

  test("the light is not drawn", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "forced colours can only be emulated in Chromium");
    await page.goto("/ambient");
    expect(await before(page.locator("#ambient"), "display")).toBe("none");
  });
});
