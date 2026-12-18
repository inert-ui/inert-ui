// The components that only show something: Alert, Badge, Card, Empty, Item,
// Avatar, Kbd, Spinner, Progress, Meter, Skeleton, Pagination.
import { expect, test } from "@playwright/test";
import { isChecked, keyboardFocus, press, style } from "./support.ts";

test.beforeEach(async ({ page }) => {
  await page.goto("/display");
});

test("an alert's variant colours its border, and a danger alert is announced", async ({ page }) => {
  const plain = await page
    .locator("#alert-plain")
    .evaluate((el) => getComputedStyle(el).borderTopColor);
  await expect(page.locator("#alert-danger")).not.toHaveCSS("border-top-color", plain);
  await expect(page.getByRole("alert")).toContainText("Payment failed");
});

test("a card's footer and an empty state put things where they belong", async ({ page }) => {
  const [card, button] = await Promise.all([
    page.locator("#card").boundingBox(),
    page.locator("#card footer button").boundingBox(),
  ]);
  if (!card || !button) throw new Error("not rendered");
  expect(card.x + card.width - (button.x + button.width), "the button is at the end").toBeLessThan(
    40,
  );
  await expect(page.locator("#empty")).toHaveCSS("text-align", "center");
});

test("an item has its text at the start and its button at the end, and items are divided", async ({
  page,
}) => {
  const [item, text, button] = await Promise.all([
    page.locator("#item").boundingBox(),
    page.locator("#item strong").boundingBox(),
    page.locator("#item button").boundingBox(),
  ]);
  if (!item || !text || !button) throw new Error("not rendered");
  expect(text.x - item.x).toBeLessThan(4);
  expect(item.x + item.width - (button.x + button.width)).toBeLessThan(4);
  await expect(page.locator(".in-item").nth(1)).not.toHaveCSS("border-top-width", "0px");
});

test("an avatar is a circle the height of a button, and a spinner says it is loading", async ({
  page,
}) => {
  const avatar = await page.locator("#avatar").boundingBox();
  expect(avatar?.width).toBe(36);
  expect(avatar?.height).toBe(36);
  await expect(page.getByRole("status", { name: "Loading" })).toBeVisible();
});

test("the progress bar is the native one, with its value", async ({ page }) => {
  const bar = page.getByRole("progressbar", { name: "Uploading" });
  await expect(bar).toHaveAttribute("value", "40");
  expect((await bar.boundingBox())?.height).toBe(8);
});

test("pagination is a landmark, and the current page is filled", async ({ page }) => {
  const nav = page.getByRole("navigation", { name: "Pagination" });
  const current = nav.getByRole("link", { name: "2", exact: true });
  await expect(current).toHaveAttribute("aria-current", "page");
  const other = await nav
    .getByRole("link", { name: "3", exact: true })
    .evaluate((el) => getComputedStyle(el).backgroundColor);
  await expect(current).not.toHaveCSS("background-color", other);
});

test("a pagination link without an address keeps its place and is dimmed", async ({ page }) => {
  const previous = page.locator("#pages a").first();
  const one = page.locator("#pages").getByRole("link", { name: "1", exact: true });
  const before = await one.boundingBox();
  // Previous on the first page: the same link, without its address.
  await previous.evaluate((link) => {
    link.removeAttribute("href");
  });
  expect((await one.boundingBox())?.x, "the numbers do not move").toBe(before?.x);
  await expect(previous).toHaveCSS("cursor", "not-allowed");
  await expect(previous).not.toHaveCSS("opacity", "1");
  await previous.hover();
  await expect(previous, "it does not answer the pointer").toHaveCSS(
    "background-color",
    "rgba(0, 0, 0, 0)",
  );
});

test("a meter is the native one, as tall as a progress bar", async ({ page }) => {
  const good = page.getByRole("meter", { name: "Storage used" });
  await expect(good).toHaveAttribute("value", "12");
  expect((await good.boundingBox())?.height).toBe(8);
  expect((await page.locator("#progress").boundingBox())?.height).toBe(8);
  await expect(page.getByRole("meter", { name: "Messages sent" })).toHaveAttribute("value", "40");
  await expect(page.getByRole("meter", { name: "Seats taken" })).toHaveAttribute("value", "90");
});

test("an alert with a tone draws its mark beside the text, and a plain one draws none", async ({
  page,
}) => {
  const mark = (id: string) =>
    page.locator(id).evaluate((el) => getComputedStyle(el, "::before").content);
  expect(await mark("#alert-plain")).toBe("none");
  expect(await mark("#alert-danger")).not.toBe("none");
  expect(await mark("#alert-info")).not.toBe("none");
  // The text starts after the mark, in a column of its own.
  const [box, title] = await Promise.all([
    page.locator("#alert-danger").boundingBox(),
    page.locator("#alert-danger .in-alert-title").boundingBox(),
  ]);
  if (!box || !title) throw new Error("not rendered");
  expect(title.x - box.x).toBeGreaterThan(30);
});

