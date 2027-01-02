// inertui.dev as built: the home page's components work without Starlight's
// script, the theme switch restyles the examples and nothing else, and the files
// for agents and crawlers are there.
import fs from "node:fs";
import path from "node:path";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { descriptions } from "../../components/index.ts";
import { search, site } from "../../site/src/data/copy.ts";
import { htmx } from "../../site/src/data/htmx.ts";
import { questions } from "../../site/src/data/questions.ts";
import { pages } from "../../site/src/generate/pages.ts";

/** The one address on another host that a page asks: GitHub's, for the star count. */
const github = `https://api.github.com/repos${new URL(site.repository).pathname}`;

// The tests do not ask GitHub: the request is stopped here. A test about the
// star count answers it itself.
test.beforeEach(async ({ page }) => {
  await page.route("https://api.github.com/**", (route) => route.abort());
});

test.describe("the home page, with scripting off", () => {
  test.use({ javaScriptEnabled: false });

  test("the hero has its two links", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Interactive UI primitives for server-rendered apps.",
    );
    await expect(page.getByRole("link", { name: "Get started" })).toHaveAttribute(
      "href",
      "/docs/installation/",
    );
    await expect(page.getByRole("link", { name: "Docs", exact: true }).last()).toHaveAttribute(
      "href",
      "/docs/",
    );
  });

  test("a dialog opens in the middle of the screen, and a menu beside its button", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Edit profile" }).click();
    const dialog = page.getByRole("dialog", { name: "Edit profile" });
    await expect(dialog).toBeVisible();
    const box = await dialog.boundingBox();
    const view = page.viewportSize();
    if (!box || !view) throw new Error("not rendered");
    // Starlight resets margins, which is what centres a modal.
    expect(Math.abs(box.x + box.width / 2 - view.width / 2)).toBeLessThan(2);
    await dialog.getByRole("button", { name: "Close" }).click();
    await expect(dialog).toBeHidden();

    const options = page.getByRole("button", { name: "Options" });
    await options.click();
    const item = page.getByRole("link", { name: "Settings" });
    await expect(item).toBeVisible();
    if (await page.evaluate(() => CSS.supports("anchor-name: --a"))) {
      const [from, to] = await Promise.all([options.boundingBox(), item.boundingBox()]);
      if (!from || !to) throw new Error("not rendered");
      expect(Math.abs(to.x - from.x)).toBeLessThan(24);
    }
  });

  test("light or dark follows the reader's setting", async ({ browser }) => {
    const ground = async (colorScheme: "light" | "dark") => {
      const context = await browser.newContext({ colorScheme, javaScriptEnabled: false });
      const page = await context.newPage();
      await page.goto("/");
      const colour = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
      await context.close();
      return colour;
    };
    expect(await ground("light")).not.toBe(await ground("dark"));
  });

  test("between the examples are notes on styling, motion and JavaScript, and the footer says whose it is and where to contribute", async ({
    page,
  }) => {
    await page.goto("/");
    // Each note is a line, a sentence, the code that does it and where to read on.
    for (const [link, href, code] of [
      ["How styling works", "/docs/styling/", "--in-accent"],
      ["How motion works", "/docs/styling/#motion", "--in-duration"],
      ["State and callbacks", "/docs/state/", "onInOpenChange"],
    ] as const) {
      const note = page.locator(".home-note").filter({ hasText: link });
      await expect(note.getByRole("link", { name: link })).toHaveAttribute("href", href);
      await expect(note.locator("pre")).toContainText(code);
    }
    const footer = page.locator(".site-footer");
    await expect(footer).toContainText("Vlad Shulha");
    await expect(footer.getByRole("link", { name: "Contribute on GitHub" })).toHaveAttribute(
      "href",
      site.repository,
    );
  });

  test("the labels of the table in the hero share one column", async ({ page }) => {
    await page.goto("/");
    const edges = await page
      .locator(".home-facts dd")
      .evaluateAll((cells) => cells.map((cell) => Math.round(cell.getBoundingClientRect().x)));
    expect(new Set(edges).size).toBe(1);
  });

  test("the table in the hero names each framework beside its mark", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".home-facts .mark")).toHaveText([
      "React",
      "Solid",
      "Astro",
      "Svelte",
      "Vue",
      "Web components",
      "htmx",
      "Plain HTML",
    ]);
    await expect(page.locator(".home-facts .mark svg")).toHaveCount(8);
  });

  test("the theme switch restyles every example and leaves the page alone", async ({ page }) => {
    await page.goto("/");
    const colour = (name: string, role: "button" | "link") =>
      page
        .getByRole(role, { name, exact: true })
        .first()
        .evaluate((el) => getComputedStyle(el).backgroundColor);
    // One example over the switch and one under it, and a button of the page itself.
    const examples = () =>
      Promise.all([colour("Save", "button"), colour("1", "link"), colour("Get started", "link")]);
    const [over, under, onPage] = await examples();
    await page.getByLabel("Ledger").check();
    const themed = await examples();
    expect(themed[0]).not.toBe(over);
    expect(themed[1]).not.toBe(under);
    expect(themed[2]).toBe(onPage);
  });

  test("an example names its component with a link to its page, and the HTML it is made of", async ({
    page,
  }) => {
    await page.goto("/");
    const tile = page
      .locator(".tile")
      .filter({ has: page.getByRole("heading", { name: "Dialog" }) });
    await expect(tile.getByRole("link", { name: "Dialog" })).toHaveAttribute(
      "href",
      "/docs/components/dialog/",
    );
    await expect(tile.locator(".tile-head code")).toHaveText("<dialog>");
    // The code beside the stage is what the first button is written as.
    await expect(tile.locator("pre")).toContainText("inTrigger");
    await expect(tile.getByRole("button", { name: "Publish project" })).toBeVisible();
    // Every tile's link goes to a page that was built.
    const links = await page
      .locator(".tile-head a")
      .evaluateAll((all) => all.map((a) => a.getAttribute("href") ?? ""));
    expect(links.length).toBeGreaterThan(15);
    const dist = path.resolve(import.meta.dirname, "../../site/dist");
    for (const link of links) {
      expect(fs.existsSync(path.join(dist, link, "index.html")), link).toBe(true);
    }
  });

  test("with scripting off the toast's tile holds a toast, printed open, and no button that needs the script", async ({
    page,
  }) => {
    await page.goto("/");
    const tile = page
      .locator(".tile")
      .filter({ has: page.getByRole("heading", { name: "Toast" }) });
    await expect(tile.getByRole("button", { name: "Send campaign" })).toBeHidden();
    const toast = tile.locator(".in-toast");
    await expect(toast).toBeVisible();
    await toast.getByRole("button", { name: "Dismiss" }).click();
    await expect(toast).toBeHidden();
  });

  test("the last row is three cards into the docs, each named for its page", async ({ page }) => {
    await page.goto("/");
    const cards = page.locator(".home-card");
    await expect(cards.locator(".home-card-line")).toHaveText([
      "Installation",
      "Introduction",
      "Components",
    ]);
    expect(await cards.evaluateAll((all) => all.map((a) => a.getAttribute("href")))).toEqual([
      "/docs/installation/",
      "/docs/",
      "/docs/components/",
    ]);
  });
});

