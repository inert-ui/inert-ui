import { expect, test, type Page } from "@playwright/test";
import { style, withCss } from "./support.ts";

test.beforeEach(async ({ page }) => {
  await page.goto("/dialog");
});

test("the trigger opens it as a modal, with no script", async ({ page }) => {
  const dialog = page.locator("#edit");
  await expect(dialog).toBeHidden();
  await page.locator("#open-edit").click();
  await expect(dialog).toBeVisible();
  expect(await dialog.evaluate((el) => el.matches(":modal"))).toBe(true);
});

test("focus moves inside, Esc closes it, and focus returns to the trigger", async ({ page }) => {
  const trigger = page.locator("#open-edit");
  await trigger.focus();
  await page.keyboard.press("Enter");
  const dialog = page.locator("#edit");
  await expect(dialog).toBeVisible();
  expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true);

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("a button in a method=dialog form closes it", async ({ page }) => {
  await page.locator("#open-edit").click();
  await page.locator("#edit-cancel").click();
  await expect(page.locator("#edit")).toBeHidden();
  expect(page.url(), "nothing was submitted").not.toContain("?");
});

test("a button with command=close closes it", async ({ page }) => {
  await page.locator("#open-terms").click();
  await page.locator("#terms-close").click();
  await expect(page.locator("#terms")).toBeHidden();
});

test("a click outside does not close a dialog that asks for Esc and its buttons", async ({
  page,
}) => {
  await page.locator("#delete").evaluate((el) => el.setAttribute("closedby", "closerequest"));
  await page.locator("#open-delete").click();
  await page.mouse.click(8, 8);
  await expect(page.locator("#delete")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#delete")).toBeHidden();
});

test("a click outside closes it", async ({ page }) => {
  await page.locator("#open-edit").click();
  const supported = await page.evaluate(() => "closedBy" in HTMLDialogElement.prototype);
  test.skip(!supported, "closedby is not in this engine; Esc and the buttons still close it");
  await page.mouse.click(8, 8);
  await expect(page.locator("#edit")).toBeHidden();
});

test("the page behind does not scroll while it is open", async ({ page }) => {
  const root = page.locator("html");
  await expect(root).not.toHaveCSS("overflow-y", "hidden");
  await page.locator("#open-edit").click();
  await expect(root).toHaveCSS("overflow-y", "hidden");
  await page.keyboard.press("Escape");
  await expect(root).not.toHaveCSS("overflow-y", "hidden");
});

// A screenshot cannot show this: Playwright runs Chromium with its scrollbars hidden. What the
// page asks for is read here, and that it keeps its width was measured with the scrollbars drawn.
test("where the page scrolls, the room of its scrollbar is kept while a dialog is open", async ({
  page,
}) => {
  const timeline = await page.evaluate(() => CSS.supports("animation-timeline: scroll()"));
  test.skip(!timeline, "no scroll timeline here: the page is as wide as the window while open");
  const gutter = () =>
    page.evaluate(() => getComputedStyle(document.documentElement).scrollbarGutter);
  expect(await page.evaluate(() => document.documentElement.scrollHeight > innerHeight)).toBe(true);
  expect(await gutter()).toBe("auto");
  await page.locator("#open-edit").click();
  await expect.poll(gutter).toBe("stable");
  await page.keyboard.press("Escape");
  await expect.poll(gutter).toBe("auto");
});

test("on a page with nothing to scroll, no room is made for a scrollbar", async ({ page }) => {
  // The fixture without what makes it taller than the window.
  await page.goto(
    withCss("dialog", "main > section:not(:first-of-type), .tall { display: none; }"),
  );
  expect(await page.evaluate(() => document.documentElement.scrollHeight > innerHeight)).toBe(
    false,
  );
  const root = page.locator("html");
  await page.locator("#open-edit").click();
  await expect(root).toHaveCSS("overflow-y", "hidden");
  await expect(page.locator("#edit")).toBeVisible();
  // It had no scrollbar, so keeping room for one would move it.
  await expect(root).toHaveCSS("scrollbar-gutter", "auto");
});

test("a dialog is over the middle of the page, which is the window where no room is taken", async ({
  page,
}) => {
  const view = page.viewportSize();
  if (!view) throw new Error("no window");
  const middle = (id: string) =>
    page.locator(id).evaluate((el) => {
      const rect = el.getBoundingClientRect();
      return {
        dialog: rect.x + rect.width / 2,
        page: document.documentElement.getBoundingClientRect().width / 2,
      };
    });
  await page.locator("#open-edit").click();
  await expect(page.locator("#edit")).toBeVisible();
  const kept = await middle("#edit");
  expect(Math.abs(kept.dialog - kept.page)).toBeLessThan(0.5);
  // A page whose scrollbar has no width: the page is the window, and the dialog is in its middle.
  await page.goto(withCss("dialog", ":root { scrollbar-width: none; }"));
  await page.locator("#open-edit").click();
  await expect(page.locator("#edit")).toBeVisible();
  const none = await middle("#edit");
  expect(none.page).toBe(view.width / 2);
  expect(Math.abs(none.dialog - view.width / 2)).toBeLessThan(0.5);
});

test("long content scrolls inside the body, and the footer stays in view", async ({ page }) => {
  await page.locator("#open-terms").click();
  const body = page.locator("#terms-body");
  const scrolls = await body.evaluate((el) => el.scrollHeight > el.clientHeight);
  expect(scrolls).toBe(true);

  const dialog = await page.locator("#terms").boundingBox();
  const viewport = page.viewportSize();
  expect(dialog?.height).toBeLessThan(viewport?.height ?? 0);
  await expect(page.locator("#terms-close")).toBeInViewport();
  await expect(page.locator("#terms-title")).toBeInViewport();
});

test("a form inside submits from a button in the footer", async ({ page }) => {
  await page.locator("#open-edit").click();
  await page.locator("#display-name").fill("Vlad S");
  await page.locator("#edit-save").click();
  await page.waitForURL(/\?/);
  expect(new URL(page.url()).searchParams.get("name")).toBe("Vlad S");
});

test("free content is padded with no parts at all", async ({ page }) => {
  await page.locator("#open-delete").click();
  const dialog = await page.locator("#delete").boundingBox();
  const title = await page.locator("#delete-title").boundingBox();
  const inset = (title?.x ?? 0) - (dialog?.x ?? 0);
  expect(inset).toBeGreaterThan(16);
  // The first child sits one padding from the top: no extra heading margin on top of it.
  expect((title?.y ?? 0) - (dialog?.y ?? 0)).toBeCloseTo(inset, 0);
});

test("the width and the corners follow tokens", async ({ page }) => {
  const css = ":root { --in-dialog-width: 20rem; --in-radius-lg: 2px; }";
  await page.goto(withCss("dialog", css));
  await page.locator("#open-delete").click();
  const dialog = page.locator("#delete");
  await expect(dialog).toHaveCSS("border-top-left-radius", "2px");
  expect((await dialog.boundingBox())?.width).toBe(320);
});

test("data-backdrop=blur swaps the dark veil for a blurred one", async ({ page }) => {
  const backdrop = (id: string, property: string) =>
    page
      .locator(id)
      .evaluate((el, name) => getComputedStyle(el, "::backdrop").getPropertyValue(name), property);

  await page.locator("#open-delete").click();
  const dark = await backdrop("#delete", "background-color");
  expect(await backdrop("#delete", "backdrop-filter")).toBe("none");
  await page.keyboard.press("Escape");

  await page.locator("#open-blur").click();
  expect(await backdrop("#blur", "backdrop-filter")).toContain("blur(");
  expect(await backdrop("#blur", "background-color")).not.toBe(dark);
});

test("the close button sits in the top corner, closes the dialog, and is not what takes focus", async ({
  page,
}) => {
  await page.locator("#open-edit").click();
  const dialog = page.locator("#edit");
  const close = dialog.getByRole("button", { name: "Close" });
  await expect(
    page.locator("#display-name"),
    "the first field has focus, not the cross",
  ).toBeFocused();

  const [outer, inner, title] = await Promise.all([
    dialog.boundingBox(),
    close.boundingBox(),
    page.locator("#edit-title").boundingBox(),
  ]);
  if (!outer || !inner || !title) throw new Error("not rendered");
  expect(inner.x + inner.width, "at the end edge").toBeGreaterThan(outer.x + outer.width - 48);
  expect(
    Math.abs(inner.y + inner.height / 2 - (title.y + title.height / 2)),
    "level with the title",
  ).toBeLessThan(3);

  // Hovered, it gets a darker ground, as a ghost Button does.
  await expect(close).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await close.hover();
  await expect(close).not.toHaveCSS("background-color", "rgba(0, 0, 0, 0)");

  await close.click();
  await expect(dialog).toBeHidden();
});

test("a closing form written straight into a dialog puts its buttons at the end", async ({
  page,
}) => {
  await page.locator("#open-delete").click();
  const [outer, last] = await Promise.all([
    page.locator("#delete").boundingBox(),
    page.locator("#delete button").last().boundingBox(),
  ]);
  if (!outer || !last) throw new Error("not rendered");
  expect(outer.x + outer.width - (last.x + last.width)).toBeLessThan(40);
});

test("the footer runs to the edges of the dialog, on a ground of its own, under a line", async ({
  page,
}) => {
  await page.locator("#open-edit").click();
  const dialog = page.locator("#edit");
  const footer = dialog.locator(".in-dialog-footer");
  const [outer, inner] = await Promise.all([dialog.boundingBox(), footer.boundingBox()]);
  if (!outer || !inner) throw new Error("not rendered");
  // Within the dialog's one-pixel border on three sides.
  expect(inner.x - outer.x).toBeLessThanOrEqual(1);
  expect(outer.x + outer.width - (inner.x + inner.width)).toBeLessThanOrEqual(1);
  expect(outer.y + outer.height - (inner.y + inner.height)).toBeLessThanOrEqual(1);
  await expect(footer).not.toHaveCSS("border-top-width", "0px");
  expect(await style(footer, "background-color")).not.toBe(await style(dialog, "background-color"));
});

test("a footer inside the body, in the form with its fields, reaches the bottom edge too", async ({
  page,
}) => {
  await page.locator("#open-invite").click();
  const dialog = page.locator("#invite");
  const [outer, inner] = await Promise.all([
    dialog.boundingBox(),
    page.locator("#invite-footer").boundingBox(),
  ]);
  if (!outer || !inner) throw new Error("not rendered");
  expect(inner.x - outer.x).toBeLessThanOrEqual(1);
  expect(outer.x + outer.width - (inner.x + inner.width)).toBeLessThanOrEqual(1);
  expect(outer.y + outer.height - (inner.y + inner.height)).toBeLessThanOrEqual(1);
});

test("the title is larger and heavier than the text, and tokens restyle it and the footer", async ({
  page,
}) => {
  await page.locator("#open-edit").click();
  const title = page.locator("#edit-title");
  const size = (locator: typeof title) =>
    locator.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  expect(await size(title)).toBeGreaterThan(await size(page.locator("#edit-description")));
  await expect(title).toHaveCSS("font-weight", "600");

  await page.goto(
    withCss(
      "dialog",
      ":root { --in-dialog-title-size: 30px; --in-heading-weight: 800; --in-dialog-footer-bg: rgb(1, 2, 3); }",
    ),
  );
  await page.locator("#open-edit").click();
  await expect(page.locator("#edit-title")).toHaveCSS("font-size", "30px");
  await expect(page.locator("#edit-title")).toHaveCSS("font-weight", "800");
  await expect(page.locator("#edit .in-dialog-footer")).toHaveCSS(
    "background-color",
    "rgb(1, 2, 3)",
  );
});

test.describe("on a narrow screen", () => {
  test.use({ viewport: { width: 390, height: 780 } });

  test("it is a sheet: as wide as the page, against its bottom edge", async ({ page }) => {
    await page.locator("#open-edit").click();
    const dialog = page.locator("#edit");
    await expect(dialog).toBeVisible();
    const box = await dialog.evaluate((el) => {
      const rect = el.getBoundingClientRect();
      return {
        left: rect.left,
        width: rect.width,
        bottom: rect.bottom,
        top: rect.top,
        page: document.documentElement.getBoundingClientRect().width,
      };
    });
    // The page is the window less the room of its scrollbar, which is kept while a dialog is open.
    // A browser that draws no scrollbar has none to keep; the test browser hides its own and keeps
    // the room all the same. No desktop browser draws a scrollbar wider than 17px.
    expect(box.left).toBe(0);
    expect(box.width).toBe(box.page);
    expect(390 - box.page).toBeLessThanOrEqual(17);
    expect(box.bottom).toBe(780);
    expect(box.top, "the page still shows above it").toBeGreaterThan(0);
  });

  test("where the page's scrollbar has no width, the sheet is as wide as the window", async ({
    page,
  }) => {
    // No room is taken, so there is none to keep, in the test browser too.
    await page.goto(withCss("dialog", ":root { scrollbar-width: none; }"));
    await page.locator("#open-edit").click();
    const dialog = page.locator("#edit");
    await expect(dialog).toBeVisible();
    const box = await dialog.evaluate((el) => {
      const rect = el.getBoundingClientRect();
      return { left: rect.left, width: rect.width, bottom: rect.bottom };
    });
    expect(box.left).toBe(0);
    expect(box.width).toBe(390);
    expect(box.bottom).toBe(780);
  });

  test.describe("on a phone", () => {
    test.use({ hasTouch: true, isMobile: true });

    test("the sheet is as wide as the screen", async ({ page, browserName }) => {
      test.skip(browserName === "firefox", "Playwright cannot make Firefox a touch device");
      await page.goto("/dialog");
      await page.locator("#open-edit").click();
      const dialog = page.locator("#edit");
      await expect(dialog).toBeVisible();
      const box = await dialog.evaluate((el) => {
        const rect = el.getBoundingClientRect();
        return { left: rect.left, width: rect.width, bottom: rect.bottom };
      });
      // Its scrollbar lies over the page and takes no room, so there is none to keep.
      expect(box.left).toBe(0);
      expect(box.width).toBe(390);
      expect(box.bottom).toBe(780);
    });
  });

  test("its footer reaches the bottom edge, and its buttons share a height", async ({ page }) => {
    await page.locator("#open-edit").click();
    const footer = page.locator("#edit .in-dialog-footer");
    await expect(footer).toBeVisible();
    expect(await footer.evaluate((el) => el.getBoundingClientRect().bottom)).toBe(780);
    const heights = await footer
      .locator(".in-button")
      .evaluateAll((buttons) => buttons.map((button) => button.getBoundingClientRect().height));
    expect(new Set(heights).size).toBe(1);
  });

  test("its buttons are stacked, each as wide as the sheet, the confirming one on top", async ({
    page,
  }) => {
    await page.locator("#open-edit").click();
    const boxes = await page.locator("#edit .in-dialog-footer .in-button").evaluateAll((buttons) =>
      buttons.map((button) => {
        const { x, y, width } = button.getBoundingClientRect();
        return { id: button.id, x, y, width };
      }),
    );
    const [cancel, save] = boxes;
    if (!cancel || !save) throw new Error("two buttons were expected");
    expect(cancel.width).toBe(save.width);
    expect(cancel.x).toBe(save.x);
    expect(save.width).toBeGreaterThan(300);
    expect(save.y, "Save is above Cancel").toBeLessThan(cancel.y);
  });

  // What a long form or a long text does to a sheet. Added from here because no fixture is that long.
  const lengthen = (page: Page, selector: string) =>
    page.locator(selector).evaluate((el) => {
      const filler = document.createElement("div");
      filler.style.blockSize = "1200px";
      el.prepend(filler);
    });

  test("it is no taller than three quarters of the screen: the body scrolls, the footer stays", async ({
    page,
  }) => {
    await page.locator("#open-edit").click();
    await lengthen(page, "#edit .in-dialog-body");
    const dialog = page.locator("#edit");
    const rect = await dialog.evaluate((el) => {
      const { height, bottom } = el.getBoundingClientRect();
      return { height, bottom };
    });
    expect(rect.height).toBe(780 * 0.75);
    expect(rect.bottom).toBe(780);
    await page.locator("#edit .in-dialog-body").evaluate((el) => el.scrollTo(0, 400));
    const footer = await page
      .locator("#edit .in-dialog-footer")
      .evaluate((el) => el.getBoundingClientRect().bottom);
    expect(footer).toBe(780);
  });

  test("with no body the sheet scrolls and its closing form stays at the bottom edge", async ({
    page,
  }) => {
    await page.locator("#open-delete").click();
    await lengthen(page, "#delete");
    const dialog = page.locator("#delete");
    expect(await dialog.evaluate((el) => el.getBoundingClientRect().height)).toBe(780 * 0.75);
    const buttons = page.locator("#delete > form[method=dialog]");
    for (const top of [0, 300, 5000]) {
      await dialog.evaluate((el, y) => el.scrollTo(0, y), top);
      expect(await buttons.evaluate((el) => el.getBoundingClientRect().bottom)).toBe(780);
    }
  });

  test("a tap outside closes one with closedby=any", async ({ page }) => {
    await page.locator("#open-edit").click();
    await expect(page.locator("#edit")).toBeVisible();
    await page.mouse.click(195, 20);
    await expect(page.locator("#edit")).toBeHidden();
  });
});
