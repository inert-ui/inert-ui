import { expect, test, type Page } from "@playwright/test";
import { withCss } from "./support.ts";

test.beforeEach(async ({ page }) => {
  await page.goto("/drawer");
});

const box = async (page: Page, id: string) => {
  const dialog = page.locator(id);
  // The slide has ended when the drawer has stopped moving. The whole value has
  // to say so: a drawer at the bottom starts from "0px 100%", which also
  // begins with "0px".
  await expect
    .poll(() => dialog.evaluate((el) => getComputedStyle(el).translate))
    .toMatch(/^(none|0px)$/);
  const rect = await dialog.boundingBox();
  const view = page.viewportSize();
  if (!rect || !view) throw new Error("nothing to measure");
  return { rect, view };
};

test("it is a modal dialog: it opens from its button, and Esc gives focus back", async ({
  page,
}) => {
  const drawer = page.getByRole("dialog", { name: "Filters" });
  await expect(drawer).toBeHidden();
  await page.locator("#open-filters").click();
  await expect(drawer).toBeVisible();
  expect(await drawer.evaluate((el) => el.matches(":modal"))).toBe(true);
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
  await expect(page.locator("#open-filters")).toBeFocused();
});

test("it sits against the end edge and is as tall as the screen", async ({ page }) => {
  await page.locator("#open-filters").click();
  const { rect, view } = await box(page, "#filters");
  expect(rect.y).toBeCloseTo(0, 0);
  expect(rect.height).toBeCloseTo(view.height, 0);
  expect(rect.x + rect.width).toBeCloseTo(view.width, 0);
  expect(rect.width).toBeLessThan(view.width / 2);
});

test("on a page that scrolls it ends where the page does, at the room kept for the scrollbar", async ({
  page,
}) => {
  // The fixture, made taller than the window.
  await page.goto(
    withCss("drawer", `main::after { content: ""; display: block; block-size: 200vh; }`),
  );
  expect(await page.evaluate(() => document.documentElement.scrollHeight > innerHeight)).toBe(true);
  await page.locator("#open-filters").click();
  const { rect, view } = await box(page, "#filters");
  const edge = await page.evaluate(() => document.documentElement.getBoundingClientRect().right);
  expect(rect.x + rect.width).toBeCloseTo(edge, 0);
  // No desktop browser draws a scrollbar wider than 17px.
  expect(view.width - edge).toBeLessThanOrEqual(17);
  expect(rect.height).toBeCloseTo(view.height, 0);
});

test("in a right-to-left page the end edge is the left", async ({ page }) => {
  await page.evaluate(() => (document.documentElement.dir = "rtl"));
  await page.locator("#open-filters").click();
  const { rect } = await box(page, "#filters");
  expect(rect.x).toBeCloseTo(0, 0);
});

test("the start side sits against the start edge", async ({ page }) => {
  await page.locator("#open-nav").click();
  const { rect, view } = await box(page, "#nav");
  expect(rect.x).toBeCloseTo(0, 0);
  expect(rect.height).toBeCloseTo(view.height, 0);
});

test("the bottom side is as wide as the screen and as tall as what it holds", async ({ page }) => {
  await page.locator("#open-share").click();
  const { rect, view } = await box(page, "#share");
  expect(rect.x).toBeCloseTo(0, 0);
  expect(rect.width).toBeCloseTo(view.width, 0);
  expect(rect.y + rect.height).toBeCloseTo(view.height, 0);
  expect(rect.height).toBeLessThan(view.height / 2);
});

test("its closing form closes it, and so does a click outside when it allows that", async ({
  page,
}) => {
  await page.locator("#open-filters").click();
  await page.locator("#filters-close").click();
  await expect(page.locator("#filters")).toBeHidden();

  await page.locator("#open-filters").click();
  await expect(page.locator("#filters")).toBeVisible();
  const light = await page.evaluate(() => "closedBy" in HTMLDialogElement.prototype);
  test.skip(!light, "this browser has no closedby yet");
  await page.mouse.click(20, 300);
  await expect(page.locator("#filters")).toBeHidden();
});

test("a click outside does not close a drawer that asks for Esc and its buttons", async ({
  page,
}) => {
  await page.locator("#filters").evaluate((el) => el.setAttribute("closedby", "closerequest"));
  await page.locator("#open-filters").click();
  await page.mouse.click(20, 300);
  await expect(page.locator("#filters")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#filters")).toBeHidden();
});

test("a body taller than the screen scrolls inside, and the footer stays in view", async ({
  page,
}) => {
  await page.locator("#open-filters").click();
  await box(page, "#filters");
  const body = page.locator("#filters .in-dialog-body");
  expect(await body.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);
  await expect(page.locator("#filters-close")).toBeInViewport();
  expect(
    await page.locator("#filters").evaluate((el) => el.scrollHeight <= el.clientHeight + 1),
  ).toBe(true);
});

// Where a drawer starts from is where it rests while closed.
const closed = (page: Page, id: string) =>
  page.locator(id).evaluate((el) => getComputedStyle(el).translate);

test("with reduced motion it stays where it is and only fades", async ({ page }) => {
  for (const id of ["#filters", "#nav", "#share"]) {
    expect(["0px", "0%", "0px 0px", "0% 0%", "0px 0%", "none"], id).toContain(
      await closed(page, id),
    );
  }
});

test.describe("with motion", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });

  test("it slides in from its own edge", async ({ page }) => {
    await page.goto("/drawer");
    expect(await closed(page, "#filters")).toBe("100%");
    expect(await closed(page, "#nav")).toBe("-100%");
    expect(await closed(page, "#share")).toBe("0px 100%");
  });
});

test.describe("on a narrow screen", () => {
  test.use({ viewport: { width: 390, height: 780 } });

  for (const [name, button, id] of [
    ["at the end", "#open-filters", "#filters"],
    ["at the start", "#open-nav", "#nav"],
    ["at the bottom", "#open-share", "#share"],
  ] as const) {
    test(`a drawer ${name} is a sheet against the bottom edge`, async ({ page }) => {
      await page.locator(button).click();
      const { rect } = await box(page, id);
      expect(rect.x).toBe(0);
      expect(rect.width).toBe(390);
      expect(rect.y + rect.height).toBe(780);
      expect(rect.height).toBeLessThanOrEqual(780 * 0.75);
    });
  }

  test("--in-sheet-height sets how tall it may be", async ({ page }) => {
    await page.locator("#open-filters").click();
    await page.locator("#filters").evaluate((el) => {
      el.style.setProperty("--in-sheet-height", "50dvb");
      const filler = document.createElement("div");
      filler.style.blockSize = "1200px";
      el.prepend(filler);
    });
    const { rect } = await box(page, "#filters");
    expect(rect.height).toBe(390);
  });
});
