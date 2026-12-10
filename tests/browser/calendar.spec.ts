import { expect, test } from "@playwright/test";
import { keyboardFocus, style } from "./support.ts";

test.beforeEach(async ({ page }) => {
  await page.goto("/calendar");
});

const due = (page: import("@playwright/test").Page) => page.locator("#due");

test("the month is the table's name, and each day is a radio named by its whole date", async ({
  page,
}) => {
  await expect(page.getByRole("table", { name: "November 2026" })).toBeVisible();
  await expect(due(page).getByRole("radio")).toHaveCount(30);
  await expect(page.getByRole("radio", { name: "Sunday, November 29, 2026" })).toBeChecked();
  await expect(page.getByRole("columnheader", { name: "Wednesday" }).first()).toHaveText("W");
});

test("a click on a day picks it, and the form submits it", async ({ page }) => {
  await due(page).getByText("12", { exact: true }).click();
  const twelfth = page.getByRole("radio", { name: "Thursday, November 12, 2026" });
  await expect(twelfth).toBeChecked();
  await expect(page.getByRole("radio", { name: "Sunday, November 29, 2026" })).not.toBeChecked();
  await page.locator("#save-due").click();
  await expect(page).toHaveURL(/\?due=2026-11-12$/);
});

test("the picked day is filled, and the days of the next month cannot be picked", async ({
  page,
}) => {
  const picked = due(page).locator("label:has(:checked)");
  const other = due(page).getByText("12", { exact: true });
  expect(await style(picked, "background-color")).not.toBe(await style(other, "background-color"));
  const december = due(page).locator("td[data-outside]");
  await expect(december).toHaveCount(5);
  await expect(december.locator("input")).toHaveCount(0);
});

test("arrow keys move from day to day, and the ring shows on the focused day", async ({
  page,
  browserName,
}) => {
  const checked = page.getByRole("radio", { name: "Sunday, November 29, 2026" });
  await keyboardFocus(page, checked);
  await page.keyboard.press("ArrowRight");
  const next = page.getByRole("radio", { name: "Monday, November 30, 2026" });
  await expect(next).toBeFocused();
  await expect(next).toBeChecked();
  // WebKit does not match :focus-visible on a radio an arrow key moved to, so
  // no ring shows there; the filled day still marks where focus is.
  if (browserName !== "webkit") await expect(next).toHaveCSS("outline-style", "solid");
});

test("the arrows are links to the month before and after", async ({ page }) => {
  await expect(page.getByRole("link", { name: "Previous month" })).toHaveAttribute(
    "href",
    "?month=2026-10",
  );
  await expect(page.getByRole("link", { name: "Next month" })).toHaveAttribute(
    "href",
    "?month=2026-12",
  );
  // They sit at the two ends of the caption, on one line with the month.
  const caption = await due(page).locator("caption").boundingBox();
  const previous = await page.getByRole("link", { name: "Previous month" }).boundingBox();
  const next = await page.getByRole("link", { name: "Next month" }).boundingBox();
  if (!caption || !previous || !next) throw new Error("not rendered");
  expect(previous.x).toBeLessThan(caption.x + caption.width / 4);
  expect(next.x + next.width).toBeGreaterThan(caption.x + (caption.width * 3) / 4);
  expect(Math.abs(previous.y - next.y)).toBeLessThan(1);
  expect(previous.y).toBeGreaterThanOrEqual(caption.y);
  expect(previous.y + previous.height).toBeLessThanOrEqual(caption.y + caption.height + 1);
});

test("days outside min and max cannot be picked, and one must be picked", async ({ page }) => {
  const trip = page.locator("#trip");
  await expect(trip.getByRole("radio", { disabled: true })).toHaveCount(17);
  await expect(page.getByRole("radio", { name: "Monday, February 9, 2026" })).toBeDisabled();
  await expect(page.getByRole("radio", { name: "Tuesday, February 10, 2026" })).toBeEnabled();
  await page.locator("#save-trip").click();
  await expect(page).toHaveURL(/\/calendar$/);
  await trip.getByText("14", { exact: true }).click();
  await page.locator("#save-trip").click();
  await expect(page).toHaveURL(/\?trip=2026-02-14$/);
});

