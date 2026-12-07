import { expect, test } from "@playwright/test";
import { keyboardFocus, stylesPicker } from "./support.ts";

test.beforeEach(async ({ page }) => {
  await page.goto("/select");
});

const submitted = async (page: import("@playwright/test").Page) => {
  await page.locator("#submit").click();
  await page.waitForURL(/\?/);
  return new URL(page.url()).searchParams;
};

test("choosing an option submits its value", async ({ page }) => {
  if (await stylesPicker(page)) {
    await page.locator("#plan").click();
    await page.locator('#plan option[value="pro"]').click();
  } else {
    await page.locator("#plan").selectOption("pro");
  }
  const query = await submitted(page);
  expect(query.get("plan")).toBe("pro");
  expect(query.get("subscriber")).toBe("812");
});

test("the keyboard opens the picker and chooses", async ({ page }) => {
  await page.locator("#plan").focus();
  if (await stylesPicker(page)) {
    await page.keyboard.press("Enter");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
  } else {
    await page.keyboard.press("ArrowDown");
  }
  expect((await submitted(page)).get("plan")).toBe("free");
});

test("the closed control mirrors the chosen option and hides its badge", async ({ page }) => {
  test.skip(!(await stylesPicker(page)), "this engine shows the native select");
  const shown = page.locator("#subscriber selectedcontent");
  await expect(shown).toContainText("Anna Kowalska");
  await expect(shown.locator(".in-badge")).toBeHidden();

  await page.locator("#subscriber").click();
  await expect(page.locator('#subscriber option[value="812"] .in-badge')).toBeVisible();
  await page.locator('#subscriber option[value="813"]').click();
  await expect(shown).toContainText("Jan Nowak");
});

test("the option text alone reads correctly for browsers that show only text", async ({ page }) => {
  const text = await page.locator('#subscriber option[value="812"]').textContent();
  expect(text?.replace(/\s+/g, " ").trim()).toBe("Anna Kowalska (+48 600 100 200) VIP");
});

test("a disabled option cannot be chosen", async ({ page }) => {
  test.skip(!(await stylesPicker(page)), "this engine shows the native select");
  await page.locator("#plan").click();
  await page.locator('#plan option[value="gov"]').click({ force: true });
  await page.keyboard.press("Escape");
  expect((await submitted(page)).get("plan")).not.toBe("gov");
});

test("the listbox shows every option and keeps a multiple selection", async ({ page }) => {
  const list = page.locator('select[name="tags"]');
  if (await stylesPicker(page)) {
    for (const value of ["css", "html", "js", "svg"]) {
      await expect(list.locator(`option[value="${value}"]`), value).toBeVisible();
    }
  }
  await list.selectOption(["css", "svg"]);
  await expect(list.locator("option:checked")).toHaveCount(2);
});

test("keyboard focus shows a ring", async ({ page }) => {
  const plan = page.locator("#plan");
  await keyboardFocus(page, plan);
  await expect(plan).toBeFocused();
  await expect(plan).toHaveCSS("outline-style", "solid");
});
