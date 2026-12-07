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
