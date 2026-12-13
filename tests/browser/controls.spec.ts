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
});