test("a button that is a link keeps the library's colours inside Starlight", async ({ page }) => {
  await page.goto("/");
  const start = page.getByRole("link", { name: "Get started" });
  const [ground, text] = await start.evaluate((el) => {
    const style = getComputedStyle(el);
    return [style.backgroundColor, style.color];
  });
  expect(text, "its text can be read on its ground").not.toBe(ground);
});

test("the docs have a sidebar with the current page marked", async ({ page }) => {
  await page.goto("/docs/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Introduction");
  await expect(
    page.locator('nav[aria-label="Main"]').first().or(page.locator(".sidebar-content")).first(),
  ).toBeVisible();
  await expect(page.locator('.sidebar-content a[aria-current="page"]')).toHaveText("Introduction");
});

test("Installation has the command for the skills, and a card for each framework that leads to its page", async ({
  page,
  request,
}) => {
  await page.goto("/docs/installation/");
  await expect(page.locator("main")).toContainText("npx -y skills add");
  const cards = page.locator("main .marks-links a");
  await expect(cards).toHaveCount(8);
  await expect(page.locator("main .marks-links svg")).toHaveCount(8);
  const addresses = await cards.evaluateAll((all) => all.map((a) => a.getAttribute("href") ?? ""));
  expect(new Set(addresses).size).toBe(8);
  for (const address of addresses) expect((await request.get(address)).ok(), address).toBe(true);
});

test("each framework has a page of its own, with its import and a title that names it", async ({
  page,
}) => {
  const frameworks = [
    [
      "react",
      "React and Next.js",
      "inert-ui/react",
      /React UI library for Server Components and Next\.js/,
    ],
    ["solid", "Solid", "inert-ui/solid", /Solid 2/],
    ["astro", "Astro", "inert-ui/astro", /Astro/],
    ["svelte", "Svelte", "inert-ui/svelte", /Svelte 5 and SvelteKit/],
    ["vue", "Vue and Nuxt", "inert-ui/vue", /Vue 3 and Nuxt/],
    ["web-components", "Web components", "inert-ui/shadow", /web components and Lit/],
    ["html", "Plain HTML", "unpkg.com/inert-ui", /plain HTML/],
  ] as const;
  for (const [address, heading, text, title] of frameworks) {
    await page.goto(`/docs/${address}/`);
    await expect(page.getByRole("heading", { level: 1 }), address).toHaveText(heading);
    await expect(page.locator("main"), address).toContainText(text);
    await expect(page, address).toHaveTitle(title);
    await expect(page.locator('.sidebar-content a[aria-current="page"]'), address).toHaveText(
      heading,
    );
  }
  // The overview links to each of them.
  await page.goto("/docs/frameworks/");
  for (const [address] of frameworks) {
    await expect(page.locator(`main a[href="/docs/${address}/"]`).first(), address).toBeVisible();
  }
});

