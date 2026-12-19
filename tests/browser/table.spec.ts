import { expect, test } from "@playwright/test";
import { isChecked, press, stretchesRows, style, withCss } from "./support.ts";

test.beforeEach(async ({ page }) => {
  await page.goto("/table");
});

test("a wide table scrolls inside its container and never widens the page", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  const scroll = page.locator("#subscribers-scroll");
  expect(await scroll.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
  const pageFits = await page.evaluate(
    () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
  );
  expect(pageFits).toBe(true);
});

test("the header stays in view while the rows scroll", async ({ page }) => {
  const scroll = page.locator("#subscribers-scroll");
  const heading = page.locator("#subscribers thead th").nth(1);
  const before = await heading.boundingBox();
  await scroll.evaluate((el) => el.scrollTo(0, 200));
  await expect.poll(() => scroll.evaluate((el) => el.scrollTop)).toBeGreaterThan(50);
  const after = await heading.boundingBox();
  expect(after?.y).toBeCloseTo(before?.y ?? 0, 0);
  await expect(heading).toBeInViewport();
});

test("a ticked row is marked, and unticking clears it", async ({ page }) => {
  const rows = page.locator("#subscribers tbody tr");
  const plain = await style(rows.nth(0), "background-color");
  const ticked = await style(rows.nth(1), "background-color");
  expect(ticked).not.toBe(plain);
  await rows.nth(1).locator(".in-checkbox").uncheck();
  await page.mouse.move(0, 0);
  await expect(rows.nth(1)).toHaveCSS("background-color", plain);
});

test("a sortable heading is a real link and shows the current order", async ({ page }) => {
  const link = page.locator("#subscribers th[aria-sort] a");
  await expect(link).toHaveAttribute("href", "?sort=name&dir=desc");
  const arrow = await page
    .locator('#subscribers th[aria-sort="ascending"]')
    .evaluate((el) => getComputedStyle(el, "::after").content);
  expect(arrow).not.toBe("none");
  await link.click();
  await page.waitForURL(/sort=name/);
});

test("numbers line up at the end, and zebra rows alternate", async ({ page }) => {
  await expect(page.locator("#compact tbody td").first()).toHaveCSS("text-align", "end");
  const rows = page.locator("#compact tbody tr");
  expect(await style(rows.nth(1), "background-color")).not.toBe(
    await style(rows.nth(0), "background-color"),
  );
});

test("small rows are shorter than default rows", async ({ page }) => {
  const small = await page.locator("#compact tbody tr").first().boundingBox();
  const normal = await page.locator("#subscribers tbody tr").first().boundingBox();
  expect(small?.height).toBeLessThan(normal?.height ?? 0);
});

test("a press anywhere on a row ticks its checkbox, and another clears it", async ({ page }) => {
  test.skip(!(await stretchesRows(page)), "before Safari 27 a mark is pressed over its cell only");
  const row = page.locator("#members tbody tr").first();
  const box = row.locator(".in-checkbox");
  await press(page, row.locator("td", { hasText: "Owner" }));
  expect(await isChecked(box)).toBe(true);
  await press(page, row.locator("th"));
  expect(await isChecked(box)).toBe(false);
  // The box itself still does, and the other rows were not touched.
  await press(page, box);
  expect(await isChecked(box)).toBe(true);
  expect(await page.locator("#members .in-checkbox:checked").count()).toBe(1);
});

test("a ticked row is the one that is sent", async ({ page }) => {
  test.skip(!(await stretchesRows(page)), "before Safari 27 a mark is pressed over its cell only");
  await press(page, page.locator("#plans tbody tr").nth(1).locator("th"));
  expect(await isChecked(page.locator('#plans input[value="pro"]'))).toBe(true);
  expect(await isChecked(page.locator('#plans input[value="free"]'))).toBe(false);
  await page.locator("#choose").click();
  await page.waitForURL(/plan=pro/);
});

