// The server-driven example, examples/sdui, as the Worker it is deployed as:
// the server describes a screen as JSON, the app prints one component for
// each block, and htmx carries the changes.
//
// Every test starts as a first visit. A first visit is the Free account, with
// one of the two upgrade offers by chance, so no test counts on which.
import { expect, test, type Locator, type Page } from "@playwright/test";

type Account = "New account" | "Free" | "Pro";

async function viewAs(page: Page, account: Account): Promise<void> {
  const button = page
    .getByRole("group", { name: "Viewing as" })
    .getByRole("button", { name: account, exact: true });
  await button.click();
  await expect(button).toHaveAttribute("aria-pressed", "true");
}

/** Where an element is on the page: its corner and its size, in whole pixels. */
const place = (locator: Locator): Promise<number[]> =>
  locator.evaluate((element) => {
    const box = element.getBoundingClientRect();
    return [box.x + scrollX, box.y + scrollY, box.width, box.height].map(Math.round);
  });

/** What the browser complains about: an error on the page, or one in the console. */
function watch(page: Page): string[] {
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") problems.push(message.text());
  });
  return problems;
}

/** Marks the page that is loaded, to tell whether a later answer loaded another. */
const mark = (page: Page) =>
  page.evaluate(() => {
    document.documentElement.dataset.same = "yes";
  });
const same = (page: Page) => expect(page.locator("html")).toHaveAttribute("data-same", "yes");

const subscribers = (page: Page) => page.getByRole("heading", { name: "Subscribers" });
const upgrade = (page: Page) => page.getByRole("button", { name: "Upgrade to Pro" });

test("one client, three accounts: the server writes another screen for each", async ({ page }) => {
  const problems = watch(page);
  await page.goto("/");
  await mark(page);

  await viewAs(page, "Free");
  await expect(upgrade(page)).toBeVisible();
  await expect(page.getByRole("heading", { name: "Team" })).toHaveCount(0);

  await viewAs(page, "Pro");
  await expect(upgrade(page)).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Team" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Scheduled" })).toBeVisible();
  await expect(page.locator("#plan")).toContainText("Pro plan");

  await viewAs(page, "New account");
  await expect(page.getByRole("heading", { name: "Get started" })).toBeVisible();
  await expect(page.getByText("Nobody is subscribed yet.")).toBeVisible();

  // htmx put each screen into the page that was already there.
  await same(page);
  expect(problems).toEqual([]);
});

test("an action is a name: the server runs it and writes the screen again, and nothing moves", async ({
  page,
}) => {
  await page.goto("/");
  await viewAs(page, "Free");
  await mark(page);
  const at = await place(subscribers(page));
  await expect(page.locator("#plan")).toContainText("15,400 of 20,000");

  await page.getByRole("button", { name: "Send to 3 subscribers" }).click();
  await expect(page.getByRole("status")).toHaveText("Sent to 3 subscribers.");
  // The side, the numbers and the meter are all written from the same account.
  await expect(page.locator("#plan")).toContainText("16,600 of 20,000");
  await expect(page.locator(".block-stats")).toContainText("16,600");
  await expect(page.locator(".block-meter")).toContainText("16,600 of 20,000");
  expect(await place(subscribers(page)), "nothing under the message moved").toEqual(at);

  // The plan runs out: the server says so as a problem, in the same place.
  for (const sent of ["17,800", "19,000"]) {
    await page.getByRole("button", { name: "Send to 3 subscribers" }).click();
    await expect(page.locator("#plan")).toContainText(`${sent} of 20,000`);
  }
  await page.getByRole("button", { name: "Send to 3 subscribers" }).click();
  await expect(page.getByRole("status").locator('.in-toast[data-variant="danger"]')).toHaveText(
    "The plan's messages are used up. Upgrade to send more.",
  );
  expect(await place(subscribers(page))).toEqual(at);
  await same(page);
});