test("an icon written inside an alert takes the place of its mark, with or without a tone", async ({
  page,
}) => {
  const mark = (id: string) =>
    page.locator(id).evaluate((el) => getComputedStyle(el, "::before").display);
  // The drawn mark is gone, and the icon is in the first column, before the text.
  expect(await mark("#alert-icon")).toBe("none");
  expect(await mark("#alert-danger")).not.toBe("none");
  for (const [box, icon] of [
    ["#alert-icon", "#alert-icon > .in-icon"],
    ["#alert-plain-icon", "#alert-svg"],
  ] as const) {
    const [alert, picture, title] = await Promise.all([
      page.locator(box).boundingBox(),
      page.locator(icon).boundingBox(),
      page.locator(`${box} .in-alert-title`).boundingBox(),
    ]);
    if (!alert || !picture || !title) throw new Error("not rendered");
    expect(picture.width, icon).toBe(20);
    expect(picture.x + picture.width, icon).toBeLessThan(title.x);
    // It sits on the title's line, though one of the two is written after the title.
    expect(Math.abs(picture.y + picture.height / 2 - (title.y + title.height / 2))).toBeLessThan(2);
  }
  // In the tone's colour where there is one, and in muted text where there is none.
  expect(await style(page.locator("#alert-icon > .in-icon"), "color")).not.toBe(
    await style(page.locator("#alert-svg"), "color"),
  );
});

test("a badge takes a tone, and its sizes are three heights", async ({ page }) => {
  const plain = page.locator("#badge");
  const success = page.locator("#badge-success");
  const danger = page.locator("#badge-danger");
  for (const property of ["background-color", "border-top-color", "color"]) {
    const values = await Promise.all([plain, success, danger].map((b) => style(b, property)));
    expect(new Set(values).size, property).toBe(3);
  }
  const [sm, md, lg] = await Promise.all(
    ["#badge-sm", "#badge-md", "#badge-lg"].map(async (id) => {
      const box = await page.locator(id).boundingBox();
      if (!box) throw new Error("not rendered");
      return box.height;
    }),
  );
  expect(sm).toBeLessThan(md ?? 0);
  expect(md).toBeLessThan(lg ?? 0);
});

test("a badge's dot is a circle before the words, in its tone, and pulses only when asked", async ({
  page,
}) => {
  const dot = (id: string, property: string) =>
    page
      .locator(id)
      .evaluate((el, p) => getComputedStyle(el, "::before").getPropertyValue(p), property);
  expect(await dot("#badge", "content")).toBe("none");
  expect(await dot("#badge-dot", "content")).not.toBe("none");
  expect(await dot("#badge-dot-success", "width")).toBe(await dot("#badge-dot-success", "height"));
  expect(await dot("#badge-dot-success", "border-top-left-radius")).toBe("50%");
  // The dot is the tone itself: green on the green badge, grey on the plain one.
  expect(await dot("#badge-dot-success", "background-color")).not.toBe(
    await dot("#badge-dot", "background-color"),
  );
  expect(await dot("#badge-dot-success", "background-color")).not.toBe("rgba(0, 0, 0, 0)");
  // Reduced motion, which these tests run under, holds the ring still.
  expect(await dot("#badge-pulse", "animation-name")).toBe("none");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  expect(await dot("#badge-pulse", "animation-name")).toBe("in-badge-pulse");
  expect(await dot("#badge-dot-success", "animation-name")).toBe("none");
});

test("a meter and a progress bar in a label are named by its words, which sit over the bar", async ({
  page,
}) => {
  const meter = page.getByRole("meter", { name: /Disk space/ });
  await expect(meter).toHaveAttribute("value", "40");
  await expect(page.getByRole("progressbar", { name: "Cover image" })).toHaveAttribute(
    "value",
    "70",
  );
  const label = page.locator("label:has(#meter-labelled)");
  const [whole, bar, amount] = await Promise.all([
    label.boundingBox(),
    meter.boundingBox(),
    label.locator("span").boundingBox(),
  ]);
  if (!whole || !bar || !amount) throw new Error("not rendered");
  // The bar is under the words, as wide as the label, and still as tall as any meter.
  expect(bar.y).toBeGreaterThan(amount.y + amount.height - 1);
  expect(Math.abs(bar.width - whole.width)).toBeLessThan(1);
  expect(bar.height).toBe(8);
  // The amount is at the end of the words' line.
  expect(Math.abs(amount.x + amount.width - (whole.x + whole.width))).toBeLessThan(1);
});

