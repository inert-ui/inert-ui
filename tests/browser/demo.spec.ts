// The demo page: every component together, used as a person would.
import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/demo");
});

test("there is no script on the page", async ({ page }) => {
  await expect(page.locator("script")).toHaveCount(0);
});

test("add a subscriber: open, fill in, submit", async ({ page }) => {
  await page.locator("#demo-add").click();
  const dialog = page.locator("#demo-new");
  await expect(dialog).toBeVisible();

  // The browser refuses an empty form and the messages appear.
  await page.locator("#demo-save").click();
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText("Enter a name.")).toBeVisible();

  await dialog.getByLabel("Name").fill("Ewa Lewandowska");
  await dialog.getByLabel("Email").fill("ewa@example.com");
  await dialog.getByText("Pro", { exact: true }).click();
  await dialog.getByText("They agreed to receive messages").click();
  await page.locator("#demo-save").click();
  await page.waitForURL(/name=/);
  const query = new URL(page.url()).searchParams;
  expect(Object.fromEntries(query)).toEqual({
    name: "Ewa Lewandowska",
    email: "ewa@example.com",
    plan: "pro",
    consent: "on",
  });
});

test("a menu item opens a second dialog, and Cancel closes it", async ({ page }) => {
  await page.locator("#demo-options").click();
  await page.locator("#demo-menu").getByText("Remove everyone").click();
  const confirm = page.locator("#demo-clear");
  await expect(confirm).toBeVisible();
  await confirm.getByText("Cancel").click();
  await expect(confirm).toBeHidden();
});

test("the filters submit with the ticked rows", async ({ page }) => {
  await page.getByLabel("Search by name").fill("anna");
  await page.getByRole("button", { name: "Filter" }).click();
  await page.waitForURL(/q=anna/);
  const query = new URL(page.url()).searchParams;
  expect(query.get("active")).toBe("1");
  expect(query.getAll("ids")).toEqual(["812"]);
});