test("the FAQ's questions are its headings, and the same questions are in its head as data", async ({
  page,
}) => {
  await page.goto("/docs/faq/");
  const headings = await page.locator("main .sl-heading-wrapper h2").allInnerTexts();
  expect(headings).toEqual(questions.map((q) => q.question));
  const data = await page.locator('script[type="application/ld+json"]').textContent();
  const { "@graph": graph } = JSON.parse(data ?? "") as {
    "@graph": {
      "@type": string;
      mainEntity?: { name: string; acceptedAnswer: { text: string } }[];
    }[];
  };
  const faq = graph.find((thing) => thing["@type"] === "FAQPage");
  expect(faq?.mainEntity?.map((entity) => entity.name)).toEqual(headings);
  // An answer in the data is text: no Markdown is left in it.
  for (const entity of faq?.mainEntity ?? []) {
    expect(entity.acceptedAnswer.text, entity.name).not.toMatch(/[`[\]]|\]\(/);
    expect(entity.acceptedAnswer.text.length, entity.name).toBeGreaterThan(40);
  }
});

test("the comparison names each library and links to it", async ({ page }) => {
  await page.goto("/docs/compare/");
  await expect(page).toHaveTitle(/inert-ui vs shadcn\/ui/);
  const headings = await page.locator("main .sl-heading-wrapper h2").allInnerTexts();
  expect(headings).toEqual([
    "At a glance",
    "shadcn/ui",
    "Base UI and Radix",
    "daisyUI",
    "Basecoat",
    "Oat UI",
    "Pico CSS",
    "When inert-ui fits",
  ]);
  await expect(page.locator("main table tbody tr td:first-child")).toHaveText([
    "inert-ui",
    "shadcn/ui",
    "Base UI, Radix",
    "daisyUI",
    "Basecoat",
    "Oat UI",
    "Pico CSS",
  ]);
});

test("shadcn/ui and daisyUI each have a comparison of their own, named for what people search", async ({
  page,
}) => {
  const own = [
    [
      "shadcn",
      "inert-ui and shadcn/ui",
      /shadcn\/ui alternative without Tailwind/,
      "ui.shadcn.com",
    ],
    ["daisyui", "inert-ui and daisyUI", /daisyUI alternative without Tailwind/, "daisyui.com"],
  ] as const;
  for (const [address, heading, title, home] of own) {
    await page.goto(`/docs/compare/${address}/`);
    await expect(page.getByRole("heading", { level: 1 }), address).toHaveText(heading);
    await expect(page, address).toHaveTitle(title);
    await expect(page.locator(`main a[href^="https://${home}"]`).first(), address).toBeVisible();
    // Each says when the other library is the better choice, and names the month its facts were checked.
    await expect(page.locator("main .sl-heading-wrapper h2"), address).toContainText([
      "At a glance",
      "is the better choice",
      "When inert-ui fits",
    ]);
    await expect(page.locator("main"), address).toContainText(
      /checked against .* in December 2026/,
    );
    // The overview links to it.
    await page.goto("/docs/compare/");
    await expect(page.locator(`main a[href="/docs/compare/${address}/"]`).first()).toBeVisible();
  }
});

test("a guide is named for its search, is listed, and ends with a page that works with scripting off", async ({
  page,
  browser,
}) => {
  await page.goto("/docs/guides/");
  const links = await page
    .locator("main table a[href^='/docs/guides/']")
    .evaluateAll((all) => all.map((a) => a.getAttribute("href") ?? ""));
  expect(links).toEqual(["/docs/guides/bottom-sheet/"]);

  await page.goto("/docs/guides/bottom-sheet/");
  await expect(page).toHaveTitle("A bottom sheet in HTML and CSS, without JavaScript | inert-ui");
  const headings = await page.locator("main .sl-heading-wrapper h2").allTextContents();
  expect(headings.slice(-3)).toEqual(["Browser support", "The whole page", "With inert-ui"]);

  // The whole page, as the guide prints it, opened on a phone with scripting off.
  const source = fs.readFileSync(
    path.resolve(import.meta.dirname, "../../site/src/content/docs/docs/guides/bottom-sheet.mdx"),
    "utf8",
  );
  const whole = /## The whole page[^]*?```html\n([^]*?)\n```/.exec(source)?.[1];
  if (!whole) throw new Error("the guide has no whole page");
  const context = await browser.newContext({
    javaScriptEnabled: false,
    reducedMotion: "reduce",
    viewport: { width: 390, height: 780 },
  });
  const phone = await context.newPage();
  await phone.setContent(whole);
  await phone.getByRole("button", { name: "Delete draft" }).click();
  const sheet = phone.locator("dialog");
  await expect(sheet).toBeVisible();
  const box = await sheet.evaluate((el) => {
    const { x, width, bottom } = el.getBoundingClientRect();
    return { x, width, bottom };
  });
  expect(box).toEqual({ x: 0, width: 390, bottom: 780 });
  await phone.getByRole("button", { name: "Cancel" }).click();
  await expect(sheet).toBeHidden();
  await context.close();
});

test("robots.txt allows everything, and the files for agents exist", async ({ request }) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Allow: /");
  expect(robots).not.toContain("Disallow");
  expect(robots).toContain("Sitemap: https://inertui.dev/sitemap-index.xml");
  for (const file of ["/llms.txt", "/llms-full.txt", "/llms-small.txt"]) {
    const response = await request.get(file);
    expect(response.ok(), file).toBe(true);
    expect((await response.text()).length, file).toBeGreaterThan(100);
  }
});

test("no page asks another host for anything but the star count, and that once", async ({
  page,
}) => {
  const outside: string[] = [];
  page.on("request", (request) => {
    const host = new URL(request.url()).host;
    if (host !== "127.0.0.1:4308") outside.push(request.url());
  });
  await page.goto("/");
  await expect.poll(() => outside).toEqual([github]);
  // The answer is kept in the browser, so the next page does not ask again.
  await page.goto("/docs/");
  await page.goto("/docs/components/dialog/");
  expect(outside).toEqual([github]);
});

test.describe("a component page", () => {
  test("every component is on a page, and every prop of its own is shown there", async ({
    page,
  }) => {
    // One visit for every page: the time it may take grows with their number.
    test.setTimeout(30_000 + pages.length * 1_000);
    const documented = new Set(pages.flatMap((p) => p.components));
    expect(descriptions.map((d) => d.name).filter((name) => !documented.has(name))).toEqual([]);
    for (const p of pages) {
      await page.goto(`/docs/components/${p.name}/`);
      const text = await page.locator("main").innerText();
      for (const name of p.components) {
        const d = descriptions.find((x) => x.name === name);
        if (!d) throw new Error(`no component named ${name}`);
        const own = [
          ...Object.keys(d.variants ?? {}),
          ...Object.keys(d.wires ?? {}),
          ...Object.keys(d.parts ?? {}),
          ...(d.label ? [d.label.prop] : []),
          ...Object.keys(d.head?.parts ?? {}),
          ...Object.keys(d.callbacks ?? {}),
          ...Object.keys(d.composed?.props ?? {}),
        ];
        for (const prop of own) expect(text, `${p.name}: ${name}.${prop}`).toContain(prop);
      }
    }
  });

  test("the sections come in one order, and the API is last but for the standards", async ({
    page,
  }) => {
    await page.goto("/docs/components/dialog/");
    const headings = await page.locator("main .sl-heading-wrapper h2").allInnerTexts();
    expect(headings).toEqual([
      "Basic example",
      "Plain HTML",
      "Styling",
      "Examples",
      "Keyboard",
      "Accessibility",
      "Component API",
      "Standards",
    ]);
  });

  test("every component page has what a person writes: an example per framework", async ({
    page,
  }) => {
    // One visit for every page: the time it may take grows with their number.
    test.setTimeout(30_000 + pages.length * 1_000);
    for (const p of pages) {
      await page.goto(`/docs/components/${p.name}/`);
      const first = page.locator("main starlight-tabs").first();
      await expect(first, p.name).toBeVisible();
      await expect(first.getByRole("tab"), p.name).toHaveText([
        "React",
        "Solid",
        "Astro",
        "Svelte",
        "Vue",
      ]);
      // Each tab imports from its own framework's entry.
      await expect(first.locator("[role=tabpanel]"), p.name).toContainText([
        /inert-ui\/react|className=/,
        /inert-ui\/solid|class=/,
        /inert-ui\/astro|class=/,
        /inert-ui\/svelte|class=/,
        /inert-ui\/vue|class=/,
      ]);
    }
  });

  // The marks are set by the tabs' place in the row (site.css), so the order
  // checked above is what puts the right mark on the right name.
  test("each framework's tab carries a mark of its own", async ({ page }) => {
    await page.goto("/docs/components/button/");
    const marks = await page
      .locator("main starlight-tabs")
      .first()
      .getByRole("tab")
      .evaluateAll((tabs) =>
        tabs.map((tab) => getComputedStyle(tab, "::before").getPropertyValue("mask-image")),
      );
    expect(marks).toHaveLength(5);
    for (const mark of marks) expect(mark).toMatch(/^url\(/);
    expect(new Set(marks).size).toBe(5);
  });

  test("a code block has a copy button that is shown without the pointer on it", async ({
    page,
  }) => {
    await page.goto("/docs/components/button/");
    const copy = page.locator("main .expressive-code .copy button").first();
    await expect(copy).toBeVisible();
    await expect(copy).toHaveCSS("opacity", "1");
  });

  test("a confirm dialog starts on its cancel button, as its page says", async ({ page }) => {
    await page.goto("/docs/components/confirm-dialog/");
    await page.getByRole("button", { name: "Delete project" }).click();
    await expect(
      page.getByRole("alertdialog").getByRole("button", { name: "Cancel" }),
    ).toBeFocused();
  });

  test("the component on it works, with scripting off", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/docs/components/dialog/");
    await page.getByRole("button", { name: "Say hi" }).click();
    const dialog = page.getByRole("dialog", { name: "Hi!" });
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await context.close();
  });

  test("a framework chosen on one page is the one shown on the next", async ({ page }) => {
    await page.goto("/docs/components/dialog/");
    await page.getByRole("tab", { name: "Svelte" }).first().click();
    await page.goto("/docs/components/button/");
    await expect(page.getByRole("tab", { name: "Svelte" }).first()).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });
});

test("the top bar's links that stay on the site lead somewhere", async ({ page, request }) => {
  await page.goto("/");
  const links = await page
    .locator("header a[href^='/']")
    .evaluateAll((all) => all.map((a) => a.getAttribute("href") ?? ""));
  for (const href of new Set(links)) {
    expect((await request.get(href)).ok(), href).toBe(true);
  }
});

test("the recipes are twelve pages and a page that lists them, each named for htmx", async ({
  page,
}) => {
  await page.goto("/docs/recipes/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("htmx recipes");
  const links = await page
    .locator("main table a[href^='/docs/recipes/']")
    .evaluateAll((all) => all.map((a) => a.getAttribute("href") ?? ""));
  expect(links).toHaveLength(12);
  for (const href of links) {
    await page.goto(href);
    await expect(page.getByRole("heading", { level: 1 }), href).toContainText("htmx");
    // Under its title: its level, and the htmx it is written for.
    await expect(page.locator("main .level .in-badge").nth(1), href).toHaveText(
      `htmx ${htmx.major}`,
    );
    await expect(page.locator("main .sl-heading-wrapper h2"), href).toContainText([
      "The recipe",
      "How it works",
      "Without htmx",
      "What will catch you",
      "Recipe API",
    ]);
  }
});

test("Kitchen sink in the top bar opens a list of the three examples, with no script", async ({
  page,
}) => {
  await page.goto("/docs/recipes/");
  const list = page.locator("#kitchen-sinks");
  await expect(list).toBeHidden();
  await page.getByRole("button", { name: "Kitchen sink" }).click();
  await expect(list.getByRole("link", { name: "htmx" })).toHaveAttribute(
    "href",
    "https://htmx.inertui.dev",
  );
  await expect(list.getByRole("link", { name: "Server-driven UI" })).toHaveAttribute(
    "href",
    "https://sdui.inertui.dev",
  );
  await expect(list.getByRole("link", { name: "Next.js" })).toHaveAttribute(
    "href",
    /examples\/kitchen-sink$/,
  );
  await page.keyboard.press("Escape");
  await expect(list).toBeHidden();
});

test("server-driven UI has a page, a question and a line for agents, each with the live example", async ({
  page,
  request,
}) => {
  await page.goto("/docs/server-driven-ui/");
  await expect(page).toHaveTitle("Server-driven UI (SDUI) with HTML, htmx and inert-ui | inert-ui");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Server-driven UI");
  await expect(
    page.locator("main").getByRole("link", { name: "sdui.inertui.dev" }),
  ).toHaveAttribute("href", "https://sdui.inertui.dev");

  await page.goto("/docs/faq/");
  const question = page.getByRole("heading", { name: "Can I use it for server-driven UI?" });
  await expect(question).toBeVisible();

  const agents = await (await request.get("/llms.txt")).text();
  expect(agents).toContain("[Server-driven UI](https://inertui.dev/docs/server-driven-ui/)");
  expect(agents).toContain("[Server-driven UI example](https://sdui.inertui.dev)");
});

test("every recipe links to the page of the live example it runs on", async ({ page }) => {
  await page.goto("/docs/recipes/");
  const recipes = await page
    .locator("main table a[href^='/docs/recipes/']")
    .evaluateAll((links) => links.map((a) => a.getAttribute("href") ?? ""));
  expect(recipes).toHaveLength(12);
  for (const href of recipes) {
    await page.goto(href);
    await expect(
      page.getByRole("link", { name: "Try it in the live example" }),
      href,
    ).toHaveAttribute("href", /^https:\/\/htmx\.inertui\.dev\/(messages)?$/);
  }
});

test("no link inside the docs leads to a page that is not there", async ({ page, request }) => {
  const seen = new Set<string>();
  for (const start of [
    "/docs/",
    "/docs/components/",
    "/docs/recipes/",
    "/docs/frameworks/",
    "/docs/react/",
    "/docs/html/",
    "/docs/compare/",
    "/docs/faq/",
  ]) {
    await page.goto(start);
    const links = await page
      .locator("main a[href^='/'], .sidebar-content a[href^='/']")
      .evaluateAll((all) => all.map((a) => a.getAttribute("href") ?? ""));
    for (const href of links) seen.add(href.split("#")[0] ?? href);
  }
  for (const href of seen) expect((await request.get(href)).ok(), href).toBe(true);
});

test("llms.txt has a title, a summary, and every page of the docs with a link and a description", async ({
  request,
}) => {
  const text = await (await request.get("/llms.txt")).text();
  expect(text).toMatch(/^# inert-ui\n\n> .{40,}\n/);
  expect([...text.matchAll(/^## (.+)$/gm)].map((m) => m[1])).toEqual([
    "Getting started",
    "Frameworks",
    "Guides",
    "Components",
    "Forms",
    "Layout",
    "htmx recipes",
    "Reference",
    "Full text",
    "Optional",
  ]);
  // Below the first heading every list item is a link, then a colon, then a line about it.
  const items = text
    .slice(text.indexOf("\n## "))
    .split("\n")
    .filter((line) => line.startsWith("- "));
  const links = items.map((line) => /^- \[[^\]]+\]\((https:\/\/[^)\s]+)\): \S.+$/.exec(line)?.[1]);
  expect(links).not.toContain(undefined);
  for (const p of pages)
    expect(links, p.title).toContain(`${site.home}/docs/components/${p.name}/`);
  // Every address on this site is a page that was built.
  const own = links.filter((link): link is string => link?.startsWith(`${site.home}/`) === true);
  expect(own.length).toBeGreaterThan(pages.length + 10);
  for (const link of own) {
    expect((await request.get(new URL(link).pathname)).ok(), link).toBe(true);
  }
});

test("the file for agents names every component and every recipe", async ({ request }) => {
  const full = await (await request.get("/llms-full.txt")).text();
  for (const p of pages) expect(full, p.title).toContain(`\n# ${p.title}\n`);
  expect(full).toContain("\n# A modal dialog loaded with htmx\n");
  // The examples for each framework are in it, not only the first tab.
  for (const framework of ["react", "solid", "astro", "svelte", "vue"]) {
    expect(full).toContain(`from "inert-ui/${framework}"`);
  }
});

test.describe("what is built can be public as it is", () => {
  const dist = path.resolve(import.meta.dirname, "../../site/dist");
  const files = (dir: string): string[] =>
    fs
      .readdirSync(dir, { withFileTypes: true })
      .flatMap((entry) =>
        entry.isDirectory() ? files(path.join(dir, entry.name)) : [path.join(dir, entry.name)],
      );
  const text = (): [file: string, content: string][] =>
    files(dist)
      .filter((file) => /\.(html|css|js|txt|xml|json|svg)$/.test(file))
      .map((file) => [path.relative(dist, file), fs.readFileSync(file, "utf8")]);

  test("no page loads a script, a stylesheet, a font or a picture from another host", () => {
    const pagesBuilt = text().filter(([file]) => file.endsWith(".html"));
    expect(pagesBuilt.length).toBeGreaterThan(40);
    for (const [file, html] of pagesBuilt) {
      const loaded = [
        ...html.matchAll(/<(?:script|img|iframe|source|video|audio)\b[^>]*\ssrc="([^"]+)"/g),
        ...html.matchAll(
          /<link\b(?=[^>]*\brel="(?:stylesheet|preload|modulepreload|icon)")[^>]*\shref="([^"]+)"/g,
        ),
      ].map((match) => match[1] ?? "");
      expect(
        loaded.filter((address) => /^(https?:)?\/\//.test(address)),
        file,
      ).toEqual([]);
    }
    for (const [file, css] of text().filter(([name]) => name.endsWith(".css"))) {
      expect(css, file).not.toMatch(/url\(\s*["']?(https?:)?\/\//);
    }
  });

  test("nothing in it is private: no session, no key, no address of a person", () => {
    for (const [file, content] of text()) {
      expect(content, file).not.toMatch(/claude\.ai|session_[0-9A-Za-z]{8,}/);
      // The shapes of the keys that are most often pasted by mistake.
      expect(content, file).not.toMatch(
        /\b(sk-[A-Za-z0-9]{20,}|gh[pousr]_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16})\b/,
      );
      // Pages and the files for agents. The search library's own script names its translators.
      if (!/\.(html|txt|xml)$/.test(file)) continue;
      const addresses = [...content.matchAll(/[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.[A-Za-z]{2,}/g)]
        .map((match) => match[0])
        // Made-up people in examples, and packages named with a scope and a version.
        .filter((address) => !/@example\.com$/.test(address) && !/@\d/.test(address));
      expect(addresses, file).toEqual([]);
    }
  });
});

test.describe("what a search engine and a link preview read", () => {
  const dist = path.resolve(import.meta.dirname, "../../site/dist");
  const built = (address: string): string =>
    fs.readFileSync(
      path.join(dist, address, address.endsWith(".html") ? "" : "index.html"),
      "utf8",
    );
  /** The value of a tag in the head: the title's text, or a meta tag's content. */
  const read = (html: string, tag: string): string | undefined =>
    (tag === "title"
      ? /<title>([^<]*)<\/title>/
      : new RegExp(`<meta (?:name|property)="${tag}" content="([^"]*)"`)
    )
      .exec(html)?.[1]
      ?.replaceAll("&#39;", "'");
  const addresses = [
    "",
    "docs",
    "docs/installation",
    "docs/styling",
    "docs/recipes",
    "docs/recipes/click-to-edit",
    "docs/react",
    "docs/html",
    "docs/compare",
    "docs/compare/shadcn",
    "docs/compare/daisyui",
    "docs/guides",
    "docs/guides/bottom-sheet",
    "docs/components",
    ...pages.map((p) => `docs/components/${p.name}`),
  ];

  test("the home page's title and description say what the library is, in the words people search with", () => {
    const html = built("");
    expect(read(html, "title")).toBe(search.title);
    expect(read(html, "description")).toBe(search.description);
    expect(search.title).toContain("UI component library");
    expect(search.description).toContain("without client-side JavaScript");
    expect(read(html, "og:type")).toBe("website");
  });

  test("a component page's title names the frameworks, and its description is a full sentence", () => {
    for (const p of pages) {
      const html = built(`docs/components/${p.name}`);
      expect(read(html, "title"), p.name).toBe(
        `${p.title} UI component in HTML and CSS, for React, Solid, Astro, Svelte and Vue | inert-ui`,
      );
      const description = read(html, "description") ?? "";
      expect(description, p.name).toMatch(
        /\. Works without client-side JavaScript in React, Solid, Astro, Svelte, Vue and plain HTML\.$/,
      );
      expect(description.length, p.name).toBeGreaterThan(110);
      expect(read(html, "og:description"), p.name).toBe(description);
    }
  });

  test("every page has a picture for a link preview, and the picture is there", () => {
    const { path: file, width, height } = search.image;
    for (const address of [...addresses, "404.html"]) {
      const html = built(address);
      expect(read(html, "og:image"), address).toBe(`${site.home}${file}`);
      expect(read(html, "og:image:width"), address).toBe(String(width));
      expect(read(html, "og:image:alt"), address).toBe(search.image.alt);
    }
    // A PNG says its own size, in the first chunk after its signature.
    const png = fs.readFileSync(path.join(dist, file));
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([width, height]);
  });

  test("every page describes itself as data, and the trail in it leads to pages that exist", () => {
    for (const address of addresses) {
      const blocks = [
        ...built(address).matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g),
      ];
      expect(blocks, address).toHaveLength(1);
      const { "@graph": graph } = JSON.parse(blocks[0]?.[1] ?? "") as {
        "@graph": { "@type": string; itemListElement?: { name: string; item: string }[] }[];
      };
      expect(
        graph.map((thing) => thing["@type"]),
        address,
      ).toEqual(address ? ["BreadcrumbList", "TechArticle"] : ["WebSite", "SoftwareSourceCode"]);
      for (const step of graph[0]?.itemListElement ?? []) {
        expect(step.name, address).toBeTruthy();
        const page = new URL(step.item).pathname;
        expect(fs.existsSync(path.join(dist, page, "index.html")), step.item).toBe(true);
      }
    }
    expect(built("404.html")).not.toContain("application/ld+json");
  });

  test("the sitemap lists every page, and a date in it is a date", () => {
    const sitemap = fs.readFileSync(path.join(dist, "sitemap-0.xml"), "utf8");
    for (const address of addresses) {
      expect(sitemap, address).toContain(`<loc>${site.home}/${address ? `${address}/` : ""}</loc>`);
    }
    // A checkout without its history has no dates. With it, every page that is
    // committed has one: a page written since the last commit has none yet.
    const dates = [...sitemap.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((match) => match[1]);
    for (const date of dates) expect(Number.isNaN(Date.parse(date ?? ""))).toBe(false);
    if (dates.length) expect(sitemap).toContain(`<loc>${site.home}/</loc><lastmod>`);
  });

  test("the home page's sections are headings", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 2 })).toHaveText([
      "Overlays",
      "Styling",
      "Forms",
      "Data",
      "Motion",
      "JavaScript",
    ]);
    await expect(page.getByRole("heading", { level: 3 }).first()).toHaveText("Dialog");
  });
});