test("a pagination link with rel draws its arrow, and a link is as tall as a button", async ({
  page,
}) => {
  const arrow = (id: string, pseudo: string) =>
    page.locator(id).evaluate((el, p) => getComputedStyle(el, p).content, pseudo);
  expect(await arrow("#pages-prev", "::before")).not.toBe("none");
  expect(await arrow("#pages-prev", "::after")).toBe("none");
  expect(await arrow("#pages-next", "::after")).not.toBe("none");
  expect(await arrow("#pages-next", "::before")).toBe("none");
  const one = await page
    .locator("#pages")
    .getByRole("link", { name: "1", exact: true })
    .boundingBox();
  expect(one?.height).toBe(36);
  expect(one?.width).toBe(36);
  // Small, and with arrows alone: each is still named, and the one without an address is dimmed.
  const small = page.getByRole("navigation", { name: "Results" });
  await expect(small.getByRole("link", { name: "Next page" })).toBeVisible();
  expect(
    (await small.getByRole("link", { name: "2", exact: true }).boundingBox())?.height,
  ).toBeLessThan(36);
  await expect(page.locator("#small-prev")).not.toHaveCSS("opacity", "1");
});

test("a card is pressed as the link marked data-stretch, and its button as itself", async ({
  page,
}) => {
  // The button first: it goes nowhere, so the page is still this one.
  await press(page, page.locator("#card-link-compare"));
  await press(page, page.locator("#card-link-text"));
  await page.waitForURL(/plan=team$/);
});

test("a stretched link reads as the words it is in, and its card answers the pointer", async ({
  page,
}) => {
  const link = page.locator("#card-link a");
  await expect(link).toHaveCSS("text-decoration-line", "none");
  await expect(link).toHaveCSS("color", await style(page.locator("#card-link h3"), "color"));
  const ground = () => link.evaluate((el) => getComputedStyle(el, "::after").backgroundColor);
  const resting = await ground();
  await page.locator("#card-link-text").scrollIntoViewIfNeeded();
  const text = await page.locator("#card-link-text").boundingBox();
  if (!text) throw new Error("not rendered");
  await page.mouse.move(text.x + text.width / 2, text.y + text.height / 2);
  await expect.poll(ground).not.toBe(resting);
});

test("the ring of a stretched control goes around what it is stretched over", async ({ page }) => {
  for (const [control, holder] of [
    ["#card-link a", "#card-link"],
    ["#item-switch .in-switch", "#item-switch"],
  ] as const) {
    const target = page.locator(control);
    await keyboardFocus(page, target);
    await expect(target, control).toHaveCSS("outline-style", "none");
    const ring = await target.evaluate((el) => {
      const after = getComputedStyle(el, "::after");
      return {
        style: after.outlineStyle,
        wide: parseFloat(after.width),
        tall: parseFloat(after.height),
      };
    });
    const box = await page.locator(holder).boundingBox();
    expect(ring.style, control).toBe("solid");
    // As large as what holds it, less a border at most.
    expect(ring.wide, control).toBeGreaterThan((box?.width ?? 0) - 3);
    expect(ring.tall, control).toBeGreaterThan((box?.height ?? 0) - 3);
  }
});

test("an item is pressed as its switch, its link or its button, whichever is marked", async ({
  page,
}) => {
  const digest = page.locator("#item-switch .in-switch");
  await press(page, page.locator("#item-switch .in-item-content span"));
  expect(await isChecked(digest)).toBe(true);
  // Words marked `data-stretch="off"` and a button beside them are no part of it.
  await press(page, page.locator("#item-link-own"));
  await press(page, page.locator("#item-link-message"));
  expect(page.url()).toMatch(/\/display$/);
  // A button gives when it is pressed. Stretched, it must not, or it would stop being under the pointer.
  await press(page, page.locator("#item-button .in-item-content span"));
  await page.waitForURL(/digest=on/);
  expect(page.url()).toContain("export=1");
});

test("in a card or an item pressed as a whole, words answer the pointer only where marked", async ({
  page,
}) => {
  /** What the pointer meets at the middle of something: its tag, as the browser answers. */
  const met = (part: string) =>
    page.locator(part).evaluate((el) => {
      el.scrollIntoView({ block: "center" });
      const box = el.getBoundingClientRect();
      const hit = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
      return hit?.tagName.toLowerCase();
    });
  // Plain words let the press through to the link or the switch laid under them. A title or a
  // hover of their own would not be met, and they cannot be selected with the pointer.
  expect(await met("#card-link-text")).toBe("a");
  expect(await met("#item-switch .in-item-content span")).toBe("input");
  // Words marked `data-stretch="off"` and a button are met themselves.
  expect(await met("#item-link-own")).toBe("span");
  expect(await met("#card-link-compare")).toBe("button");
});

test("an item's link takes the whole item", async ({ page }) => {
  await press(page, page.locator("#item-link .in-item-content span"));
  await page.waitForURL(/person=812$/);
});

test("the colour under a stretched item does not make the page scroll sideways", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 700 });
  await page.locator("#item-link").scrollIntoViewIfNeeded();
  const words = await page.locator("#item-link .in-item-content span").boundingBox();
  if (!words) throw new Error("not rendered");
  await page.mouse.move(words.x + 4, words.y + 4);
  const link = page.locator("#item-link a");
  await expect
    .poll(() => link.evaluate((el) => getComputedStyle(el, "::after").boxShadow))
    .not.toBe("none");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    ),
  ).toBe(true);
});
