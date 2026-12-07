import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/breadcrumb");
});

test("it is a navigation landmark, and the last item is the current page", async ({ page }) => {
  const trail = page.locator("#trail");
  await expect(trail).toHaveRole("navigation");
  await expect(trail).toHaveAccessibleName("Breadcrumb");
  const current = trail.locator('[aria-current="page"]');
  await expect(current).toHaveText("Breadcrumb");
  await expect(trail.getByRole("listitem")).toHaveCount(3);
  await expect(trail.getByRole("link")).toHaveCount(2);
});

// The chevrons are drawn by CSS, so the items read as the names of the pages alone.
test("the chevrons between the items are not read out", async ({ page }) => {
  await expect(page.locator("#trail")).toMatchAriaSnapshot(`
    - navigation "Breadcrumb":
      - list:
        - listitem:
          - link "Home"
        - listitem:
          - link "Components"
        - listitem: Breadcrumb
  `);
  const chevron = await page
    .locator("#trail li")
    .nth(1)
    .evaluate((li) => {
      const before = getComputedStyle(li, "::before");
      return { content: before.content, width: before.width };
    });
  expect(chevron.content).toBe('""');
  expect(chevron.width).not.toBe("0px");
});

test("the items sit on one line", async ({ page }) => {
  const boxes = await page
    .locator("#trail li")
    .evaluateAll((items) => items.map((li) => li.getBoundingClientRect().top));
  expect(new Set(boxes.map(Math.round)).size).toBe(1);
});

test("the … button is named, and opens the pages left out, with no script", async ({ page }) => {
  const more = page.locator("#docs").getByRole("button", { name: "More pages" });
  const menu = page.locator("#docs-more");
  await expect(menu).toBeHidden();
  await more.click();
  await expect(menu).toBeVisible();
  await expect(menu.getByRole("link")).toHaveText(["Docs", "Guides"]);
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
});

test("a current page that is a link is still marked as the current page", async ({ page }) => {
  await expect(page.locator("#linked").getByRole("link", { name: "Settings" })).toHaveAttribute(
    "aria-current",
    "page",
  );
});
