// Tabs, Segmented, Toggle, ButtonGroup and InputGroup: radios and checkboxes
// drawn as something else, and controls joined into one.
import { expect, test } from "@playwright/test";
import { height, keyboardFocus, style, withCss } from "./support.ts";

test.beforeEach(async ({ page }) => {
  await page.goto("/tabs");
});

test("the picked tab shows its panel and hides the others", async ({ page }) => {
  await expect(page.locator("#panel-account")).toBeVisible();
  await expect(page.locator("#panel-password")).toBeHidden();
  await page.getByText("Password", { exact: true }).click();
  await expect(page.locator("#tab-password")).toBeChecked();
  await expect(page.locator("#panel-password")).toBeVisible();
  await expect(page.locator("#panel-account")).toBeHidden();
});

test("arrow keys move between tabs, as between any radios, and a ring shows", async ({ page }) => {
  const account = page.locator("#tab-account");
  await keyboardFocus(page, account);
  await expect(page.locator("label:has(#tab-account)")).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#tab-password")).toBeChecked();
  await expect(page.locator("#panel-password")).toBeVisible();
  await page.keyboard.press("ArrowLeft");
  await expect(account).toBeChecked();
});

test("Tab goes from the row of tabs into the open panel", async ({ page }) => {
  await keyboardFocus(page, page.locator("#tab-account"));
  await page.keyboard.press("Tab");
  await expect(page.locator("#tab-name")).toBeFocused();
});

test("tabs sit in one row above the panel, and the panel is as wide as the tabs", async ({
  page,
}) => {
  const [first, last, panel, tabs] = await Promise.all(
    ["label:has(#tab-account)", "label:has(#tab-billing)", "#panel-account", "#tabs"].map((s) =>
      page.locator(s).boundingBox(),
    ),
  );
  if (!first || !last || !panel || !tabs) throw new Error("not rendered");
  expect(first.y, "one row").toBe(last.y);
  expect(panel.y, "the panel is under the row").toBeGreaterThanOrEqual(first.y + first.height);
  expect(panel.width).toBe(tabs.width);
});

test("a disabled tab cannot be picked", async ({ page }) => {
  await expect(page.locator("#tab-billing")).toBeDisabled();
  await page.locator("label:has(#tab-billing)").click({ force: true });
  await expect(page.locator("#tab-billing")).not.toBeChecked();
  await expect(page.locator("#panel-billing")).toBeHidden();
});

test("a form sends the open tab and the fields in its panel", async ({ page }) => {
  await page.getByText("Team", { exact: true }).click();
  await page.locator("#tabs-send").click();
  await expect(page).toHaveURL(/settings=team/);
  await expect(page).toHaveURL(/name=Vlad/);
});

test("the line under the picked tab is its own colour, and a token changes it", async ({
  page,
}) => {
  const line = () =>
    page.evaluate(() => {
      const tabs = document.querySelector("#tabs");
      const picked = document.querySelector("label:has(#tab-account)");
      if (!tabs || !picked) throw new Error("not rendered");
      // One line for the row, or, in Firefox, a line in each tab.
      const line = [tabs, picked].find((el) => getComputedStyle(el, "::before").content !== "none");
      if (!line) throw new Error("no line is drawn");
      return getComputedStyle(line, "::before").backgroundColor;
    });
  const before = await line();
  await page.goto(withCss("tabs", ":root { --in-tabs-indicator: rgb(1, 2, 3); }"));
  expect(await line()).toBe("rgb(1, 2, 3)");
  expect(before).not.toBe("rgb(1, 2, 3)");
});

test("a segmented control is a radio group, as tall as a button", async ({ page }) => {
  await expect(page.getByRole("radiogroup", { name: "View" })).toBeVisible();
  await expect(page.getByRole("radio", { name: "Board" })).toBeVisible();
  expect(await height(page.locator("#view"))).toBe(await height(page.locator("#beside-segmented")));
});

test("a click or an arrow key picks a segment, and a form sends it", async ({ page }) => {
  await page.getByText("Board", { exact: true }).click();
  await expect(page.locator("#view-board")).toBeChecked();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#view-calendar")).toBeChecked();
  await page.locator("#view-send").click();
  await expect(page).toHaveURL(/view=calendar/);
  await expect(page).toHaveURL(/period=month/);
});

