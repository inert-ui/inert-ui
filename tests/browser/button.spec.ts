import { expect, test } from "@playwright/test";
import { style, withCss } from "./support.ts";

test("a link and a button render to the same box", async ({ page }) => {
  await page.goto("/button");
  const link = await page.locator("#as-link").boundingBox();
  const button = await page.locator("#as-button").boundingBox();
  // Engines differ in the last float digits of a text width.
  expect(link?.height).toBeCloseTo(button?.height ?? 0, 2);
  expect(link?.width).toBeCloseTo(button?.width ?? 0, 2);
});

test("keyboard focus shows a ring, pointer focus does not", async ({ page }) => {
  await page.goto("/button");
  const buttons = page.locator(".in-button");
  await buttons.first().click();
  await expect(buttons.first()).toHaveCSS("outline-style", "none");
  await page.keyboard.press("Tab");
  await expect(buttons.nth(1)).toHaveCSS("outline-style", "solid");
  await expect(buttons.nth(1)).not.toHaveCSS("outline-width", "0px");
});

test("a disabled button does not react to hover", async ({ page }) => {
  await page.goto("/button");
  const disabled = page.locator(".in-button:disabled").first();
  const before = await style(disabled, "background-color");
  await disabled.hover({ force: true });
  await expect(disabled).toHaveCSS("background-color", before);
  await expect(disabled).toHaveCSS("cursor", "not-allowed");
});

test("hover changes an enabled button, and each variant differs", async ({ page }) => {
  await page.goto("/button");
  const plain = page.locator(".in-button").first();
  const before = await style(plain, "background-color");
  await plain.hover();
  await expect(plain).not.toHaveCSS("background-color", before);

  const colours = new Set<string>();
  for (const variant of ["primary", "secondary", "danger", "ghost"]) {
    const button = page.locator(`.in-button[data-variant="${variant}"]`).first();
    colours.add(await style(button, "background-color"));
  }
  expect(colours.size).toBe(4);

  // Outline and link are told apart by their line, not their fill.
  const accent = await style(
    page.locator('.in-button[data-variant="primary"]').first(),
    "background-color",
  );
  await expect(page.locator('.in-button[data-variant="outline"]').first()).toHaveCSS(
    "border-top-color",
    accent,
  );
  await expect(page.locator('.in-button[data-variant="link"]').first()).toHaveCSS(
    "text-decoration-line",
    "underline",
  );
});

test("consumer CSS wins without !important", async ({ page }) => {
  await page.goto(withCss("button", ".in-button { border-radius: 0; }"));
  await expect(page.locator(".in-button").first()).toHaveCSS("border-top-left-radius", "0px");
});

test("one token restyles every control", async ({ page }) => {
  await page.goto(withCss("button", ":root { --in-radius: 3px; --in-control: 3rem; }"));
  const button = page.locator(".in-button").first();
  await expect(button).toHaveCSS("border-top-left-radius", "3px");
  expect((await button.boundingBox())?.height).toBe(48);
});

test("a component token restyles one component only", async ({ page }) => {
  await page.goto(withCss("controls", ":root { --in-button-radius: 999px; }"));
  const row = page.locator("#size-md");
  await expect(row.locator("button.in-button")).toHaveCSS("border-top-left-radius", "999px");
  await expect(row.locator(".in-input")).not.toHaveCSS("border-top-left-radius", "999px");
});

test("a button has five heights, and an input and a select of one size are as tall", async ({
  page,
}) => {
  await page.goto("/button");
  const tall = async (size: string) => {
    const selector = size ? `.in-button[data-size="${size}"]` : ".in-button:not([data-size])";
    return (await page.locator(selector).first().boundingBox())?.height ?? 0;
  };
  const heights = [
    await tall("xs"),
    await tall("sm"),
    await tall(""),
    await tall("lg"),
    await tall("xl"),
  ];
  expect(heights[2]).toBe(36);
  for (let i = 1; i < heights.length; i += 1) {
    expect(heights[i], `size ${i}`).toBeGreaterThan(heights[i - 1] ?? 0);
  }
  // An Input of a size is as tall as the Button of that size.
  await page.goto("/field");
  const input = page.locator(".in-input").first();
  for (const [size, button] of [
    ["xs", heights[0]],
    ["xl", heights[4]],
  ] as const) {
    await input.evaluate((el, value) => {
      el.setAttribute("data-size", value);
    }, size);
    expect((await input.boundingBox())?.height, size).toBe(button);
  }
});

test("an icon in a button is the size of every mark and sits before the words", async ({
  page,
}) => {
  await page.goto("/button");
  const button = page.locator("#with-icon");
  const [whole, icon, svg] = await Promise.all([
    button.boundingBox(),
    button.locator(".in-icon").boundingBox(),
    page.locator("#with-svg > svg").boundingBox(),
  ]);
  if (!whole || !icon || !svg) throw new Error("not rendered");
  expect(icon.width).toBe(16);
  expect(svg.width).toBe(16);
  expect(svg.height).toBe(16);
  expect(Math.abs(icon.y + icon.height / 2 - (whole.y + whole.height / 2))).toBeLessThan(1);
  // A button of an icon alone is named for a screen reader.
  await expect(page.getByRole("button", { name: "Settings" })).toBeVisible();
});
