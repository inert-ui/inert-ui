// SvelteKit, rendered at build time and hydrated. Svelte is where the wiring
// goes through context, so this is where it is checked in a browser: that it
// follows a prop that changes, and that it finds a component that arrives later.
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

test("a trigger put in the place of another is wired too", async ({ page }) => {
  await page.goto("/");
  await hydrated(page);
  const dialog = page.getByRole("dialog", { name: "Swapped" });
  await expect(page.locator("#first")).toHaveAttribute("command", "show-modal");

  await page.locator("#swap").click();
  const second = page.locator("#second");
  await expect(second).toHaveAttribute("command", "show-modal");
  await second.click();
  await expect(dialog).toBeVisible();
});

test("a plain element as the trigger is handed its attributes", async ({ page }) => {
  await page.goto("/");
  const options = page.getByRole("button", { name: "Options" });
  await expect(options).toHaveAttribute("command", "toggle-popover");
  await options.click();
  await expect(page.getByRole("link", { name: "Settings" })).toBeVisible();
});
