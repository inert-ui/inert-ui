// Astro, built to static pages.
import { expect, test } from "@playwright/test";

test("the page loads no script at all", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("script")).toHaveCount(0);
});

test("the select is styled where the browser can, with its closed control filled in", async ({
  page,
}) => {
  await page.goto("/");
  const select = page.getByLabel("Plan");
  await expect(select.locator("> button > selectedcontent")).toHaveCount(1);
  if (await page.evaluate(() => CSS.supports("appearance: base-select"))) {
    await expect(select.locator("selectedcontent")).toHaveText("Free");
  }
});

test("a confirm dialog with somewhere to send it sends the form there", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Archive project" }).click();
  const confirm = page.getByRole("alertdialog", { name: "Archive this project?" });
  await confirm.getByRole("button", { name: "Archive", exact: true }).click();
  await expect(page).toHaveURL(/\/submitted\/?\??$/);
});

// `inOpen` is the one prop that needs script, and in Astro it is read once.

test("inOpen opens the dialog as a modal when the page loads", async ({ page }) => {
  await page.goto("/welcome");
  const welcome = page.getByRole("dialog", { name: "Welcome" });
  await expect(welcome).toBeVisible();
  expect(await welcome.evaluate((dialog) => dialog.matches(":modal"))).toBe(true);
  // Only what was marked is opened.
  await expect(page.locator("dialog[open]")).toHaveCount(1);

  await welcome.getByRole("button", { name: "Start" }).click();
  await expect(welcome).toBeHidden();
  // The dialog that was told to stay closed still opens from its trigger.
  await page.getByRole("button", { name: "Open later" }).click();
  await expect(page.getByRole("dialog", { name: "Later" })).toBeVisible();
});

test("the script behind inOpen is on that page alone, and it is a few hundred bytes", async ({
  page,
}) => {
  // Everything the page runs: Astro may print the script in the page, or
  // link to it and to what it imports.
  const loaded: Promise<string>[] = [];
  page.on("response", (response) => {
    if (response.url().endsWith(".js")) loaded.push(response.text());
  });
  await page.goto("/welcome");
  await expect(page.getByRole("dialog", { name: "Welcome" })).toBeVisible();
  await expect(page.locator("script")).toHaveCount(1);
  const inline = (await page.locator("script").textContent()) ?? "";
  const source = [inline, ...(await Promise.all(loaded))].join("\n");
  expect(source).toContain("showModal");
  expect(source.length).toBeLessThan(600);
});

test.describe("with scripting off", () => {
  test.use({ javaScriptEnabled: false });

  test("inOpen does nothing: the dialog stays closed, and its mark is all that was printed", async ({
    page,
  }) => {
    await page.goto("/welcome");
    await expect(page.locator("dialog[open]")).toHaveCount(0);
    await expect(page.locator("dialog[data-open]")).toHaveCount(1);
  });
});
