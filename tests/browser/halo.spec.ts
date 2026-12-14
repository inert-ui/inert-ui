// Halo: a ring of light around what it wraps, read from that thing's own
// pixels. It is drawn by a blur and a mask, so these look at pixels.
//
// A screenshot shows a `backdrop-filter` in Chromium only, so the ring is read
// there. In the other engines its set-up is checked, and its look is for a
// person to judge on a screen.
import { expect, test, type Locator, type Page } from "@playwright/test";
import { pixels, showsBackdrop, withCss, type Rgb } from "./support.ts";

const unread =
  "a screenshot in this engine does not show a backdrop-filter, so the ring cannot be read; how it is set up is tested instead";

async function box(locator: Locator) {
  const found = await locator.boundingBox();
  if (!found) throw new Error("element is not rendered");
  return found;
}

/** What a Halo wraps as it is drawn: its box, and the colour at any point measured from its top left. */
async function look(page: Page, halo: Locator) {
  await halo.scrollIntoViewIfNeeded();
  const found = await box(halo);
  const at = await pixels(page);
  return { box: found, point: (x: number, y: number): Rgb => at(found.x + x, found.y + y) };
}

/** How red a colour is: far above zero beside a red thing, near zero on the page. */
const redness = ([red, green]: Rgb): number => red - green;

const after = (halo: Locator, property: string): Promise<string> =>
  halo.evaluate((el, p) => getComputedStyle(el, "::after").getPropertyValue(p), property);

test("a screenshot shows a backdrop-filter in Chromium, where the ring is read", async ({
  page,
  browserName,
}) => {
  test.skip(
    browserName !== "chromium",
    "only Chromium's screenshots have to show a backdrop-filter; the other engines are measured, and skip the ring where theirs do not",
  );
  expect(await showsBackdrop(page)).toBe(true);
});

test("the ring is set up the same in every engine", async ({ page }) => {
  await page.goto("/halo");
  const swatch = page.locator("#halo-swatch");
  // A blur of what is behind it, and more colour.
  expect(await after(swatch, "backdrop-filter")).toMatch(/^blur\(\d+px\) saturate\([\d.]+\)$/);
  // Its box is larger than the Halo by its reach, and padded by as much: the content box is the Halo's own.
  const [top, padding] = [await after(swatch, "top"), await after(swatch, "padding-top")];
  expect(Number.parseFloat(padding)).toBeGreaterThan(0);
  expect(Number.parseFloat(top)).toBe(-Number.parseFloat(padding));
  // The first mask is that content box, cut out of the two that fade the outer edge.
  expect(await after(swatch, "mask-clip")).toBe("content-box, border-box, border-box");
  expect(await after(swatch, "mask-composite")).toBe("exclude, intersect, add");
  // And the Halo is the root of what the ring reads.
  expect(await swatch.evaluate((el) => getComputedStyle(el).filter)).toBe("opacity(1)");
});

test("the ring is in the colour of what it wraps, and fades to the page", async ({ page }) => {
  test.skip(!(await showsBackdrop(page)), unread);
  await page.goto("/halo");
  const swatch = await look(page, page.locator("#halo-swatch"));
  const middle = swatch.box.height / 2;
  // Beside the red swatch the page is red. Past the ring's reach, 56px here, it is the page again.
  expect(redness(swatch.point(-6, middle))).toBeGreaterThan(60);
  expect(redness(swatch.point(-80, middle))).toBeLessThan(6);
});

test("what it wraps is not blurred: the ring has a hole of its shape", async ({ page }) => {
  test.skip(!(await showsBackdrop(page)), unread);
  await page.goto("/halo");
  const swatch = await look(page, page.locator("#halo-swatch"));
  // Just inside the edge the swatch is its own red, not a mix with the page.
  const [red, green] = swatch.point(2, swatch.box.height / 2);
  expect(red).toBeGreaterThan(200);
  expect(green).toBeLessThan(60);
  // Around a circle the hole is round: the corner of the box the circle sits in is in the ring.
  const avatar = await look(page, page.locator("#halo-avatar"));
  const [cornerRed, cornerGreen, cornerBlue] = avatar.point(1, 1);
  expect(cornerRed - cornerGreen).toBeGreaterThan(15);
  expect(cornerBlue - cornerGreen).toBeGreaterThan(15);
});

test("the ring is light over what is beside it, which stays sharp", async ({ page }) => {
  test.skip(!(await showsBackdrop(page)), unread);
  await page.goto("/halo");
  const swatch = await look(page, page.locator("#halo-beside"));
  const rule = await box(page.locator("#beside"));
  // A dark line two pixels wide, 12px from the swatch and well within the ring. Blurred, it would be gone.
  const [, green, blue] = swatch.point(
    rule.x + 1 - swatch.box.x,
    rule.y + rule.height / 2 - swatch.box.y,
  );
  expect(green).toBeLessThan(60);
  expect(blue).toBeLessThan(90);
  // And the ring is there: the page beside the line is red.
  expect(redness(swatch.point(swatch.box.width + 6, swatch.box.height / 2))).toBeGreaterThan(60);
});

test("it is the size of what it wraps, and takes no room for its ring", async ({ page }) => {
  await page.goto("/halo");
  // Around a picture or a button it is no larger than that.
  for (const [halo, inside] of [
    ["#halo-picture", "#halo-picture > svg"],
    ["#halo-button", "#halo-button > button"],
    ["#halo-avatar", "#halo-avatar > span"],
  ] as const) {
    const [outer, inner] = [await box(page.locator(halo)), await box(page.locator(inside))];
    expect(Math.abs(outer.width - inner.width), halo).toBeLessThan(1);
    expect(Math.abs(outer.height - inner.height), halo).toBeLessThan(1);
  }
  // Around a block it is a block: as wide as its place, and the block fills it.
  const [block, inside] = [
    await box(page.locator("#halo-block")),
    await box(page.locator("#halo-block > div")),
  ];
  expect(block.width).toBeGreaterThan(400);
  expect(Math.abs(block.width - inside.width)).toBeLessThan(1);
  // The ring is drawn outside the box and is not something to point at.
  expect(await after(page.locator("#halo-button"), "pointer-events")).toBe("none");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1000);
});

test("--in-halo-blur sets how far the ring reaches", async ({ page }) => {
  test.skip(!(await showsBackdrop(page)), unread);
  await page.goto("/halo");
  const wide = await look(page, page.locator("#halo-swatch"));
  expect(redness(wide.point(-20, wide.box.height / 2))).toBeGreaterThan(15);
  // A blur of 4px reaches 8px, so 20px out is the page.
  await page.goto(withCss("halo", ".in-halo { --in-halo-blur: var(--in-space); }"));
  const narrow = await look(page, page.locator("#halo-swatch"));
  expect(redness(narrow.point(-20, narrow.box.height / 2))).toBeLessThan(6);
  expect(redness(narrow.point(-2, narrow.box.height / 2))).toBeGreaterThan(15);
});

test.describe("in forced colours", () => {
  test.use({ contextOptions: { reducedMotion: "reduce", forcedColors: "active" } });

  test("the ring is not drawn", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "forced colours can only be emulated in Chromium");
    await page.goto("/halo");
    expect(await after(page.locator("#halo-swatch"), "display")).toBe("none");
  });
});