test("the home page's one command shows a toast in the corner of the screen, and its button closes it", async ({
  page,
}) => {
  await page.goto("/");
  const toast = page.locator("#home-toast");
  await expect(toast).toBeHidden();
  const show = page.getByRole("button", { name: "Send campaign" });
  await show.click();
  await expect(toast).toBeVisible();
  // It is over the page, not in the tile: it is where it was when the page has moved.
  const box = await toast.boundingBox();
  await page.mouse.wheel(0, 400);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  expect((await toast.boundingBox())?.y).toBe(box?.y);
  await toast.getByRole("button", { name: "Dismiss" }).click();
  await expect(toast).toBeHidden();
  // With the script the tile has the button alone.
  await expect(page.locator(".tile-unscripted .in-toast")).toBeHidden();
});

test("the theme button is one small square, and a press switches the scheme", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  const root = page.locator("html");
  const stored = () => page.evaluate(() => localStorage.getItem("starlight-theme"));
  await expect(root).toHaveAttribute("data-theme", "light");
  const toDark = page.getByRole("button", { name: "Switch to dark theme" }).first();
  const box = await toDark.boundingBox();
  expect(box?.width ?? 99).toBeLessThanOrEqual(32);
  await toDark.click();
  await expect(root).toHaveAttribute("data-theme", "dark");
  expect(await stored()).toBe("dark");
  // The choice outlives the page.
  await page.reload();
  await expect(root).toHaveAttribute("data-theme", "dark");
  // Back to the reader's own setting: nothing is kept, and the system decides again.
  await page.getByRole("button", { name: "Switch to light theme" }).first().click();
  await expect(root).toHaveAttribute("data-theme", "light");
  expect(await stored()).toBeNull();
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(root).toHaveAttribute("data-theme", "dark");
});

