// What must hold in every app, whatever built it: one import line brought the
// styles, and the server sent markup that works before any script runs. Each
// app's page has the same content.
import { expect, test } from "@playwright/test";

test.use({ javaScriptEnabled: false });

test("one import line brought the styles", async ({ page }) => {
  await page.goto("/");
  const button = page.getByRole("button", { name: "Delete project" });
  // From tokens.css and button.css, which nothing in the app imports by name.
  await expect(button).toHaveCSS("border-radius", "8px");
  await expect(button).toHaveCSS("min-block-size", "36px");
  // Every input on the page, the one in the NumberField too.
  const inputs = await page.locator(".in-input").all();
  expect(inputs.length).toBeGreaterThan(0);
  for (const input of inputs) await expect(input).toHaveCSS("min-block-size", "36px");
});

test("the dialog opens, is named, and its Cancel closes it", async ({ page }) => {
  await page.goto("/");
  const dialog = page.getByRole("dialog", { name: "Delete this project?" });
  await expect(dialog).toBeHidden();
  await page.getByRole("button", { name: "Delete project" }).click();
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(dialog).toBeHidden();
});

test("a confirm dialog asks its question, reads the line under it, and backs out", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Archive project" }).click();
  const confirm = page.getByRole("alertdialog", { name: "Archive this project?" });
  await expect(confirm).toBeVisible();
  await expect(confirm).toHaveAccessibleDescription("You can bring it back later.");
  await confirm.getByRole("button", { name: "Cancel" }).click();
  await expect(confirm).toBeHidden();
});

test("the menu opens next to its trigger", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Options" }).click();
  await expect(page.getByRole("link", { name: "Settings" })).toBeVisible();
});

test("the label and the hint are tied to the control, and the form submits", async ({ page }) => {
  await page.goto("/");
  const name = page.getByLabel("Name");
  await expect(name).toHaveAccessibleDescription("As it appears on your card.");
  await name.fill("Vlad");
  await page.getByLabel("Plan").selectOption("pro");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page).toHaveURL(/\/submitted\?name=Vlad&plan=pro&tags=html$/);
});

test("a select that takes several values opens, counts and submits each one", async ({ page }) => {
  await page.goto("/");
  // The Field's label and hint belong to the button, which is the control.
  const tags = page.getByRole("button", { name: "Tags" });
  await expect(tags).toHaveText("Choose tags");
  await expect(tags).toHaveAccessibleDescription("As many as you like.");
  const list = page.getByRole("group", { name: "Tags" });
  await expect(list).toBeHidden();
  await expect(page.locator(".in-multiselect-count")).toBeVisible();

  await tags.click();
  await expect(list).toBeVisible();
  await expect(list.getByLabel("HTML")).toBeChecked();
  await list.getByLabel("CSS").check();
  await list.getByLabel("JavaScript").check();
  await list.getByLabel("HTML").uncheck();
  await expect(list.locator("small")).toHaveText("Optional");
  await page.keyboard.press("Escape");
  await expect(list).toBeHidden();

  await page.getByLabel("Name").fill("Vlad");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page).toHaveURL(/\/submitted\?name=Vlad&plan=free&tags=css&tags=js$/);
});