test("a week can start on Monday, and a leap February has 29 days", async ({ page }) => {
  const leap = page.locator("#leap");
  await expect(leap.locator("th").first()).toHaveAttribute("aria-label", "Monday");
  await expect(leap.getByRole("radio")).toHaveCount(29);
  await expect(leap.locator("td[data-outside]").first()).toHaveText("31");
});

test("the month and the year open menus of links to other months", async ({ page }) => {
  const month = page.getByRole("button", { name: "Month: November" });
  const year = page.getByRole("button", { name: "Year: 2026" });
  await expect(month).toHaveText("Nov");
  await expect(year).toHaveText("2026");
  // Buttons, not submit buttons: opening a menu inside a form sends nothing.
  await expect(month).toHaveAttribute("type", "button");

  await month.click();
  const months = page.locator("#due-months");
  await expect(months).toBeVisible();
  await expect(months.getByRole("link")).toHaveCount(12);
  await expect(months.getByRole("link", { name: "November" })).toHaveAttribute(
    "aria-current",
    "true",
  );
  await months.getByRole("link", { name: "March" }).click();
  await expect(page).toHaveURL(/\?month=2026-03$/);

  await page.goto("/calendar");
  await year.click();
  const years = page.locator("#due-years");
  await expect(years).toBeVisible();
  // Twenty-one years scroll inside the menu rather than run off the screen.
  const box = await years.boundingBox();
  expect(box?.height ?? 0).toBeLessThan(400);
  await years.getByRole("link", { name: "2030" }).click();
  await expect(page).toHaveURL(/\?month=2030-11$/);
});

test("the month and year buttons sit between the arrows, on one line", async ({ page }) => {
  const previous = await page.getByRole("link", { name: "Previous month" }).boundingBox();
  const month = await page.getByRole("button", { name: "Month: November" }).boundingBox();
  const year = await page.getByRole("button", { name: "Year: 2026" }).boundingBox();
  const next = await page.getByRole("link", { name: "Next month" }).boundingBox();
  if (!previous || !month || !year || !next) throw new Error("not rendered");
  expect(previous.x + previous.width).toBeLessThanOrEqual(month.x);
  expect(month.x + month.width).toBeLessThanOrEqual(year.x);
  expect(year.x + year.width).toBeLessThanOrEqual(next.x);
  expect(Math.abs(month.y + month.height / 2 - (previous.y + previous.height / 2))).toBeLessThan(2);
});

test("in a box too narrow for seven days, the days shrink and nothing sticks out", async ({
  page,
}) => {
  const calendar = page.locator(".in-calendar").first();
  const natural = await calendar.boundingBox();
  // Wide enough: seven days of the size a day is meant to be.
  const day = await calendar.locator("td > label").first().boundingBox();
  expect(day?.width).toBeCloseTo(day?.height ?? 0, 1);

  // In a box that takes its width from what is in it, such as a popover, the
  // Calendar is still as wide as seven days.
  await calendar.evaluate((table) => {
    const box = table.parentElement;
    if (box) box.style.inlineSize = "max-content";
  });
  expect((await calendar.boundingBox())?.width).toBeCloseTo(natural?.width ?? 0, 0);

  await calendar.evaluate((table) => {
    const box = table.parentElement;
    if (box) box.style.inlineSize = "220px";
  });
  const narrow = await calendar.boundingBox();
  expect(narrow?.width, "it was wider than the box").toBeLessThan(natural?.width ?? 0);
  expect(narrow?.width).toBeLessThanOrEqual(220);
  const days = await calendar
    .locator("tbody tr")
    .first()
    .locator("td > label")
    .evaluateAll((labels) =>
      labels.map((label) => {
        const box = label.getBoundingClientRect();
        return [Math.round(box.width * 10) / 10, Math.round(box.height * 10) / 10];
      }),
    );
  expect(days).toHaveLength(7);
  for (const [width, height] of days) {
    // To half a pixel: the columns share a width that does not divide by seven.
    expect(width, "a day is still a square").toBeCloseTo(height ?? 0, 0);
    expect(width, "and every day is as wide as the first").toBeCloseTo(days[0]?.[0] ?? 0, 0);
    expect(width).toBeLessThan(day?.width ?? 0);
  }
});
