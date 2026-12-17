import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/confirm-dialog");
});

test("it opens as a modal that asks a question, and reads the line under it", async ({ page }) => {
  await page.locator("#open-remove").click();
  const dialog = page.getByRole("alertdialog", { name: "Delete this project?" });
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveAccessibleDescription("This can't be undone.");
  expect(await dialog.evaluate((el) => el.matches(":modal"))).toBe(true);
});

test("Cancel closes it and nothing is sent", async ({ page }) => {
  await page.locator("#open-remove").click();
  const dialog = page.locator("#remove");
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL(/\/confirm-dialog$/);
  await expect(page.locator("#open-remove")).toBeFocused();
});

test("with somewhere to send it, confirming sends the form there", async ({ page }) => {
  await page.locator("#open-remove").click();
  const sent = page.waitForRequest((request) => request.method() === "POST");
  await page.locator("#remove").getByRole("button", { name: "Delete" }).click();
  expect((await sent).url()).toContain("/confirm-dialog?removed=1");
});

test("with nowhere to send it, confirming closes the dialog", async ({ page }) => {
  await page.locator("#open-archive").click();
  const dialog = page.locator("#archive");
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Archive" }).click();
  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL(/\/confirm-dialog$/);
});

test("the two buttons sit at the end, the one that goes ahead last", async ({ page }) => {
  await page.locator("#open-remove").click();
  const dialog = page.locator("#remove");
  const cancel = await dialog.getByRole("button", { name: "Cancel" }).boundingBox();
  const confirm = await dialog.getByRole("button", { name: "Delete" }).boundingBox();
  expect(cancel && confirm && cancel.x < confirm.x && cancel.y === confirm.y).toBe(true);
});

test("a click outside does not close it: it wants an answer", async ({ page }) => {
  await page.locator("#open-remove").click();
  await page.mouse.click(8, 8);
  await expect(page.locator("#remove")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#remove")).toBeHidden();
});
