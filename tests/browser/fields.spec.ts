// Form controls with a look of their own: File input, Number field, OTP field, Rating.
import { expect, test, type Locator, type Page } from "@playwright/test";
import { height, keyboardFocus, style, withCss } from "./support.ts";

test.beforeEach(async ({ page }) => {
  await page.goto("/fields");
});

async function box(locator: Locator) {
  const found = await locator.boundingBox();
  if (!found) throw new Error("element is not rendered");
  return found;
}

/** Whether this engine tells the stylesheet that scripting is off, as these tests run. */
const saysScriptingIsOff = (page: Page): Promise<boolean> =>
  page.evaluate(() => matchMedia("(scripting: none)").matches);

test("a file input is as tall as an input, takes a file, and shows a ring", async ({ page }) => {
  const file = page.locator("#file");
  expect(await height(file)).toBe(36);
  await file.setInputFiles({ name: "avatar.png", mimeType: "image/png", buffer: Buffer.from("x") });
  expect(await file.evaluate((el: HTMLInputElement) => el.files?.[0]?.name)).toBe("avatar.png");
  await keyboardFocus(page, file);
  await expect(file).toHaveCSS("outline-style", "solid");
  await expect(page.locator("#file-disabled")).toHaveCSS("opacity", "0.5");
  await expect(page.locator("#file-disabled")).toBeDisabled();
});

test("a dropzone is a large dashed area that takes several files", async ({ page }) => {
  const zone = page.locator("#dropzone");
  await expect(zone).toHaveCSS("border-top-style", "dashed");
  expect(await height(zone)).toBeGreaterThan(90);
  const [plain, wide] = await Promise.all([box(page.locator("#file")), box(zone)]);
  expect(wide.width).toBeGreaterThan(plain.width);
  await zone.setInputFiles([
    { name: "one.pdf", mimeType: "application/pdf", buffer: Buffer.from("1") },
    { name: "two.pdf", mimeType: "application/pdf", buffer: Buffer.from("2") },
  ]);
  expect(await zone.evaluate((el: HTMLInputElement) => el.files?.length)).toBe(2);
});

test("with scripting off a number field is a plain number input: its buttons are not offered", async ({
  page,
}) => {
  test.skip(
    !(await saysScriptingIsOff(page)),
    "this engine does not tell the stylesheet that scripting is off",
  );
  await expect(page.getByRole("button", { name: "One seat more" })).toBeHidden();
  await expect(page.getByRole("button", { name: "One seat fewer" })).toBeHidden();
  const seats = page.locator("#seats");
  expect(await height(seats)).toBe(36);
  // A whole control again: round at both ends.
  await expect(seats).toHaveCSS("border-top-left-radius", "8px");
  await expect(seats).toHaveCSS("border-top-right-radius", "8px");
});

test("a number field's input steps with the arrow keys, keeps to its range, and is sent", async ({
  page,
}) => {
  const seats = page.getByLabel("Seats", { exact: true });
  await seats.focus();
  await page.keyboard.press("ArrowUp");
  await expect(seats).toHaveValue("3");
  await seats.fill("10");
  await page.keyboard.press("ArrowUp");
  await expect(seats).toHaveValue("10");
  await page.locator("#save-seats").click();
  await expect(page).toHaveURL(/[?&]seats=10(&|$)/);
});

test("an OTP field is one input for a code, and what is typed is sent", async ({ page }) => {
  const code = page.getByLabel("Verification code");
  await expect(code).toHaveAttribute("autocomplete", "one-time-code");
  await expect(code).toHaveAttribute("inputmode", "numeric");
  await code.pressSequentially("1234567");
  // `maxlength` is the browser's: the seventh digit is not taken.
  await expect(code).toHaveValue("123456");
  await page.locator("#verify").click();
  await expect(page).toHaveURL(/[?&]code=123456(&|$)/);
});

test("an OTP field's digits stay in their cells when the last one is typed", async ({ page }) => {
  const code = page.locator("#code");
  await code.pressSequentially("123456");
  // Past the last cell there is room for the caret, so the text is never pushed along.
  expect(await code.evaluate((el: HTMLInputElement) => el.scrollLeft)).toBe(0);
  // That room is given back: the field takes no more width than its cells.
  const [cells, pin] = await Promise.all([
    code.evaluate((el) => {
      const style = getComputedStyle(el);
      return el.getBoundingClientRect().width + parseFloat(style.marginRight);
    }),
    page.locator("#pin").evaluate((el) => {
      const style = getComputedStyle(el);
      return el.getBoundingClientRect().width + parseFloat(style.marginRight);
    }),
  ]);
  // Six cells of 43.2px with five gaps of 6px, and four with three.
  expect(Math.abs(cells - (6 * 43.2 + 5 * 6))).toBeLessThan(1);
  expect(Math.abs(pin - (4 * 43.2 + 3 * 6))).toBeLessThan(1);
  await expect(code).toHaveCSS("letter-spacing", /px$/);
});

test("an OTP field shows focus as a line under its cells", async ({ page }) => {
  const code = page.locator("#code");
  const line = () => style(code, "--in-otp-field-line");
  const resting = await line();
  await keyboardFocus(page, code);
  await expect.poll(line).not.toBe(resting);
  // The line is a background: the cut that hides the extra room would hide an outline.
  await expect(code).toHaveCSS("outline-style", "none");
});

test("a rating is a slider: the arrow keys set it, Home clears it, and the number is sent", async ({
  page,
}) => {
  const score = page.getByRole("slider", { name: "Score", exact: true });
  await expect(score).toHaveValue("4");
  await score.focus();
  await page.keyboard.press("ArrowRight");
  await expect(score).toHaveValue("5");
  await page.keyboard.press("ArrowRight");
  await expect(score).toHaveValue("5");
  await page.keyboard.press("Home");
  await expect(score).toHaveValue("0");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await page.locator("#rate").click();
  await expect(page).toHaveURL(/[?&]score=2(&|$)/);
});

test("a rating is as wide as its stars, and what is filled follows its value", async ({ page }) => {
  const score = page.locator("#score");
  expect((await box(score)).width).toBe(120);
  expect((await box(score)).height).toBe(24);
  expect((await box(page.locator("#score-ten"))).width).toBe(240);
  await expect(page.locator("#score-ten")).toHaveCSS("opacity", "0.5");
  // What is drawn changes with the value, with no script: four stars filled, then none.
  const filled = await score.screenshot();
  await score.focus();
  await page.keyboard.press("Home");
  await expect(score).toHaveValue("0");
  expect(Buffer.compare(filled, await score.screenshot())).not.toBe(0);
  await keyboardFocus(page, score);
  await expect(score).toHaveCSS("outline-style", "solid");
});

test("tokens restyle a file input, an OTP field and a rating", async ({ page }) => {
  await page.goto(
    withCss(
      "fields",
      `#file { --in-file-input-width: 200px; }
       #code { --in-otp-field-size: 50px; --in-otp-field-gap: 10px; }
       #score { --in-rating-size: 40px; }`,
    ),
  );
  expect((await box(page.locator("#file"))).width).toBe(200);
  expect(await height(page.locator("#code"))).toBe(50);
  expect((await box(page.locator("#score"))).width).toBe(200);
});