test("what can be pressed itself keeps its own press, and so does what asks to", async ({
  page,
}) => {
  const row = page.locator("#members tbody tr").first();
  const box = row.locator(".in-checkbox");
  // A button, the cell of actions beside its buttons, and words marked `data-stretch="off"`.
  await press(page, row.getByRole("button", { name: "Edit" }));
  const actions = await row.locator(".in-table-actions").boundingBox();
  if (!actions) throw new Error("not rendered");
  await page.mouse.click(actions.x + 2, actions.y + actions.height / 2);
  await press(page, row.locator('[data-stretch="off"]'));
  expect(await isChecked(box)).toBe(false);
  // Those words can be selected, as the words of a row that is pressed cannot.
  await row.locator('[data-stretch="off"]').dblclick();
  expect(await page.evaluate(() => String(getSelection()))).not.toBe("");
  expect(await isChecked(box)).toBe(false);
});

test("a pressed row answers for its cells, and a cell marked data-stretch=off for itself", async ({
  page,
}) => {
  test.skip(!(await stretchesRows(page)), "before Safari 27 a mark is pressed over its cell only");
  const row = page.locator("#members tbody tr").first();
  /** What the pointer meets at the middle of something: its tag, as the browser answers. */
  const met = (part: string) =>
    row
      .locator(part)
      .first()
      .evaluate((el) => {
        el.scrollIntoView({ block: "center" });
        const box = el.getBoundingClientRect();
        const hit = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
        return hit?.tagName.toLowerCase();
      });
  // A plain cell lets the press through: a hover or a title of its own would not be met.
  expect(await met('[data-label="Role"]')).toBe("input");
  expect(await met("th")).toBe("input");
  // What is marked, a button and the cell of actions are met themselves.
  expect(await met('[data-stretch="off"]')).toBe("span");
  expect(await met(".in-table-actions .in-button")).toBe("button");
});

test("a table marked data-stretch=off leaves its rows alone", async ({ page }) => {
  const box = page.locator("#left-alone .in-checkbox");
  await press(page, page.locator("#left-alone tbody th"));
  expect(await isChecked(box)).toBe(false);
  await press(page, box);
  expect(await isChecked(box)).toBe(true);
});

test("a link marked data-stretch takes its row, and another link there keeps its own", async ({
  page,
}) => {
  test.skip(!(await stretchesRows(page)), "before Safari 27 a link is pressed over its cell only");
  await press(page, page.locator("#invoices tbody tr").first().locator("td", { hasText: "Anna" }));
  await page.waitForURL(/invoice=1042/);
  await page.goto("/table");
  await press(page, page.locator("#invoices").getByRole("link", { name: "Jan Nowak" }));
  await page.waitForURL(/person=813/);
});

test("a sortable heading is pressed over its whole cell", async ({ page }) => {
  const heading = page.locator("#subscribers th[aria-sort]");
  const box = await heading.boundingBox();
  if (!box) throw new Error("not rendered");
  // A corner of the cell, far from the word.
  await page.mouse.click(box.x + box.width - 3, box.y + 3);
  await page.waitForURL(/sort=name/);
});

/**
 * How solid a computed colour is, 0 to 1. A colour that was mixed is written
 * `color(srgb 0 0 0 / 0)` by one engine and `rgba(0, 0, 0, 0)` by another.
 */
function alpha(colour: string): number {
  const given = /(?:\/|,)\s*([\d.]+)\)$/.exec(colour);
  return colour.startsWith("rgb(") || !given?.[1] ? 1 : Number(given[1]);
}

/** Whether this engine ties an animation to scrolling, which is how a sticky cell knows it is over something. */
const tiesToScroll = (page: import("@playwright/test").Page) =>
  page.evaluate(
    () => CSS.supports("animation-timeline: scroll()") && CSS.supports("animation-range: 0% 100%"),
  );

