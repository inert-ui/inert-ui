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