test("Upgrade changes the account, so the server writes the Pro screen", async ({ page }) => {
  await page.goto("/");
  await viewAs(page, "Free");
  await upgrade(page).click();
  await expect(page.getByRole("status")).toHaveText("You are on Pro.");
  await expect(page.locator("#plan")).toContainText("Pro plan");
  await expect(page.locator("#plan")).toContainText("of 100,000");
  await expect(page.getByRole("heading", { name: "Team" })).toBeVisible();
  await expect(upgrade(page)).toHaveCount(0);

  // A menu block: a button that opens a list of actions.
  await page.getByRole("button", { name: "Plan", exact: true }).click();
  await page.getByRole("button", { name: "Go back to Free" }).click();
  await expect(page.getByRole("status")).toHaveText("You are on Free.");
  await expect(upgrade(page)).toBeVisible();
});

test("a row's button asks first; the form adds a row; a name that is taken is a problem", async ({
  page,
}) => {
  await page.goto("/");
  await viewAs(page, "Free");

  await page.getByRole("button", { name: "Remove Anna Kowalska" }).click();
  const question = page.getByRole("alertdialog", { name: "Remove this subscriber?" });
  await expect(question).toBeVisible();
  await question.getByRole("button", { name: "Remove" }).click();
  await expect(page.getByRole("status")).toHaveText("Anna Kowalska was removed.");
  await expect(page.getByRole("row", { name: /Anna Kowalska/ })).toHaveCount(0);

  await page.getByLabel("Name").fill("Jan Nowak");
  await page.getByRole("button", { name: "Add subscriber" }).click();
  await expect(page.getByRole("status").locator('.in-toast[data-variant="danger"]')).toHaveText(
    "Jan Nowak is already subscribed.",
  );

  await page.getByLabel("Name").fill("Zofia Nowa");
  await page.getByRole("button", { name: "Add subscriber" }).click();
  await expect(page.getByRole("status")).toHaveText("Zofia Nowa was added.");
  await expect(page.getByRole("status").locator('.in-toast[data-variant="danger"]')).toHaveCount(0);
  await expect(page.getByRole("row", { name: /Zofia Nowa/ })).toBeVisible();
});

test("an experiment: a visit is shown one of two offers, and the other on request", async ({
  page,
}) => {
  await page.goto("/");
  await viewAs(page, "Free");
  const alert = page.locator(".in-alert");
  const card = page.getByRole("heading", { name: "Pro", exact: true });
  const first = (await alert.count()) > 0 ? "alert" : "card";
  await expect(first === "alert" ? card : alert).toHaveCount(0);

  await page.getByRole("button", { name: "Show the other offer" }).click();
  await expect(first === "alert" ? card : alert).toBeVisible();
  await expect(first === "alert" ? alert : card).toHaveCount(0);
  // Either way the offer is the same action.
  await expect(upgrade(page)).toBeVisible();
});

test("a step of a new account is finished in place", async ({ page }) => {
  await page.goto("/");
  await viewAs(page, "New account");
  const at = await place(subscribers(page));
  const steps = page.locator(".block-checklist");
  await expect(steps.getByText("Done")).toHaveCount(0);

  await steps.getByRole("button", { name: "Confirm" }).click();
  await expect(page.getByRole("status")).toHaveText("The sender's address is confirmed.");
  await expect(steps.getByText("Done")).toHaveCount(1);
  expect(await place(subscribers(page)), "a finished step is as tall as one to do").toEqual(at);
});

const described = (blocks: unknown[]) => JSON.stringify({ blocks }, null, 2);

test("playground: the screen follows the description, and a broken one leaves it", async ({
  page,
}) => {
  const problems = watch(page);
  await page.goto("/playground");
  await mark(page);
  const json = page.locator("#json");
  const preview = page.locator("#preview");
  const wrong = page.locator("#problems");
  await expect(json).toHaveValue(/"type": "table"/);
  await expect(wrong).toHaveText("This description holds.");
  const at = await place(page.getByRole("button", { name: "Apply" }));

  await json.fill(described([{ type: "text", content: "Hello from the playground" }]));
  await expect(preview).toContainText("Hello from the playground");
  await expect(preview.getByRole("heading", { name: "Subscribers" })).toHaveCount(0);

  // A block that does not exist: where it is, and what would do.
  await json.fill(described([{ type: "tabel" }]));
  await expect(wrong).toContainText(
    'blocks[0].type: there is no block called "tabel". Did you mean "table"?',
  );
  await expect(preview, "the last screen that held stays").toContainText(
    "Hello from the playground",
  );
  expect(await place(page.getByRole("button", { name: "Apply" })), "and nothing moved").toEqual(at);

  // A key that is not in the vocabulary is turned down, not ignored.
  await json.fill(described([{ type: "text", content: "Hi", colour: "red" }]));
  await expect(wrong).toContainText('blocks[0]: "colour" is not something this takes');

  await json.fill(described([{ type: "alert", title: "Hi", variant: "loud" }]));
  await expect(wrong).toContainText(
    'blocks[0].variant: must be one of "info", "success", "warning", "danger".',
  );

  await json.fill("{ nope");
  await expect(wrong).toContainText("This is not JSON yet");

  await json.fill(described([{ type: "text", content: "Back again" }]));
  await expect(wrong).toHaveText("This description holds.");
  await expect(preview).toContainText("Back again");

  // All of it happened in one page, with the caret left in the field.
  await expect(json).toBeFocused();
  await same(page);
  expect(problems).toEqual([]);
});