test("with scripting off there is no theme button, and the reader's setting decides", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false, colorScheme: "dark" });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.locator(".site-theme").first()).toBeHidden();
  expect(await page.locator("html").evaluate((el) => getComputedStyle(el).colorScheme)).toBe(
    "light dark",
  );
  await context.close();
});

test.describe("the Star button", () => {
  type Page = import("@playwright/test").Page;
  const count = (page: Page) => page.locator(".site-stars").first();
  /** GitHub's answer, and how many times it was asked. */
  async function answers(page: Page, status: number, body: object): Promise<() => number> {
    let asked = 0;
    await page.route(github, (route) => {
      asked += 1;
      return route.fulfill({ status, json: body });
    });
    return () => asked;
  }
  /** The count the page was built with: what is there with scripting off. */
  async function built(browser: import("@playwright/test").Browser): Promise<string> {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/");
    const text = (await page.locator(".site-stars").first().textContent())?.trim() ?? "";
    await context.close();
    return text;
  }

  test("shows the count of the moment, asked of GitHub", async ({ page }) => {
    await answers(page, 200, { stargazers_count: 4321 });
    await page.goto("/");
    await expect(count(page)).toHaveText("4.3k");
    await expect(count(page)).toBeVisible();
    // Every Star button on the page has it, the one in the narrow menu too.
    for (const text of await page.locator(".site-stars").allInnerTexts()) expect(text).toBe("4.3k");
  });

  test("the next page shows the same count without asking again", async ({ page }) => {
    const asked = await answers(page, 200, { stargazers_count: 87 });
    await page.goto("/");
    await expect(count(page)).toHaveText("87");
    await page.goto("/docs/");
    await expect(count(page)).toHaveText("87");
    expect(asked()).toBe(1);
  });

  test("keeps the count it was built with when GitHub refuses, and waits before it asks again", async ({
    page,
    browser,
  }) => {
    const before = await built(browser);
    // What GitHub answers a visitor who has asked 60 times in an hour.
    const asked = await answers(page, 403, { message: "API rate limit exceeded" });
    await page.goto("/");
    await expect.poll(asked).toBe(1);
    await expect(count(page)).toHaveText(before);
    // Built without a count, the place for it stays hidden.
    if (!before) await expect(count(page)).toBeHidden();
    await page.goto("/docs/");
    await expect(count(page)).toHaveText(before);
    expect(asked()).toBe(1);
  });
});

