// Solid 2 in start mode, rendered on the server and hydrated. Solid is where
// the wiring is done on the rendered nodes, so this is where it is checked in
// a browser: on what the server sent, and on what appears later.
import { expect, test } from "@playwright/test";
import { hydrated } from "./support.ts";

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

  await page.locator("#pass").click();
  await expect(name).not.toHaveAttribute("aria-invalid");
  await expect(name).toHaveAccessibleDescription("As it appears on your card.");
});

test("a closing form that appears later is wired too", async ({ page }) => {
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

test("a ref is the real dialog, so code can open it", async ({ page }) => {
  await page.goto("/");
  await hydrated(page);
  await page.locator("#by-code").click();
  const dialog = page.getByRole("dialog", { name: "Opened by code" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Close" }).click();
  await expect(dialog).toBeHidden();
});
