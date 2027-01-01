// Vite and Vue, rendered on the server and hydrated. Vue is where a value and
// its callback are one thing, `v-model`, so this is where that is checked in a
// browser: both ways, on a control, on a group and on what opens. The wiring
// is done on what a template hands over, so it is checked on what appears later.
import { expect, test } from "@playwright/test";
import { hydrated } from "./support.ts";

test("Vue marks the page hydrated", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
});

test("an error that appears later marks the control, and one that goes unmarks it", async ({
  page,
}) => {
  await page.goto("/");
  await hydrated(page);
  const name = page.getByLabel("Name");
  await expect(name).not.toHaveAttribute("aria-invalid");

  await page.locator("#fail").click();
  await expect(name).toHaveAttribute("aria-invalid", "true");
  await expect(name).toHaveAccessibleDescription("As it appears on your card. That name is taken.");
  // What was typed is still there: the field was patched, not made again.
  await expect(name).toHaveValue("x");

  await page.locator("#pass").click();
  await expect(name).not.toHaveAttribute("aria-invalid");
  await expect(name).toHaveAccessibleDescription("As it appears on your card.");
});

test("a closing form's Button that appears later is wired too", async ({ page }) => {
  await page.goto("/");
  await hydrated(page);
  await page.locator("#more").click();
  const dialog = page.getByRole("dialog", { name: "Delete this project?" });
  await page.getByRole("button", { name: "Delete project" }).click();
  const late = dialog.getByRole("button", { name: "Never mind" });
  await expect(late).toHaveAttribute("type", "submit");
  await late.click();
  await expect(dialog).toBeHidden();
});

test("v-model on a group goes both ways: a press writes the value, and the app can pick", async ({
  page,
}) => {
  await page.goto("/");
  await hydrated(page);
  await expect(page.getByText("First panel")).toBeVisible();
  // The app writes, and the radio with that value is the one ticked.
  await page.locator("#pick-two").click();
  await expect(page.locator("#tab")).toHaveText("two");
  await expect(page.getByText("Second panel")).toBeVisible();
  await expect(page.getByText("First panel")).toBeHidden();
  // A person presses, and the app hears.
  await page.getByText("One", { exact: true }).click();
  await expect(page.locator("#tab")).toHaveText("one");
  await expect(page.getByText("First panel")).toBeVisible();
});

test("v-model on a Select goes both ways, with options given as data", async ({ page }) => {
  await page.goto("/");
  const size = page.getByLabel("Size");
  // The server printed the chosen option as chosen, before any script ran.
  await expect(size).toHaveValue("m");
  await hydrated(page);
  await page.locator("#large").click();
  await expect(size).toHaveValue("l");
  await size.selectOption("s");
  await expect(page.locator("#size")).toHaveText("s");
});

test("a column that names a slot gets its cells from it, with the row", async ({ page }) => {
  await page.goto("/");
  const rows = page.locator(".in-table tbody tr");
  await expect(rows).toHaveCount(2);
  await expect(rows.nth(0).getByRole("rowheader")).toHaveText("Anna");
  await expect(rows.nth(0).locator(".in-badge")).toHaveText("Active");
  await expect(rows.nth(1).locator(".in-badge")).toHaveText("Paused");
});

test.describe("with scripting off", () => {
  test.use({ javaScriptEnabled: false });

  test("v-model is in the markup the server sent: the tab, the tags and the score", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.getByText("First panel")).toBeVisible();
    await expect(page.getByRole("slider", { name: "Stars" })).toHaveValue("4");
    await page.getByRole("button", { name: "Tags" }).click();
    await expect(page.getByRole("group", { name: "Tags" }).getByLabel("HTML")).toBeChecked();
  });
});
