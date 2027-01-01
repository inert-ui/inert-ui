import { expect, test, type Locator } from "@playwright/test";
import { keyboardFocus, style, withCss } from "./support.ts";

test.beforeEach(async ({ page }) => {
  await page.goto("/choice");
});

test("a click on the label text toggles a checkbox and a switch", async ({ page }) => {
  await page.getByText("I accept the terms").click();
  await expect(page.locator("#terms")).toBeChecked();
  await page.getByText("Email alerts").click();
  await expect(page.locator("#alerts")).toBeChecked();
  await page.getByText("Email alerts").click();
  await expect(page.locator("#alerts")).not.toBeChecked();
});

test("Space toggles when focused, and focus shows a ring", async ({ page }) => {
  const terms = page.locator("#terms");
  await keyboardFocus(page, terms);
  await expect(terms).toBeFocused();
  await expect(terms).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Space");
  await expect(terms).toBeChecked();
});

test("arrow keys move between radios, and never onto a disabled one", async ({ page }) => {
  await page.locator("#plan-free").focus();
  await page.keyboard.press("ArrowDown");
  await expect(page.locator("#plan-pro")).toBeChecked();
  await page.keyboard.press("ArrowDown");
  await expect(page.locator("#plan-team")).toBeChecked();
  // Past the last enabled radio, engines differ: Chromium and Firefox wrap to
  // the first, WebKit stays. None of them lands on the disabled one.
  await page.keyboard.press("ArrowDown");
  await expect(page.locator('#plan-group input[value="gov"]')).not.toBeChecked();
  await expect(page.locator("#plan-group input:checked")).toHaveCount(1);
  await page.locator("#plan-team").focus();
  await page.keyboard.press("ArrowUp");
  await expect(page.locator("#plan-pro")).toBeChecked();
});

test("a checked control looks different from an unchecked one", async ({ page }) => {
  for (const [on, off] of [
    ["#news", "#terms"],
    ["#plan-free", "#plan-pro"],
    ["#digest", "#alerts"],
  ] as const) {
    expect(await style(page.locator(on), "background-color"), on).not.toBe(
      await style(page.locator(off), "background-color"),
    );
  }
});

test("a checkbox, a radio and a switch each draw their mark", async ({ page }) => {
  // The tick and the dot are always there, so they can land. They are shown when ticked.
  const shown = (selector: string) =>
    page.locator(selector).evaluate((el) => {
      const mark = getComputedStyle(el, "::before");
      return mark.content !== "none" && mark.opacity === "1";
    });
  await expect.poll(() => shown("#news")).toBe(true);
  expect(await shown("#terms")).toBe(false);
  await expect.poll(() => shown("#plan-free")).toBe(true);
  expect(await shown("#plan-pro")).toBe(false);
  expect(await shown("#alerts")).toBe(true);
});

test("a radio's dot sits in its middle, to the pixel", async ({ page }) => {
  // The dot has no width of its own: its border is what is drawn. A border is
  // a whole number of pixels wide, so the ring left on either side of the dot
  // is too, and the same on both. A dot 6.4px wide was drawn nearer one side.
  const drawn = await page.locator("#plan-free").evaluate((el) => {
    const dot = getComputedStyle(el, "::before");
    const border = Number.parseFloat(dot.borderInlineStartWidth);
    return {
      own: [dot.inlineSize, dot.blockSize],
      border,
      ring: (el.clientWidth - 2 * border) / 2,
    };
  });
  expect(drawn.own).toEqual(["0px", "0px"]);
  expect(drawn.border).toBeGreaterThan(0);
  expect(Number.isInteger(drawn.ring)).toBe(true);
});

test("the switch is a switch to assistive technology", async ({ page }) => {
  await expect(page.getByRole("switch", { name: "Email alerts" })).toBeVisible();
  await expect(page.getByRole("radio", { name: "Pro" })).toBeVisible();
  await expect(page.getByRole("group", { name: "Plan" })).toBeVisible();
});

test("an unticked required checkbox blocks the submit and is marked", async ({ page }) => {
  const resting = await style(page.locator("#terms"), "border-top-color");
  await page.locator("#save").click();
  await expect(page.locator("#terms")).not.toHaveCSS("border-top-color", resting);
  expect(page.url()).not.toContain("?");
});

test("the form submits what is ticked and nothing else", async ({ page }) => {
  await page.locator("#terms").check();
  await page.locator("#plan-pro").check();
  await page.locator("#alerts").check();
  await page.locator("#save").click();
  await page.waitForURL(/\?/);
  const query = new URL(page.url()).searchParams;
  expect(Object.fromEntries(query)).toEqual({
    terms: "on",
    news: "yes",
    plan: "pro",
    alerts: "on",
    digest: "on",
  });
});

test("the mark sits on the first line of a long label", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  const label = page.locator(".in-choice", { hasText: "newsletter" });
  const box = await page.locator("#news").boundingBox();
  const row = await label.boundingBox();
  expect(row?.height).toBeGreaterThan(30); // it wrapped
  expect((box?.y ?? 0) - (row?.y ?? 0)).toBeLessThan(6);
});

test.describe("in forced colours", () => {
  test.use({ contextOptions: { reducedMotion: "reduce", forcedColors: "active" } });

  test("checked and unchecked still look different", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "forced colours can only be emulated in Chromium");
    for (const [on, off] of [
      ["#news", "#terms"],
      ["#plan-free", "#plan-pro"],
      ["#digest", "#alerts"],
    ] as const) {
      expect(await style(page.locator(on), "background-color"), on).not.toBe(
        await style(page.locator(off), "background-color"),
      );
    }
  });
});

/** The tick's width and height as drawn: its padding and its borders. */
const drawn = (input: Locator) =>
  input.evaluate((element) => {
    const tick = getComputedStyle(element, "::before");
    const px = (value: string) => parseFloat(value);
    // Under border-box the computed size already holds the padding and the borders.
    const outside = tick.boxSizing === "border-box" ? 0 : 1;
    return [
      px(tick.inlineSize) +
        outside * (px(tick.paddingLeft) + px(tick.paddingRight) + px(tick.borderRightWidth)),
      px(tick.blockSize) +
        outside * (px(tick.paddingTop) + px(tick.paddingBottom) + px(tick.borderBottomWidth)),
    ];
  });

test("the tick has air on every side of it inside the box", async ({ page }) => {
  const [, long = 0] = await drawn(page.locator("#news"));
  const box = await page
    .locator("#news")
    .evaluate((input) => parseFloat(getComputedStyle(input).inlineSize));
  expect(long).toBeGreaterThan(0);
  expect(long / box, "the tick is under three fifths of the box").toBeLessThan(0.6);
});

test("the tick is the same size under a page's border-box reset", async ({ page }) => {
  const plain = await drawn(page.locator("#news"));
  // What Starlight and many resets do to every pseudo-element, with no layer.
  await page.goto(withCss("choice", "*, *::before, *::after { box-sizing: border-box; }"));
  const reset = await drawn(page.locator("#news"));
  // To a tenth of a pixel: a browser rounds the two ways of counting differently.
  expect(reset[0]).toBeCloseTo(plain[0] ?? 0, 1);
  expect(reset[1]).toBeCloseTo(plain[1] ?? 0, 1);
});
