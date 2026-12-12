// ScrollArea: the browser's own scrolling in a box, with edges that fade
// while there is more past them where the browser can tie that to scrolling.
import { expect, test } from "@playwright/test";
import { keyboardFocus } from "./support.ts";

test.beforeEach(async ({ page }) => {
  await page.goto("/scroll-area");
});

test("it scrolls what is too long for it, and the page does not scroll with it", async ({
  page,
}) => {
  const area = page.locator("#scroll-area");
  await expect(area).toHaveCSS("overflow-y", "auto");
  await expect(area).toHaveCSS("overscroll-behavior-y", "contain");
  await expect(page.locator("#scroll-last")).not.toBeInViewport();
  await page.locator("#scroll-last").scrollIntoViewIfNeeded();
  await expect(page.locator("#scroll-last")).toBeInViewport();
});

test("it takes focus from the keyboard, shows a ring, and scrolls with the keys", async ({
  page,
}) => {
  const area = page.getByRole("region", { name: "Changelog" });
  await keyboardFocus(page, area);
  await expect(area).toBeFocused();
  await expect(area).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("End");
  await expect(page.locator("#scroll-last")).toBeInViewport();
});

test("the edges fade only where there is more to scroll to", async ({ page }) => {
  const fades = await page.evaluate(
    () => CSS.supports("animation-timeline: scroll()") && CSS.supports("animation-range: 0% 100%"),
  );
  test.skip(!fades, "no scroll-driven animation here: the box scrolls with sharp edges");
  const edges = (id: string) =>
    page.locator(id).evaluate((el) => {
      const s = getComputedStyle(el);
      return {
        top: s.getPropertyValue("--in-scroll-area-top"),
        bottom: s.getPropertyValue("--in-scroll-area-bottom"),
      };
    });
  // A length of nothing, however the browser writes it.
  const none = (value: string) => /^(0(px|%)?|calc\(0% \+ 0px\))$/.test(value.trim());
  // At the top: nothing above, more below.
  const start = await edges("#scroll-area");
  expect(none(start.top), start.top).toBe(true);
  expect(none(start.bottom), start.bottom).toBe(false);
  // At the end: more above, nothing below.
  await page.locator("#scroll-area").evaluate((el) => el.scrollTo(0, el.scrollHeight));
  await expect.poll(async () => none((await edges("#scroll-area")).bottom)).toBe(true);
  expect(none((await edges("#scroll-area")).top)).toBe(false);
  // A box with nothing to scroll has no fade at either edge.
  const short = await edges("#scroll-short");
  expect(none(short.top), short.top).toBe(true);
  expect(none(short.bottom), short.bottom).toBe(true);
});