test("playground: an action in the screen keeps the description that was typed", async ({
  page,
}) => {
  await page.goto("/playground");
  const json = page.locator("#json");
  const preview = page.locator("#preview");
  await json.fill(
    described([
      { type: "text", content: "My own screen" },
      {
        type: "table",
        source: "subscribers",
        columns: ["name"],
        rowActions: [{ label: "Remove", do: "subscribers.remove" }],
      },
    ]),
  );
  await expect(preview).toContainText("My own screen");
  await expect(preview.getByRole("columnheader", { name: "Country" })).toHaveCount(0);

  await preview.getByRole("button", { name: "Remove Jan Nowak" }).click();
  await expect(preview.getByRole("row", { name: /Jan Nowak/ })).toHaveCount(0);
  await expect(preview.getByRole("row", { name: /Anna Kowalska/ })).toBeVisible();
  await expect(preview).toContainText("My own screen");
  await expect(json).toHaveValue(/My own screen/);

  // Another account brings its own description, in place of what was typed.
  await viewAs(page, "Pro");
  await expect(json).toHaveValue(/"source": "team"/);
  await expect(json).not.toHaveValue(/My own screen/);
});

test("a description is read as any other input: nothing in it runs, and it has limits", async ({
  page,
  request,
}) => {
  const policy = (await request.get("/")).headers()["content-security-policy"];
  expect(policy).toContain("script-src 'self'");
  expect(policy).toContain("form-action 'self'");

  await page.goto("/playground");
  const json = page.locator("#json");
  const preview = page.locator("#preview");
  const wrong = page.locator("#problems");

  // Markup in a string is printed as the text it is.
  await json.fill(
    described([{ type: "text", content: "<img src=x onerror=alert(1)><b>bold</b>" }]),
  );
  await expect(preview.locator(".block-text")).toHaveText(
    "<img src=x onerror=alert(1)><b>bold</b>",
  );
  await expect(preview.locator(".block-text img, .block-text b")).toHaveCount(0);

  // An action is a name from the server's list, and nothing else.
  await json.fill(
    described([{ type: "card", title: "Hi", action: { label: "Go", do: "account.delete" } }]),
  );
  await expect(wrong).toContainText("blocks[0].action.do: must be one of");

  await json.fill(described(Array.from({ length: 61 }, () => ({ type: "text", content: "x" }))));
  await expect(wrong).toContainText(/61 blocks\. A screen takes 60|characters long/);

  await json.fill(described([{ type: "text", content: "x".repeat(4100) }]));
  await expect(wrong).toContainText("characters long. It can be 4000.");
});

test("without script: a screen is a page, an action is a form, and Apply sends the description", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL: baseURL ?? "" });
  const page = await context.newPage();
  await page.goto("/");
  await viewAs(page, "Pro");
  await expect(page.getByRole("heading", { name: "Team" })).toBeVisible();
  await viewAs(page, "Free");
  await page.getByRole("button", { name: "Send to 3 subscribers" }).click();
  await expect(page.getByRole("status")).toHaveText("Sent to 3 subscribers.");
  await expect(page.locator("#plan")).toContainText("16,600 of 20,000");

  await page.goto("/playground");
  await page.locator("#json").fill(described([{ type: "text", content: "Sent by the button" }]));
  await page.getByRole("button", { name: "Apply" }).click();
  await expect(page.locator("#preview")).toContainText("Sent by the button");

  await page.locator("#json").fill(described([{ type: "nothing" }]));
  await page.getByRole("button", { name: "Apply" }).click();
  await expect(page.locator("#problems")).toContainText('there is no block called "nothing"');
  await expect(page.locator("#preview")).toContainText("Sent by the button");
  await context.close();
});