test("on a wide screen the actions stay at the end of the box that scrolls", async ({ page }) => {
  test.skip(
    !(await tiesToScroll(page)),
    "no scroll-driven animation here: the column scrolls away",
  );
  const scroll = page.locator("#members-scroll");
  const cell = page.locator("#members tbody .in-table-actions").first();
  const heading = page.locator("#members thead .in-table-actions");
  expect(await scroll.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
  const gap = () =>
    Promise.all(
      [cell, heading].map((part) =>
        part.evaluate((el) => {
          const box = el.closest(".in-table-scroll");
          if (!box) throw new Error("a table in a box");
          const inner = box.getBoundingClientRect().left + box.clientLeft + box.clientWidth;
          return Math.round(inner - el.getBoundingClientRect().right);
        }),
      ),
    );
  expect(await gap()).toEqual([0, 0]);
  // With more of the table to come there is a line down its side, and none at the end.
  const line = () => cell.evaluate((el) => getComputedStyle(el, "::before").opacity);
  expect(await line()).toBe("1");
  await scroll.evaluate((el) => el.scrollTo(el.scrollWidth, 0));
  await expect.poll(line).toBe("0");
  await scroll.evaluate((el) => el.scrollTo(30, 0));
  await expect.poll(() => scroll.evaluate((el) => el.scrollLeft)).toBe(30);
  expect(await gap()).toEqual([0, 0]);
  // It hides what passes under it, in the colour of its row.
  const row = page.locator("#members tbody tr").first();
  const plain = await style(cell, "background-color");
  expect(alpha(plain)).toBe(1);
  await row.locator(".in-checkbox").check();
  await page.mouse.move(0, 0);
  await expect(cell).not.toHaveCSS("background-color", plain);
});

test("actions over nothing are as see-through as any cell", async ({ page }) => {
  // A box as wide as its table: nothing scrolls, so nothing is ever under the column. The
  // fixture sets the width in a style attribute, which only `!important` gets past.
  await page.goto(
    withCss(
      "table",
      "#members-scroll { max-inline-size: none !important; inline-size: max-content; }",
    ),
  );
  const scroll = page.locator("#members-scroll");
  expect(await scroll.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  const cell = page.locator("#members tbody .in-table-actions").first();
  expect(alpha(await style(cell, "background-color"))).toBe(0);
  // Nor is there a line down its side. Where the column cannot stay, there is no line to ask about.
  if (await tiesToScroll(page)) {
    expect(await cell.evaluate((el) => getComputedStyle(el, "::before").opacity)).toBe("0");
  }
});

test("what opens from inside a pressed row is pressed as itself", async ({ page }) => {
  const pro = page.locator('#plans input[value="pro"]');
  await page.locator("#open-pro-note").click();
  const note = page.locator("#pro-note");
  await expect(note).toBeVisible();
  // A press on the words of the popover is a press inside it: it stays open, and the row is not picked.
  await press(page, page.locator("#pro-note-text"));
  await expect(note).toBeVisible();
  expect(await isChecked(pro)).toBe(false);
});

test("data-sticky=off on a table is off: its head scrolls away", async ({ page }) => {
  const heading = page.locator("#subscribers thead th").nth(1);
  await expect(heading).toHaveCSS("position", "sticky");
  await page.locator("#subscribers").evaluate((table) => {
    table.setAttribute("data-sticky", "off");
  });
  await expect(heading).not.toHaveCSS("position", "sticky");
});

test("actions marked data-sticky=off scroll away with their row", async ({ page }) => {
  const cell = page.locator("#unpinned tbody .in-table-actions");
  await expect(cell).toHaveCSS("position", "static");
  const scroll = page.locator("#unpinned").locator("xpath=..");
  expect(await scroll.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
  await expect(cell.getByRole("button", { name: "Open" })).not.toBeInViewport({ ratio: 1 });
});

test("a form among the actions sits in their line, and still sends", async ({ page }) => {
  const [open, remove] = await Promise.all([
    page.locator("#unpinned").getByRole("button", { name: "Open" }).boundingBox(),
    page.locator("#unpinned-remove").boundingBox(),
  ]);
  if (!open || !remove) throw new Error("not rendered");
  expect(remove.y).toBeCloseTo(open.y, 0);
  expect(remove.x).toBeGreaterThan(open.x + open.width);
  await page.locator("#unpinned-remove").click();
  await page.waitForURL(/removed=1/);
});

test("actions never make a row taller than its words do", async ({ page }) => {
  const [withActions, without] = await Promise.all([
    page.locator("#unpinned tbody tr").boundingBox(),
    page.locator("#left-alone tbody tr").boundingBox(),
  ]);
  // One line of words in each, and a small button in the first.
  expect(withActions?.height).toBeCloseTo(without?.height ?? 0, 0);
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 780 } });

  test("a table that asks for it is a list of cards, one for each row", async ({ page }) => {
    const table = page.locator("#members");
    const row = table.locator("tbody tr").first();
    await expect(table).toHaveCSS("display", "block");
    await expect(row).toHaveCSS("display", "grid");
    await expect(row).not.toHaveCSS("border-top-width", "0px");
    // The row's heading is its title, and every other cell is a line under it.
    const edges = async (part: string) => {
      const box = await row.locator(part).boundingBox();
      if (!box) throw new Error(`${part} is not rendered`);
      return { top: box.y, bottom: box.y + box.height };
    };
    const title = await edges("th");
    const role = await edges('[data-label="Role"]');
    const sent = await edges('[data-label="Messages"]');
    const actions = await edges(".in-table-actions");
    expect(role.top).toBeGreaterThanOrEqual(title.bottom);
    expect(sent.top).toBeGreaterThanOrEqual(role.bottom);
    expect(actions.top).toBeGreaterThanOrEqual(sent.bottom);
    // A cell says which column it is of, at the start, and what it holds is at the end.
    const cell = row.locator('[data-label="Role"]');
    expect(await cell.evaluate((el) => getComputedStyle(el, "::before").content)).toBe('"Role"');
    await expect(cell).toHaveCSS("text-align", "end");
    // The head is still there to be read out, and is not drawn.
    const head = await table.locator("thead").boundingBox();
    expect(head?.width).toBeLessThanOrEqual(1);
    await expect(table.locator("thead th").nth(3)).toHaveText("Role");
  });

  test("nothing of a card is wider than the screen", async ({ page }) => {
    const scroll = page.locator("#members-scroll");
    expect(await scroll.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
      ),
    ).toBe(true);
    // The buttons close the card, side by side and as wide as each other.
    const [edit, remove] = await Promise.all(
      ["Edit", "Remove"].map((name) =>
        page.locator("#members tbody tr").first().getByRole("button", { name }).boundingBox(),
      ),
    );
    expect(edit?.width).toBeCloseTo(remove?.width ?? 0, 0);
    expect(edit?.y).toBe(remove?.y);
  });

  test("a card is pressed as its checkbox, and its buttons as themselves", async ({ page }) => {
    test.skip(
      !(await stretchesRows(page)),
      "before Safari 27 a mark is pressed over its cell only",
    );
    const row = page.locator("#members tbody tr").nth(1);
    const box = row.locator(".in-checkbox");
    await press(page, row.locator('[data-label="Last seen"]'));
    expect(await isChecked(box)).toBe(true);
    await press(page, row.getByRole("button", { name: "Remove" }));
    expect(await isChecked(box)).toBe(true);
    // The ticked card says so with its edge, not only with its colour.
    const plain = await style(page.locator("#members tbody tr").first(), "border-top-color");
    await expect(row).not.toHaveCSS("border-top-color", plain);
  });

  test("a table of cards is still a table in the accessibility tree", async ({
    page,
    browserName,
  }) => {
    test.skip(
      browserName !== "chromium",
      "only Chromium hands a test its accessibility tree: here the cards are checked for their layout",
    );
    const table = page.locator("#members");
    await expect(table).toHaveCSS("display", "block");
    const session = await page.context().newCDPSession(page);
    const { root } = await session.send("DOM.getDocument", { depth: -1 });
    const { nodeId } = await session.send("DOM.querySelector", {
      nodeId: root.nodeId,
      selector: "#members",
    });
    const { nodes } = await session.send("Accessibility.queryAXTree", { nodeId });
    const roles = nodes.filter((node) => !node.ignored).map((node) => String(node.role?.value));
    const read = (role: string) => roles.filter((found) => found === role).length;
    // Every row, heading and cell of the markup is one to the browser, with its role.
    expect({
      table: read("table"),
      row: read("row"),
      columnheader: read("columnheader"),
      rowheader: read("rowheader"),
      cell: read("cell"),
    }).toEqual({
      table: 1,
      row: await table.locator("tr").count(),
      columnheader: await table.locator("thead th").count(),
      rowheader: await table.locator("tbody th").count(),
      cell: await table.locator("td").count(),
    });
  });

  test("a table that does not ask stays a table, and scrolls", async ({ page }) => {
    await expect(page.locator("#subscribers")).toHaveCSS("display", "table");
    await expect(page.locator("#subscribers tbody tr").first()).toHaveCSS("display", "table-row");
  });
});

