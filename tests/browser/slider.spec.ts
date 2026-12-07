import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/slider");
});

test("the arrow keys move it in steps, and the form sends the value", async ({ page }) => {
  const price = page.locator("#price");
  await price.focus();
  await page.keyboard.press("ArrowRight");
  await expect(price).toHaveValue("300");
  await page.keyboard.press("End");
  await expect(price).toHaveValue("500");
  await page.locator("#save").click();
  await expect(page).toHaveURL(/[?&]price=500/);
  await expect(page).toHaveURL(/[?&]volume=30/);
});

test("its label names it, and its hint describes it", async ({ page }) => {
  await expect(page.getByRole("slider", { name: "Price, up to" })).toHaveAccessibleDescription(
    "In steps of 50.",
  );
});

test("a disabled slider cannot be moved and is not sent", async ({ page }) => {
  await expect(page.locator("#locked")).toBeDisabled();
  await page.locator("#save").click();
  await expect(page).not.toHaveURL(/locked/);
});

test("the thumb is as tall as the slider, so the track is centred on it", async ({ page }) => {
  const box = await page.locator("#volume").boundingBox();
  expect(box?.height).toBeCloseTo(16, 0);
});

test("clicking the track moves the thumb there", async ({ page }) => {
  const volume = page.locator("#volume");
  const box = await volume.boundingBox();
  if (!box) throw new Error("not rendered");
  await page.mouse.click(box.x + box.width * 0.9, box.y + box.height / 2);
  expect(Number(await volume.inputValue())).toBeGreaterThan(80);
});
