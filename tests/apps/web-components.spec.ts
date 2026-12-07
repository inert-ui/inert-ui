// inert-ui inside a shadow root: a plain custom element on a page that loads
// the library, and a Lit element on a page that does not.
import { expect, test } from "@playwright/test";
import { watch } from "./support.ts";

const GREEN = "rgb(0, 128, 0)";

test.describe("on a page that loads inert-ui", () => {
  test("the rules are adopted, and the page's variables and theme reach inside", async ({
    page,
  }) => {
    const problems = watch(page);
    await page.goto("/");
    const primary = page.getByRole("button", { name: "Edit profile" });
    await expect(primary, "the page set --in-accent on :root").toHaveCSS("background-color", GREEN);
    expect((await primary.boundingBox())?.height, "--in-control, inherited").toBe(36);
    await expect(page.getByRole("switch")).toHaveCSS("appearance", "none");
    expect(problems).toEqual([]);
  });

  test("a dialog opens from its button inside the shadow root, and closes", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Edit profile" }).click();
    const dialog = page.getByRole("dialog", { name: "Edit profile" });
    await expect(dialog).toBeVisible();
    expect(await dialog.evaluate((el) => el.matches(":modal"))).toBe(true);
    await expect(page.getByLabel("Display name"), "the label finds its field").toBeFocused();

    await dialog.getByRole("button", { name: "Close" }).click();
    await expect(dialog).toBeHidden();

    await page.getByRole("button", { name: "Edit profile" }).click();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });

  test("a menu opens beside its button", async ({ page }) => {
    await page.goto("/");
    const button = page.getByRole("button", { name: "Options" });
    await button.click();
    const item = page.getByRole("link", { name: "Settings" });
    await expect(item).toBeVisible();
    if (await page.evaluate(() => CSS.supports("anchor-name: --a"))) {
      const [from, to] = await Promise.all([button.boundingBox(), item.boundingBox()]);
      if (!from || !to) throw new Error("not rendered");
      expect(Math.abs(to.y - (from.y + from.height)), "just under the button").toBeLessThan(24);
      expect(Math.abs(to.x - from.x), "and in line with it").toBeLessThan(24);
    }
  });

  test("the select takes the library's look where the browser allows", async ({ page }) => {
    await page.goto("/");
    const select = page.getByLabel("Plan");
    expect((await select.boundingBox())?.height).toBe(36);
    await select.selectOption("pro");
    await expect(select).toHaveValue("pro");
  });
});

test.describe("on a page that does not", () => {
  test("a Lit element brings the rules and the variables, and nothing leaks out", async ({
    page,
  }) => {
    const problems = watch(page);
    await page.goto("/alone");
    const button = page.locator("#plain").getByRole("button", { name: "Say hi" });
    const colour = await button.evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(colour, "the default accent, from :host").not.toBe("rgba(0, 0, 0, 0)");
    expect(colour).not.toBe(GREEN);
    expect((await button.boundingBox())?.height).toBe(36);
    expect(
      await page.evaluate(() =>
        getComputedStyle(document.documentElement).getPropertyValue("--in-accent"),
      ),
      "the page itself has no variables",
    ).toBe("");
    expect(problems).toEqual([]);
  });

  test("a variable set on the element from outside themes it", async ({ page }) => {
    await page.goto("/alone");
    await expect(page.locator("#themed").getByRole("button", { name: "Say hi" })).toHaveCSS(
      "background-color",
      GREEN,
    );
  });

  test("its dialog opens and closes", async ({ page }) => {
    await page.goto("/alone");
    const widget = page.locator("#plain");
    await widget.getByRole("button", { name: "Say hi" }).click();
    const dialog = widget.getByRole("dialog", { name: "Hi!" });
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "Close" }).click();
    await expect(dialog).toBeHidden();
  });
});
