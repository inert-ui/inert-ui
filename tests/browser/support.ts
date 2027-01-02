import zlib from "node:zlib";
import type { Locator, Page } from "@playwright/test";

/** Rendered height in CSS pixels, to a hundredth. */
export async function height(locator: Locator): Promise<number> {
  const box = await locator.boundingBox();
  if (!box) throw new Error("element is not rendered");
  return Math.round(box.height * 100) / 100;
}

/** A computed style, read once. Prefer `expect(locator).toHaveCSS()`, which waits. */
export function style(locator: Locator, property: string): Promise<string> {
  return locator.evaluate((el, p) => getComputedStyle(el).getPropertyValue(p), property);
}

/**
 * Whether this engine can style the select's picker. Where it cannot, the
 * select must still work as the native control, and the tests check that instead.
 */
export function stylesPicker(page: Page): Promise<boolean> {
  return page.evaluate(() => CSS.supports("appearance: base-select"));
}

/**
 * Whether this engine reads an attribute as a number: typed `attr()`. Where
 * it does not, a Grid knows the counts that have a selector, and takes any
 * other from `--in-grid-cols`. The tests check that instead.
 */
export function readsCounts(page: Page): Promise<boolean> {
  return page.evaluate(() => CSS.supports("inline-size", "attr(data-cols type(<length>))"));
}

/** A fixture with a consumer's stylesheet loaded after the library's. */
export const withCss = (fixture: string, css: string): string =>
  `/${fixture}?css=${encodeURIComponent(css)}`;

/**
 * Focuses an element the way the keyboard would, so `:focus-visible` applies.
 * Tabbing to it from the top of the page would depend on what the page shell
 * happens to contain.
 */
export async function keyboardFocus(page: Page, locator: Locator): Promise<void> {
  await page.keyboard.press("Tab");
  await locator.focus();
}

/**
 * Presses a point of the page as a person does, at the middle of an element
 * or a little off it, and lets the browser decide what is there. `click()`
 * waits until nothing else answers at that point, which is the very thing a
 * stretched control is for, so it would wait for ever.
 */
export async function press(
  page: Page,
  locator: Locator,
  off: { x?: number; y?: number } = {},
): Promise<void> {
  await locator.scrollIntoViewIfNeeded();
  const box = await locator.boundingBox();
  if (!box) throw new Error("element is not rendered");
  await page.mouse.click(
    box.x + box.width / 2 + (off.x ?? 0),
    box.y + box.height / 2 + (off.y ?? 0),
  );
}

/** Whether a checkbox, a radio or a switch is on, read from the element. */
export const isChecked = (locator: Locator): Promise<boolean> =>
  locator.evaluate((el) => (el as HTMLInputElement).checked);

/**
 * Whether a row of a table is somewhere to measure from, so that a mark can be
 * laid under all of it. The stylesheet asks the same question in the same
 * words: see the note on Safari in css/table.css.
 */
export function stretchesRows(page: Page): Promise<boolean> {
  return page.evaluate(() => CSS.supports("(appearance: base-select) or (-moz-appearance: none)"));
}

/** Red, green and blue, each 0 to 255. */
export type Rgb = [red: number, green: number, blue: number];

/**
 * Whether a screenshot in this engine shows a `backdrop-filter` at all. It is
 * measured: a red page under a sheet that inverts what is behind it.
 *
 * Chromium's does. Firefox takes a screenshot along a path that draws none
 * (Mozilla's bug 1657997), and Playwright's WebKit build drew none on
 * 14 Dec 2026. That says nothing about what either shows on a screen.
 */
export async function showsBackdrop(page: Page): Promise<boolean> {
  const sheet = await page.context().newPage();
  await sheet.setContent(
    '<body style="margin:0;background:#e11d48"><div style="position:fixed;inset:0;backdrop-filter:invert(1)"></div>',
  );
  const [red, green] = (await pixels(sheet))(20, 20);
  await sheet.close();
  return green > red;
}

/**
 * The page as it is drawn, for what CSS paints and no computed style can
 * tell: a blur, a mask. It returns a reader of the colour at a point of the
 * viewport, so scroll what is looked at into view first.
 *
 * It is one screenshot of the whole viewport. A screenshot clipped to a small
 * area does not draw a `backdrop-filter` in Chrome: the pixels the blur would
 * read are outside the clip.
 */
export async function pixels(page: Page): Promise<(x: number, y: number) => Rgb> {
  const png = await page.screenshot();
  // A PNG is eight bytes, then chunks: a length, a name, the data, a checksum.
  // IHDR says how a pixel is stored, and the IDAT chunks hold the rows, deflated.
  const data: Buffer[] = [];
  let [width, height, depth, type, interlace] = [0, 0, 0, 0, 0];
  for (let at = 8; at < png.length;) {
    const length = png.readUInt32BE(at);
    const name = png.toString("latin1", at + 4, at + 8);
    const chunk = png.subarray(at + 8, at + 8 + length);
    if (name === "IHDR") {
      width = chunk.readUInt32BE(0);
      height = chunk.readUInt32BE(4);
      [depth = 0, type = 0, , , interlace = 0] = chunk.subarray(8);
    }
    if (name === "IDAT") data.push(chunk);
    at += 12 + length;
  }
  // Eight bits a channel, as red, green, blue and perhaps alpha, row after row.
  if (depth !== 8 || (type !== 2 && type !== 6) || interlace !== 0) {
    throw new Error(`a screenshot in a form this cannot read: depth ${depth}, colour type ${type}`);
  }
  const channels = type === 6 ? 4 : 3;
  const stride = width * channels;
  const packed = zlib.inflateSync(Buffer.concat(data));
  const image = Buffer.alloc(stride * height);
  // Each row starts with a byte that says how it was filtered: from the pixel
  // to the left, the one above, both, or neither.
  for (let row = 0; row < height; row++) {
    const filter = packed[row * (stride + 1)] ?? 0;
    for (let i = 0; i < stride; i++) {
      const value = packed[row * (stride + 1) + 1 + i] ?? 0;
      const left = i >= channels ? (image[row * stride + i - channels] ?? 0) : 0;
      const up = row > 0 ? (image[(row - 1) * stride + i] ?? 0) : 0;
      const corner = row > 0 && i >= channels ? (image[(row - 1) * stride + i - channels] ?? 0) : 0;
      let from = 0;
      if (filter === 1) from = left;
      else if (filter === 2) from = up;
      else if (filter === 3) from = (left + up) >> 1;
      else if (filter === 4) {
        // Paeth: whichever of the three is nearest to left + up - corner.
        const guess = left + up - corner;
        const [toLeft, toUp, toCorner] = [
          Math.abs(guess - left),
          Math.abs(guess - up),
          Math.abs(guess - corner),
        ];
        from = toLeft <= toUp && toLeft <= toCorner ? left : toUp <= toCorner ? up : corner;
      }
      image[row * stride + i] = (value + from) & 255;
    }
  }
  // A screen with more than one pixel to a CSS pixel gives a larger picture.
  const scale = width / (page.viewportSize()?.width ?? width);
  return (x, y) => {
    const at = Math.round(y * scale) * stride + Math.round(x * scale) * channels;
    return [image[at] ?? 0, image[at + 1] ?? 0, image[at + 2] ?? 0];
  };
}
