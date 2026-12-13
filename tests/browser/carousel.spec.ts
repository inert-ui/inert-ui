// The Carousel: a box that scrolls sideways and stops on a slide.
import { expect, test, type Locator } from "@playwright/test";
import { keyboardFocus, withCss } from "./support.ts";

test.beforeEach(async ({ page }) => {
  await page.goto("/carousel");
});

async function box(locator: Locator) {
  const found = await locator.boundingBox();
  if (!found) throw new Error("element is not rendered");
  return found;
}

const scrolled = (locator: Locator): Promise<number> =>
  locator.evaluate((el) => Math.round(el.scrollLeft));

test("a carousel shows one slide at a time, and the rest are a scroll away", async ({ page }) => {
  const carousel = page.locator("#carousel");
  const [frame, slide] = await Promise.all([box(carousel), box(page.locator("#slide-1"))]);
  expect(Math.abs(slide.width - frame.width)).toBeLessThan(1);
  expect(await carousel.evaluate((el) => el.scrollWidth > el.clientWidth * 2)).toBe(true);
  await expect(page.locator("#slide-1")).toBeInViewport();
  await expect(page.locator("#slide-3")).not.toBeInViewport();
  await expect(page.getByRole("region", { name: "Plans" })).toBeVisible();
});

test("a carousel stops on a slide, wherever it was scrolled to", async ({ page }) => {
  const carousel = page.locator("#carousel");
  // Where the second slide starts, measured from the start of what scrolls.
  const second = await carousel.evaluate((el) => {
    const slide = el.children[1];
    if (!slide) throw new Error("no second slide");
    return Math.round(
      slide.getBoundingClientRect().left - el.getBoundingClientRect().left + el.scrollLeft,
    );
  });
  // Most of the way to the second slide, and it settles there.
  await carousel.evaluate((el, to) => el.scrollTo({ left: to }), Math.round(second * 0.8));
  await expect.poll(() => scrolled(carousel)).toBe(second);
  await expect(page.locator("#slide-2")).toBeInViewport();
});

test("a carousel takes focus and shows a ring, and an arrow key moves it a slide", async ({
  page,
}) => {
  const carousel = page.locator("#carousel");
  await expect(carousel).toHaveAttribute("tabindex", "0");
  await keyboardFocus(page, carousel);
  await expect(carousel).toBeFocused();
  await expect(carousel).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#slide-2")).toBeInViewport({ ratio: 1 });
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator("#slide-1")).toBeInViewport({ ratio: 1 });
});

test("data-show sets how many slides are seen, and auto leaves each its own width", async ({
  page,
}) => {
  const three = page.locator("#carousel-three");
  const [frame, slide] = await Promise.all([box(three), box(three.locator("> *").first())]);
  // Three slides and two gaps of 16px fill the frame.
  expect(Math.abs(slide.width * 3 + 32 - frame.width)).toBeLessThan(1);
  expect(await three.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);

  const auto = page.locator("#carousel-auto");
  const [first, second] = await Promise.all([
    box(auto.locator("> *").nth(0)),
    box(auto.locator("> *").nth(1)),
  ]);
  expect(first.width).not.toBe(second.width);
  expect(first.width).toBeLessThan(200);
});

test("tokens set the gap between slides and how many are seen", async ({ page }) => {
  await page.goto(
    withCss("carousel", `#carousel { --in-carousel-show: 2; --in-carousel-gap: 20px; }`),
  );
  const carousel = page.locator("#carousel");
  const [frame, slide] = await Promise.all([box(carousel), box(page.locator("#slide-1"))]);
  expect(Math.abs(slide.width * 2 + 20 - frame.width)).toBeLessThan(1);
  await expect(carousel).toHaveCSS("column-gap", "20px");
});