test.describe("the width of a phone", () => {
  const table = "#members";
  const narrow = { width: 767, height: 780 };
  const wide = { width: 768, height: 780 };

  test("is 48rem: cards below it, a table from it on", async ({ page }) => {
    await page.setViewportSize(narrow);
    await expect(page.locator(table)).toHaveCSS("display", "block");
    await page.setViewportSize(wide);
    await expect(page.locator(table)).toHaveCSS("display", "table");
  });

  test("is the page's to set, in one variable on the root", async ({ page }) => {
    await page.goto(withCss("table", ":root { --in-mobile: 30rem; }"));
    await page.setViewportSize({ width: 480, height: 780 });
    await expect(page.locator(table)).toHaveCSS("display", "table");
    await page.setViewportSize({ width: 479, height: 780 });
    await expect(page.locator(table)).toHaveCSS("display", "block");
    // A desk is a phone too, if the page says so, and `0` is never one.
    await page.setViewportSize({ width: 1280, height: 780 });
    await page.goto(withCss("table", ":root { --in-mobile: 100rem; }"));
    await expect(page.locator(table)).toHaveCSS("display", "block");
    await page.setViewportSize({ width: 320, height: 780 });
    await page.goto(withCss("table", ":root { --in-mobile: 0rem; }"));
    await expect(page.locator(table)).toHaveCSS("display", "table");
  });

  test("is where a column of actions is left in its place", async ({ page }) => {
    test.skip(
      !(await tiesToScroll(page)),
      "no scroll-driven animation here: the column is in its place at any width",
    );
    // A table that is no cards, so that the column is all that changes.
    await page.goto(withCss("table", `${table} { display: table !important; }`));
    const cell = page.locator(`${table} tbody .in-table-actions`).first();
    await page.setViewportSize(wide);
    await expect(cell).toHaveCSS("position", "sticky");
    await page.setViewportSize(narrow);
    await expect(cell).not.toHaveCSS("position", "sticky");
  });

  test("is one answer, that a page can read for a layout of its own", async ({ page }) => {
    const css = "@container style(--in-narrow: 1px) { #members-scroll { order: 7; } }";
    await page.goto(withCss("table", css));
    const box = page.locator("#members-scroll");
    await page.setViewportSize(wide);
    await expect(box).toHaveCSS("order", "0");
    await page.setViewportSize(narrow);
    await expect(box).toHaveCSS("order", "7");
  });
});

test("on a wide screen a table that is cards on a phone is a table", async ({ page }) => {
  await expect(page.locator("#members")).toHaveCSS("display", "table");
  await expect(page.locator("#members tbody tr").first()).toHaveCSS("display", "table-row");
  const cell = page.locator('#members [data-label="Role"]').first();
  expect(await cell.evaluate((el) => getComputedStyle(el, "::before").content)).toBe("none");
});

test.describe("on a touch screen", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 780 } });

  test("a mark that stands alone answers a press beside it", async ({ page, browserName }) => {
    test.skip(browserName === "firefox", "Playwright cannot make Firefox a touch device");
    expect(await page.evaluate(() => matchMedia("(pointer: coarse)").matches)).toBe(true);
    const box = page.locator("#left-alone .in-checkbox");
    // Twelve pixels above a box sixteen tall: outside what is drawn, inside what a thumb needs.
    await press(page, box, { y: -20 });
    expect(await isChecked(box)).toBe(true);
    await press(page, box, { y: -30 });
    expect(await isChecked(box)).toBe(true);
  });
});
