// The optional script: commands for what HTML cannot do yet. These are the
// only browser tests that run with scripting on. The fixture holds no script,
// as no fixture does: the test loads the module the package ships.
import fs from "node:fs";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { root } from "../../scripts/paths.ts";

const source = fs.readFileSync(path.join(root, "generator", "runtime", "commands.js"), "utf8");

test.use({ javaScriptEnabled: true });

/** Whether this engine tells an element about a command of the page's own. */
const hasCommands = (page: Page): Promise<boolean> =>
  page.evaluate(() => "command" in HTMLButtonElement.prototype);

async function start(page: Page): Promise<void> {
  await page.goto("/commands");
  await page.addScriptTag({ type: "module", content: `${source}\nlisten();` });
}

test.beforeEach(async ({ page }) => {
  await start(page);
  test.skip(!(await hasCommands(page)), "no invoker commands in this engine");
});

test("--in-show shows a toast that was in the page, closed, and its own button closes it", async ({
  page,
}) => {
  const toast = page.locator("#command-toast");
  await expect(toast).toBeHidden();
  await page.locator("#show-toast").click();
  await expect(toast).toBeVisible();
  expect(await toast.evaluate((el) => el.matches(":modal"))).toBe(false);
  await toast.getByRole("button", { name: "Dismiss" }).click();
  await expect(toast).toBeHidden();
  // And again: nothing was used up.
  await page.locator("#show-toast").click();
  await expect(toast).toBeVisible();
});

test("--in-reveal shows a password and hides it again, and the button says which", async ({
  page,
}) => {
  const secret = page.locator("#secret");
  const button = page.locator("#reveal");
  await button.click();
  await expect(secret).toHaveAttribute("type", "text");
  await expect(button).toHaveAttribute("aria-pressed", "true");
  await button.click();
  await expect(secret).toHaveAttribute("type", "password");
  await expect(button).toHaveAttribute("aria-pressed", "false");
});

test("--in-step-up and --in-step-down move a number within its limits, and say it changed", async ({
  page,
}) => {
  const seats = page.locator("#seats");
  await seats.evaluate((el) => {
    el.addEventListener("change", () => el.setAttribute("data-heard", "change"));
  });
  await page.locator("#step-up").click();
  await expect(seats).toHaveValue("4");
  await expect(seats).toHaveAttribute("data-heard", "change");
  for (let i = 0; i < 5; i++) await page.locator("#step-down").click();
  await expect(seats).toHaveValue("1");
});

test("--in-clear empties a field and puts the caret in it", async ({ page }) => {
  await page.locator("#clear").click();
  await expect(page.locator("#search")).toHaveValue("");
  await expect(page.locator("#search")).toBeFocused();
});

test("--in-copy copies a control's value, and the button says so for a moment", async ({
  page,
  context,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "clipboard permissions are Chromium's to grant here");
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.locator("#copy").click();
  await expect(page.locator("#copy")).toHaveAttribute("data-copied", "");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    "https://inertui.dev/join/8f2a",
  );
});

test("a command of your own is one function", async ({ page }) => {
  await page.addScriptTag({
    type: "module",
    content: `${source}\ncommands["--rename"] = (target) => { target.value = "renamed"; };\nlisten();`,
  });
  await page.locator("#clear").evaluate((button) => button.setAttribute("command", "--rename"));
  await page.locator("#clear").click();
  await expect(page.locator("#search")).toHaveValue("renamed");
});

test.describe("without the script", () => {
  test.use({ javaScriptEnabled: false });

  test("the page still loads and reads, and the buttons do nothing", async ({ page }) => {
    await page.goto("/commands");
    await page.locator("#reveal").click();
    await expect(page.locator("#secret")).toHaveAttribute("type", "password");
    await expect(page.locator("#command-toast")).toBeHidden();
    await expect(page.locator("#seats")).toHaveValue("3");
  });
});

test("a number field's buttons step its input, and each is named for a screen reader", async ({
  page,
}) => {
  await page.goto("/fields");
  await page.addScriptTag({ type: "module", content: `${source}\nlisten();` });
  const seats = page.getByLabel("Seats", { exact: true });
  const more = page.getByRole("button", { name: "One seat more" });
  const fewer = page.getByRole("button", { name: "One seat fewer" });
  // With scripting on the buttons are offered, each as tall as the input and joined to it.
  await expect(more).toBeVisible();
  const [input, button] = await Promise.all([seats.boundingBox(), more.boundingBox()]);
  expect(button?.height).toBe(input?.height);
  expect(Math.abs((input?.x ?? 0) + (input?.width ?? 0) - (button?.x ?? 0))).toBeLessThanOrEqual(1);
  await more.click();
  await expect(seats).toHaveValue("3");
  await fewer.click();
  await fewer.click();
  await expect(seats).toHaveValue("1");
  // `min` is the input's own, and the command keeps to it.
  await fewer.click();
  await expect(seats).toHaveValue("1");
  await page.locator("#save-seats").click();
  await expect(page).toHaveURL(/[?&]seats=1(&|$)/);
});