test("a client that draws its own screen gets the same description, as JSON", async ({
  request,
}) => {
  const asked = await request.get("/", { headers: { accept: "application/json" } });
  expect(asked.headers()["content-type"]).toContain("application/json");
  const screen = (await asked.json()) as {
    blocks: { type: string; source?: string }[];
    data: { numbers: { label: string; value: string }[]; usage: { text: string } };
  };
  expect(screen.blocks.map((block) => block.type)).toEqual(
    expect.arrayContaining(["columns", "card", "accordion"]),
  );
  // The data a block names is beside the layout, not in it, and is ready to print.
  expect(screen.data.numbers.map((item) => item.label)).toEqual([
    "Subscribers",
    "Active",
    "Sent this month",
  ]);
  expect(screen.data.usage.text).toBe("15,400 of 20,000");

  const file = await request.get("/screen.json");
  expect(((await file.json()) as typeof screen).data.usage.text).toBe("15,400 of 20,000");
});

test("the Blocks page lists every block with a description and what it prints", async ({
  page,
}) => {
  await page.goto("/blocks");
  const blocks = page.locator("section.block-doc");
  await expect(blocks).toHaveCount(15);
  for (const block of await blocks.all()) {
    const type = (await block.getAttribute("id")) ?? "";
    await expect(block.locator("pre"), type).toContainText(`"type": "${type}"`);
    // Beside the description there is something printed from it.
    expect(await block.locator("div > :not(pre)").count(), type).toBeGreaterThan(0);
  }
  // An action on this page is answered by this page.
  await page.locator("#alert").getByRole("button", { name: "Upgrade to Pro" }).click();
  await expect(page.getByRole("status")).toHaveText("You are on Pro.");
  await expect(page).toHaveURL(/\/blocks$/);
});

test("a search engine is told what the app is, and which of its pages to list", async ({
  page,
  request,
}) => {
  await page.goto("/");
  await expect(page).toHaveTitle(
    "Server-driven UI with HTML: a live example built with inert-ui and htmx",
  );
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    /describes a screen as JSON/,
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://sdui.inertui.dev/",
  );
  await expect(page.getByRole("link", { name: "How it works" })).toHaveAttribute(
    "href",
    "https://inertui.dev/docs/server-driven-ui/",
  );

  expect(await (await request.get("/robots.txt")).text()).toContain(
    "Sitemap: https://sdui.inertui.dev/sitemap.xml",
  );
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap.match(/<loc>[^<]+<\/loc>/g)).toEqual([
    "<loc>https://sdui.inertui.dev/</loc>",
    "<loc>https://sdui.inertui.dev/playground</loc>",
    "<loc>https://sdui.inertui.dev/blocks</loc>",
  ]);
  for (const address of ["/", "/playground", "/blocks"])
    expect((await request.get(address)).headers()["x-robots-tag"], address).toBeUndefined();
  expect((await request.get("/screen.json")).headers()["x-robots-tag"]).toBe("noindex");
});

test("Reset puts the account back as it was on a first visit", async ({ page }) => {
  await page.goto("/");
  await viewAs(page, "Pro");
  await expect(upgrade(page)).toHaveCount(0);
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(upgrade(page)).toBeVisible();
  await expect(page.locator("#plan")).toContainText("15,400 of 20,000");
});

test.describe("with scripting off", () => {
  test.use({ javaScriptEnabled: false });

  test("an action's message is a toast on the page that comes back, and it leaves by itself", async ({
    page,
  }) => {
    await page.goto("/");
    await upgrade(page).first().click();
    const toast = page.locator("#flash .in-toast");
    await expect(toast).toBeVisible();
    await expect(toast).toHaveText("You are on Pro.");
    // Leaving is a CSS animation with a delay, so it needs no script.
    await expect(toast).toHaveAttribute("data-dismiss", "auto");
    await expect(toast).toHaveCSS("animation-name", "in-toast-leave");
  });
});