test("a page asks for its two typefaces at once, and the browser may keep them", async ({
  page,
  request,
}) => {
  // Without this the page is drawn in a fallback face and drawn again when
  // the face arrives, on every page: the top bar jumps as it changes width.
  for (const address of ["/", "/docs/recipes/"]) {
    await page.goto(address);
    const faces = await page
      .locator('link[rel="preload"][as="font"]')
      .evaluateAll((links) => links.map((link) => link.getAttribute("href") ?? ""));
    expect(faces, address).toHaveLength(2);
    const sheets = await page
      .locator('link[rel="stylesheet"]')
      .evaluateAll((links) => links.map((link) => link.getAttribute("href") ?? ""));
    const css = (
      await Promise.all(sheets.map(async (href) => (await request.get(href)).text()))
    ).join("");
    for (const face of faces) {
      expect((await request.get(face)).ok(), face).toBe(true);
      expect(css, `the stylesheet uses ${face}`).toContain(face);
    }
  }
  // A file with a hash in its name never changes, so it is not asked for again.
  const headers = await (await request.get("/_headers")).text();
  expect(headers).toMatch(
    /^\/_astro\/\*\n {2}Cache-Control: public, max-age=31536000, immutable$/m,
  );
});

// On a narrow screen the top bar has no room for its links. One button opens
// them in the library's own Drawer, with no script.
// What the home page must not do on any screen: move under the reader, or let
// something out of its box. A phone is where both were seen.
test.describe("the home page keeps its shape, with scripting off", () => {
  test.use({ javaScriptEnabled: false });

  /** Everything on the home page that reaches out of the box that holds it, as a line each. */
  const spills = (page: Page): Promise<string[]> =>
    page.evaluate(() => {
      const found: string[] = [];
      const view = document.documentElement.clientWidth;
      if (document.documentElement.scrollWidth > view) found.push("the page scrolls sideways");
      const name = (el: Element): string => `${el.tagName.toLowerCase()}.${el.className}`;
      // What is inside something that scrolls or clips is that thing's business.
      const held = (el: Element, stop: Element): boolean => {
        for (let up = el.parentElement; up && up !== stop; up = up.parentElement) {
          if (/auto|scroll|hidden|clip/.test(getComputedStyle(up).overflowX)) return true;
        }
        return false;
      };
      const boxes = ".home-hero, .home-facts, .home-head, .tile-stage, .home-code, .home-card";
      for (const box of document.querySelectorAll(boxes)) {
        const edge = box.getBoundingClientRect();
        const own = getComputedStyle(box);
        // A stage is held to its content box: what is in its padding has left its place.
        const padded = box.matches(".tile-stage, .home-code");
        const start = edge.left + (padded ? parseFloat(own.paddingLeft) : 0);
        const end = edge.right - (padded ? parseFloat(own.paddingRight) : 0);
        for (const el of box.querySelectorAll("*")) {
          if (el.closest("dialog:not([open]), [popover]:not(:popover-open), [inert]")) continue;
          const style = getComputedStyle(el);
          if (style.display === "none" || style.visibility === "hidden") continue;
          const r = el.getBoundingClientRect();
          if (!r.width || !r.height || held(el, box)) continue;
          if (r.right > end + 1 || r.left < start - 1) found.push(`${name(el)} in ${name(box)}`);
        }
      }
      return [...new Set(found)];
    });

  for (const width of [320, 360, 390, 430, 768, 1280]) {
    test(`at ${width}px nothing reaches out of its box, in either theme`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/");
      expect(await spills(page)).toEqual([]);
      await page.getByLabel("Ledger").check();
      expect(await spills(page)).toEqual([]);
    });
  }

  for (const width of [360, 1000]) {
    test(`at ${width}px a tab or a question that is pressed does not move the page`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/");
      const height = (): Promise<number> =>
        page.evaluate(() => document.documentElement.scrollHeight);
      const before = await height();
      const tile = (name: string): Locator =>
        page.locator(".tile").filter({ has: page.getByRole("heading", { name, exact: true }) });
      for (const tab of ["Password", "Team", "Account"]) {
        await tile("Tabs").getByLabel(tab, { exact: true }).check();
        expect(await height(), tab).toBe(before);
      }
      // A question opens by itself: the second and the third join the first, and all are open at once.
      const shown = tile("Accordion").locator(".in-accordion:not([inert])");
      const questions = shown.locator("summary");
      for (const at of [1, 2]) {
        await questions.nth(at).click();
        expect(await height(), `question ${at} opened`).toBe(before);
      }
      await expect(shown.locator("details[open]")).toHaveCount(3);
      // And closes by itself, down to none.
      for (const at of [2, 1, 0]) {
        await questions.nth(at).click();
        expect(await height(), `question ${at} closed`).toBe(before);
      }
      await expect(shown.locator("details[open]")).toHaveCount(0);
    });
  }

  test("the theme switch stays under the pointer when it is pressed", async ({ page }) => {
    await page.goto("/");
    // Where it is on the page, whatever part of the page is on screen.
    const top = (): Promise<number> =>
      page
        .locator(".home-theme")
        .evaluate((el) => Math.round(el.getBoundingClientRect().top + window.scrollY));
    const before = await top();
    await page.getByLabel("Ledger").check();
    expect(await top()).toBe(before);
  });

  test("on a phone the table is cards, and a code block has no button lying on its code", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto("/");
    const scroll = page.locator(".home .in-table-scroll");
    expect(await scroll.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    await expect(page.locator(".home .expressive-code .copy").first()).toBeHidden();
  });
});

