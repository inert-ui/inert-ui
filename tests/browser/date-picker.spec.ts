import { expect, test } from "@playwright/test";
import { height } from "./support.ts";

test.beforeEach(async ({ page }) => {
  await page.goto("/date-picker");
});

test("a typed date is sent with the form as YYYY-MM-DD", async ({ page }) => {
  await page.locator("#start").fill("2026-12-01");
  await page.locator("#save").click();
  await expect(page).toHaveURL(/[?&]start=2026-12-01/);
  await expect(page).toHaveURL(/[?&]trip=2026-11-29/);
});

test("a required date stops the form until it is given", async ({ page }) => {
  await page.locator("#save").click();
  await expect(page).not.toHaveURL(/start=/);
  expect(
    await page.locator("#start").evaluate((i: HTMLInputElement) => i.validity.valueMissing),
  ).toBe(true);
});

test("a date outside min and max is rejected by the browser", async ({ page }) => {
  await page.locator("#trip").fill("2027-01-15");
  expect(
    await page.locator("#trip").evaluate((i: HTMLInputElement) => i.validity.rangeOverflow),
  ).toBe(true);
});

test("it has the height of an Input at every size", async ({ page }) => {
  expect(await height(page.locator("#start"))).toBeCloseTo(36, 0);
  expect(await height(page.getByLabel("Small"))).toBeCloseTo(28.8, 0);
  expect(await height(page.getByLabel("Large"))).toBeCloseTo(43.2, 0);
});

test("its label names it, and its hint describes it", async ({ page }) => {
  await expect(page.getByLabel("Trip")).toHaveAccessibleDescription("November or December.");
});