test("the picked segment is raised by a thumb", async ({ page }) => {
  const raised = await page.evaluate(() => {
    const control = document.querySelector("#view");
    const picked = document.querySelector("label:has(#view-list)");
    const other = document.querySelector("label:has(#view-board)");
    if (!control || !picked || !other) throw new Error("not rendered");
    // One thumb for the control, or, in Firefox, one in each option.
    const thumb = [control, picked].find(
      (el) => getComputedStyle(el, "::before").content !== "none",
    );
    if (!thumb) throw new Error("no thumb is drawn");
    return {
      thumb: getComputedStyle(thumb, "::before").boxShadow,
      other: getComputedStyle(other).boxShadow,
    };
  });
  expect(raised.thumb).not.toBe("none");
  expect(raised.other).toBe("none");
});

for (const [what, root, next] of [
  ["the line of the tabs", "#tabs", "#tab-team"],
  ["the thumb of a segmented control", "#view", "#view-calendar"],
] as const) {
  test(`${what} glides when another is picked, and not with reduced motion`, async ({ page }) => {
    // How many edges of a line or a thumb are on their way, right after the pick.
    const moving = () =>
      page.evaluate(
        ([root, next]) => {
          document.querySelector<HTMLInputElement>(next)?.click();
          // An anchor() is worked out in layout, so its transition starts there.
          document.body.getBoundingClientRect();
          return document.getAnimations().filter((animation) => {
            const effect = animation.effect;
            return (
              effect instanceof KeyframeEffect &&
              effect.pseudoElement === "::before" &&
              !!effect.target?.closest(root)
            );
          }).length;
        },
        [root, next] as const,
      );
    // The tests run with reduced motion unless told otherwise.
    expect(await moving()).toBe(0);

    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.reload();
    expect(await moving()).toBeGreaterThan(0);
  });
}

test("a toggle is a checkbox: a click and Space flip it, and a form sends it", async ({ page }) => {
  const pin = page.locator("#toggle-pin");
  await page.getByText("Pin", { exact: true }).click();
  await expect(pin).toBeChecked();
  await keyboardFocus(page, pin);
  await expect(page.locator("label:has(#toggle-pin)")).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Space");
  await expect(pin).not.toBeChecked();
  await page.locator("#toggle-send").click();
  await expect(page).toHaveURL(/mute=on/);
  await expect(page).toHaveURL(/bold=on/);
  await expect(page).not.toHaveURL(/pin=on/);
});

test("a toggle that is on looks different, and is as tall as a button", async ({ page }) => {
  const on = page.locator("label:has(#toggle-mute)");
  const off = page.locator("label:has(#toggle-pin)");
  expect(await style(on, "background-color")).not.toBe(await style(off, "background-color"));
  expect(await height(off)).toBe(await height(page.locator("#toggle-send")));
  await expect(page.getByRole("checkbox", { name: "Mute" })).toBeChecked();
});

test("a button group joins what it holds: only the outer corners are round", async ({ page }) => {
  const first = page.locator("#group-first");
  const last = page.locator("#group-last");
  await expect(first).not.toHaveCSS("border-top-left-radius", "0px");
  await expect(first).toHaveCSS("border-top-right-radius", "0px");
  await expect(last).toHaveCSS("border-top-left-radius", "0px");
  await expect(last).not.toHaveCSS("border-top-right-radius", "0px");
  const [a, b] = await Promise.all([first.boundingBox(), first.locator("+ *").boundingBox()]);
  if (!a || !b) throw new Error("not rendered");
  expect(b.x, "the second shares the first one's border").toBeLessThan(a.x + a.width);
  await expect(page.getByRole("group", { name: "Page" })).toBeVisible();
});

test("an input group is one row: the input takes the room, and the form still sends", async ({
  page,
}) => {
  const [group, text, input, button] = await Promise.all(
    ["#input-group", "#input-group .in-input-group-text", "#group-input", "#group-go"].map((s) =>
      page.locator(s).boundingBox(),
    ),
  );
  if (!group || !text || !input || !button) throw new Error("not rendered");
  expect(text.height).toBe(input.height);
  expect(button.height).toBe(input.height);
  expect(input.width, "the input is the wide one").toBeGreaterThan(text.width + button.width);
  await page.locator("#group-go").click();
  await expect(page).toHaveURL(/site=inertui\.dev/);
});