test.describe("a narrow screen, with scripting off", () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 800 } });

  test("the home page has a menu button that opens the links of the top bar", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".site-nav")).toBeHidden();
    const open = page.getByRole("button", { name: "Menu" });
    await expect(open).toBeVisible();
    await open.click();
    const menu = page.getByRole("dialog", { name: "inert-ui" });
    await expect(menu).toBeVisible();
    await expect(menu.getByRole("link", { name: "Docs" })).toHaveAttribute(
      "href",
      "/docs/installation/",
    );
    await expect(menu.getByRole("link", { name: "Components" })).toBeVisible();
    await expect(menu.getByRole("link", { name: "GitHub" })).toHaveAttribute(
      "href",
      site.repository,
    );
    // Nothing is wider than the screen.
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
    await menu.getByRole("button", { name: "Close" }).click();
    await expect(menu).toBeHidden();
  });

  test("a docs page keeps the one menu button it had: the sidebar's", async ({ page }) => {
    await page.goto("/docs/installation/");
    await expect(page.locator(".site-burger")).toBeHidden();
  });
});

test("State and Commands are pages of the docs, and each links to the other", async ({ page }) => {
  await page.goto("/docs/state/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("State and callbacks");
  await expect(
    page.getByRole("main").getByRole("link", { name: "Commands", exact: true }),
  ).toHaveAttribute("href", "/docs/commands/");
  await page.goto("/docs/commands/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Commands");
  await expect(page.getByRole("main")).toContainText("--in-copy");
});

test("Styling lists the optional variables that several components read", async ({ page }) => {
  await page.goto("/docs/styling/");
  const table = page.getByRole("table").filter({ hasText: "--in-overlay" });
  await expect(table).toContainText("--in-heading-font");
  await expect(table).toContainText("--in-motion");
  await expect(page.getByRole("heading", { name: "Motion", exact: true })).toBeVisible();
});

test("the top bar's Star and npm links say where they lead, and their names hold their words", async ({
  page,
}) => {
  await page.goto("/");
  // Each has the mark of the place before its words. The name read out holds
  // the words that are seen, so a voice command for "Star" or "npm" finds it.
  const star = page.getByRole("link", { name: "Star inert-ui on GitHub" }).first();
  await expect(star).toContainText("Star");
  await expect(star.locator("svg")).toBeVisible();
  const npm = page.getByRole("link", { name: "inert-ui on npm" }).first();
  await expect(npm).toHaveText("npm");
  await expect(npm.locator("svg")).toBeVisible();
  // npm is a plain link, underlined. Star is a button.
  await expect(npm).toHaveCSS("text-decoration-line", "underline");
  await expect(star).toHaveClass(/in-button/);
});
