// The one-height guarantee: single-line controls line up at every size.
import { expect, test } from "@playwright/test";
import { height } from "./support.ts";

const sizes = [
  ["sm", 28.8],
  ["md", 36],
  ["lg", 43.2],
] as const;

for (const [size, expected] of sizes) {
  test(`button, link, input and select share one height at ${size}`, async ({ page }) => {
    await page.goto("/controls");
    const controls = await page.locator(`#size-${size} > *`).all();
    const heights = await Promise.all(controls.map(height));
    expect(heights).toHaveLength(4);
    expect(new Set(heights).size, `heights: ${heights.join(", ")}`).toBe(1);
    expect(heights[0]).toBeCloseTo(expected, 1);
  });
}

test("no script runs on a fixture page", async ({ page }) => {
  await page.goto("/controls");
  await expect(page.locator("script")).toHaveCount(0);
});

test.describe("on a touch screen", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 780 } });

  test("a field's text is 16px or more, so iOS does not zoom on focus", async ({
    page,
    browserName,
  }) => {
    test.skip(browserName === "firefox", "Playwright cannot make Firefox a touch device");
    await page.goto("/controls");
    expect(await page.evaluate(() => matchMedia("(pointer: coarse)").matches)).toBe(true);
    const sizes = await page
      .locator(".in-input, .in-select")
      .evaluateAll((fields) => fields.map((field) => parseFloat(getComputedStyle(field).fontSize)));
    expect(sizes.length).toBeGreaterThan(0);
    expect(Math.min(...sizes)).toBeGreaterThanOrEqual(16);
  });

  test("nothing a finger presses is smaller than it needs", async ({ page, browserName }) => {
    test.skip(browserName === "firefox", "Playwright cannot make Firefox a touch device");
    // A button that holds one icon is as wide as it is tall.
    await page.goto("/button");
    const icon = await page.locator("#icon-only").boundingBox();
    expect(icon?.width).toBeGreaterThanOrEqual(44);
    expect(icon?.height).toBeGreaterThanOrEqual(44);
    // The cross of a toast, which is drawn no larger and makes its toast no taller.
    await page.goto("/toast");
    const cross = await page.locator("#toast-plain .in-toast-close").boundingBox();
    expect(cross?.width).toBe(44);
    expect(cross?.height).toBe(44);
    const [toast, title] = await Promise.all([
      page.locator("#toast-plain").boundingBox(),
      page.locator("#toast-plain .in-toast-title").boundingBox(),
    ]);
    expect((toast?.height ?? 0) - (title?.height ?? 0)).toBeLessThan(44);
    // The cross of a dialog.
    await page.goto("/dialog");
    await page.locator("#open-edit").click();
    const close = await page.locator("#edit .in-dialog-close").boundingBox();
    expect(close?.width).toBe(44);
    expect(close?.height).toBe(44);
    // A page of a breadcrumb answers above and below its word.
    await page.goto("/breadcrumb");
    const link = page.locator("#trail a").first();
    const word = await link.boundingBox();
    if (!word) throw new Error("not rendered");
    for (const y of [word.y - 9, word.y + word.height + 9]) {
      const own = await link.evaluate(
        (el, point) => document.elementFromPoint(point.x, point.y) === el,
        { x: word.x + word.width / 2, y },
      );
      expect(own, `a press at ${y}`).toBe(true);
    }
  });
});
