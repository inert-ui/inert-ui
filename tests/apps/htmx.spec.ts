// examples/htmx: the library with htmx, on an Astro server. One recipe per test.
// The list is kept in the visitor's cookie, so each test starts from the seeded
// one. A test still makes the subscriber it needs under a name of its own.
import { expect, test, type Locator, type Page } from "@playwright/test";
import { ATTRIBUTES } from "../../examples/htmx/src/hx.ts";
import { watch } from "./support.ts";

let count = 0;
const fresh = (engine: string) => `Test ${engine} ${Date.now()} ${count++}`;

async function addSubscriber(page: Page, name: string, country = "Spain", city = "Seville") {
  await page.getByRole("button", { name: "Add subscriber" }).click();
  const dialog = page.getByRole("dialog", { name: "Add subscriber" });
  await dialog.getByLabel("Name").fill(name);
  await dialog.getByLabel("Country").selectOption(country);
  await expect(dialog.getByLabel("City").locator("option").first()).toHaveAttribute(
    "value",
    country === "Spain" ? "Madrid" : "Tokyo",
  );
  await dialog.getByLabel("City").selectOption(city);
  await dialog.getByRole("button", { name: "Add", exact: true }).click();
  return dialog;
}

/** The numbers above the list, once htmx has fetched them: subscribers, active, messages sent. */
const numbers = (page: Page): Locator => page.locator("#stats dd");

async function readNumbers(page: Page): Promise<number[]> {
  await expect(numbers(page)).toHaveCount(3);
  return (await numbers(page).allTextContents()).map(Number);
}

const badge = (page: Page, name: string): Locator =>
  page.getByRole("row", { name }).locator(".in-badge");

/**
 * A mark on the document, and whether it is still there. It is gone when the
 * page is loaded again. An address in the history is no sign of a load: htmx
 * writes the page's own address there before its first swap, and asks the
 * server for the page on Back.
 */
const mark = (page: Page): Promise<void> =>
  page.evaluate(() => {
    (window as { same?: true }).same = true;
  });

const marked = (page: Page): Promise<boolean> =>
  page.evaluate(() => (window as { same?: true }).same === true);

/**
 * htmx is at rest: no request is out, and the last answer is in and working.
 * Where new content repeats an id, htmx waits a millisecond before it takes
 * the content over. No person is that fast; a test is.
 */
const settled = (page: Page): Promise<void> =>
  expect(page.locator(".htmx-request, .htmx-swapping, .htmx-settling, .htmx-added")).toHaveCount(0);

test("a dialog is opened by the browser and filled by htmx", async ({ page }) => {
  const problems = watch(page);
  await page.goto("/subscribers");
  await page.getByRole("button", { name: "Rename Anna Kowalska" }).click();
  const dialog = page.getByRole("dialog", { name: "Rename subscriber" });
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText("Wrocław, Poland");
  await expect(dialog.getByLabel("Name")).toHaveValue("Anna Kowalska");

  // Another row fills the same dialog.
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Rename Haruto Sato" }).click();
  await expect(dialog).toContainText("Osaka, Japan");
  expect(problems).toEqual([]);
});

test("View goes to the subscriber's page", async ({ page }) => {
  await page.goto("/subscribers");
  await page.getByRole("link", { name: "View Anna Kowalska" }).click();
  await expect(page).toHaveURL(/\/subscribers\/\d+\/details$/);
  await expect(page.getByRole("heading", { name: "Anna Kowalska" })).toBeVisible();
});

test("the second select is filled from the first", async ({ page }) => {
  await page.goto("/subscribers");
  await page.getByRole("button", { name: "Add subscriber" }).click();
  const dialog = page.getByRole("dialog", { name: "Add subscriber" });
  await expect(dialog.getByLabel("City").locator("option")).toHaveText([
    "Wrocław",
    "Kraków",
    "Gdańsk",
  ]);
  await dialog.getByLabel("Country").selectOption("Japan");
  await expect(dialog.getByLabel("City").locator("option")).toHaveText([
    "Tokyo",
    "Osaka",
    "Sapporo",
  ]);
  await expect(dialog, "the swap is inside the dialog, so it stays open").toBeVisible();
});

test("a form in a dialog shows the server's error and stays open, then closes on success", async ({
  page,
  browserName,
}) => {
  await page.goto("/subscribers");
  const taken = await addSubscriber(page, "Jan Nowak");
  await expect(taken.getByLabel("Name")).toHaveAccessibleDescription(/already subscribed/);
  await expect(taken).toBeVisible();
  await expect(taken.getByLabel("Country"), "what was chosen is kept").toHaveValue("Spain");
  await expect(taken.getByLabel("City")).toHaveValue("Seville");

  const name = fresh(browserName);
  await taken.getByLabel("Name").fill(name);
  await taken.getByRole("button", { name: "Add", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Add subscriber" })).toBeHidden();
  await expect(page.getByRole("status")).toHaveText(`${name} was added.`);
  await expect(page.getByRole("rowheader", { name })).toBeVisible();

  // The dialog that came back is a new one, closed and empty, and it opens again.
  await page.getByRole("button", { name: "Add subscriber" }).click();
  await expect(page.getByRole("dialog", { name: "Add subscriber" }).getByLabel("Name")).toHaveValue(
    "",
  );
});

test("renaming in the fetched dialog closes it with one hx-on line and refreshes the table", async ({
  page,
  browserName,
}) => {
  await page.goto("/subscribers");
  const name = fresh(browserName);
  await addSubscriber(page, name);
  await page.getByRole("button", { name: `Rename ${name}` }).click();
  const dialog = page.getByRole("dialog", { name: "Rename subscriber" });

  await dialog.getByLabel("Name").fill("Jan Nowak");
  await dialog.getByRole("button", { name: "Rename" }).click();
  await expect(dialog.getByLabel("Name")).toHaveAccessibleDescription(/already subscribed/);
  await expect(dialog).toBeVisible();

  await dialog.getByLabel("Name").fill(`${name} II`);
  await dialog.getByRole("button", { name: "Rename" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("rowheader", { name: `${name} II` })).toBeVisible();
  await expect(page.getByRole("status")).toHaveText(`Renamed to ${name} II.`);
});

test("the table is filtered while typing, and the address keeps up", async ({ page }) => {
  await page.goto("/subscribers");
  const search = page.getByLabel("Search by name");
  await search.pressSequentially("kowal");
  await expect(page.getByRole("rowheader")).toHaveText(["Anna Kowalska"]);
  await expect(page).toHaveURL(/q=kowal/);
  await expect(search, "the field was not swapped, so it keeps focus").toBeFocused();

  // The address answers with the whole page, filtered.
  await page.reload();
  await expect(page.getByRole("rowheader")).toHaveText(["Anna Kowalska"]);
  await expect(page.getByLabel("Search by name")).toHaveValue("kowal");
});

test("a row is removed after its ConfirmDialog, with no reload", async ({ page, browserName }) => {
  await page.goto("/subscribers");
  const name = fresh(browserName);
  await addSubscriber(page, name);
  await mark(page);

  await page.getByRole("button", { name: `Remove ${name}` }).click();
  const confirm = page.getByRole("alertdialog", { name: `Remove ${name}?` });

  // Cancel closes it and sends nothing.
  await confirm.getByRole("button", { name: "Cancel" }).click();
  await expect(confirm).toBeHidden();
  await expect(page.getByRole("rowheader", { name })).toBeVisible();

  await page.getByRole("button", { name: `Remove ${name}` }).click();
  await confirm.getByRole("button", { name: "Remove", exact: true }).click();
  await expect(page.getByRole("rowheader", { name })).toHaveCount(0);
  await expect(page.getByRole("status")).toHaveText(`${name} was removed.`);
  await expect(page).toHaveURL(/\/subscribers$/);
  expect(await marked(page), "the page was not loaded again").toBe(true);
});

test("the input's suggestions come from the server", async ({ page }) => {
  await page.goto("/subscribers");
  await page.getByLabel("Find a subscriber").pressSequentially("sat");
  await expect(page.locator("#names option")).toHaveCount(1);
  await expect(page.locator("#names option")).toHaveAttribute("value", "Haruto Sato");
});

test("a field is checked by the server when it is left, and the form is not sent", async ({
  page,
  browserName,
}) => {
  await page.goto("/subscribers");
  await page.getByRole("button", { name: "Add subscriber" }).click();
  const dialog = page.getByRole("dialog", { name: "Add subscriber" });
  await dialog.getByLabel("Name").fill("Jan Nowak");
  await dialog.getByLabel("Country").focus();
  await expect(dialog.getByLabel("Name")).toHaveAccessibleDescription(/already subscribed/);
  await expect(dialog.getByLabel("Name"), "what was typed is kept").toHaveValue("Jan Nowak");
  await expect(dialog, "only the field was swapped, so the dialog stays open").toBeVisible();

  await dialog.getByLabel("Name").fill(fresh(browserName));
  await dialog.getByLabel("Country").focus();
  await expect(dialog.getByLabel("Name")).toHaveAccessibleDescription("Nobody has this name yet.");
  await expect(page.locator("#flash"), "nothing was added").toBeEmpty();
});

test("the numbers arrive after the page and keep up with the list", async ({
  page,
  browserName,
}) => {
  await page.goto("/subscribers");
  const [total = 0, active = 0] = await readNumbers(page);
  await expect(page, "the numbers come from another page, and its title stays there").toHaveTitle(
    /^Subscribers · Letters/,
  );
  const name = fresh(browserName);
  await addSubscriber(page, name);
  await expect(numbers(page).nth(0)).toHaveText(String(total + 1));
  await expect(numbers(page).nth(1)).toHaveText(String(active + 1));

  await page.getByRole("button", { name: `Remove ${name}` }).click();
  await page
    .getByRole("alertdialog", { name: `Remove ${name}?` })
    .getByRole("button", { name: "Remove", exact: true })
    .click();
  await expect(numbers(page).nth(0)).toHaveText(String(total));
});

test("a change that arrives while the numbers are loading is asked for after them", async ({
  page,
}) => {
  const asked: string[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname === "/stats") asked.push(request.url());
  });
  const first = page.waitForRequest((request) => new URL(request.url()).pathname === "/stats");
  await page.goto("/subscribers");
  await first;
  // The server takes 300 ms over the numbers. The list changes before they are back.
  await page.evaluate(() =>
    document.body.dispatchEvent(new CustomEvent("subscribers-changed", { bubbles: true })),
  );
  await expect(numbers(page)).toHaveCount(3);
  await expect.poll(() => asked.length, "the numbers were asked for again").toBe(2);
  await settled(page);
  expect(asked, "and only once more").toHaveLength(2);
});

test("one form pauses and resumes the rows that are ticked", async ({ page, browserName }) => {
  await page.goto("/subscribers");
  const name = fresh(browserName);
  await addSubscriber(page, name);
  await expect(badge(page, name)).toHaveText("Active");
  // The numbers ask the server again after the add. Read them once that is done.
  await settled(page);
  const [, active = 0] = await readNumbers(page);
  const pause = page.getByRole("button", { name: "Pause" });

  // The message is a toast, put inside the corner that is in the page. A mark
  // on that corner is still there afterwards: it was filled, not replaced.
  const status = page.locator("#flash");
  await status.evaluate((element) => element.setAttribute("data-same", ""));

  // Nothing ticked: the server says so and changes nothing.
  await pause.click();
  await expect(status).toHaveText("Tick at least one subscriber.");
  // It is the reader's to put right: it is drawn as a danger and stays until it is closed.
  const problem = status.locator('.in-toast[data-variant="danger"]');
  await expect(problem).toBeVisible();
  await expect(problem).not.toHaveAttribute("data-dismiss");
  await problem.getByRole("button", { name: "Dismiss" }).click();
  await expect(problem).toBeHidden();
  await expect(status, "the live region itself stays").toHaveAttribute("data-same", "");

  await page.getByLabel(`Tick ${name}`).check();
  await pause.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("status")).toHaveText("1 paused.");
  // What went well says so and leaves by itself.
  await expect(page.getByRole("status").locator(".in-toast")).toHaveAttribute(
    "data-variant",
    "success",
  );
  await expect(page.getByRole("status").locator(".in-toast")).toHaveAttribute(
    "data-dismiss",
    "auto",
  );
  await expect(badge(page, name)).toHaveText("Paused");
  await expect(page.getByLabel(`Tick ${name}`), "the table came back fresh").not.toBeChecked();
  await expect(pause, "focus is on the button that was pressed, in the new table").toBeFocused();
  await expect(numbers(page).nth(1)).toHaveText(String(active - 1));
  await settled(page);

  await page.getByLabel(`Tick ${name}`).check();
  await page.getByRole("button", { name: "Resume" }).click();
  await expect(page.getByRole("status")).toHaveText("1 resumed.");
  await expect(badge(page, name)).toHaveText("Active");
});

test("a card turns into its form and back, in place, and focus follows", async ({
  page,
  browserName,
}) => {
  await page.goto("/messages");
  await mark(page);
  const card = page.locator("#sender");
  const edit = card.getByRole("link", { name: "Edit" });
  const from = card.getByLabel("From");
  const replies = card.getByLabel("Replies go to");

  // htmx gives focus to `autofocus` once the new content works, so a focused
  // field also says the form is ready to be sent by htmx.
  await edit.click();
  await expect(from, "focus moves into the form").toBeFocused();
  await card.getByRole("link", { name: "Cancel" }).click();
  await expect(edit, "and back to the link when the card returns").toBeFocused();

  // The browser stops a bad address before it is sent. Take its check away to see the server's.
  await page.keyboard.press("Enter");
  await expect(from).toBeFocused();
  await from.fill(`Acme ${browserName}`);
  await replies.evaluate((input) => input.setAttribute("type", "text"));
  await replies.fill("nobody");
  await page.keyboard.press("Enter");
  await expect(replies).toHaveAccessibleDescription(/Enter an email address/);
  await expect(replies, "focus is on the field to correct").toBeFocused();
  // Focus is back on the field a millisecond before htmx has the new form.
  // Enter sent in that time is a plain submit.
  await settled(page);
  await expect(from, "what was typed is kept").toHaveValue(`Acme ${browserName}`);

  await replies.fill(`${browserName}@example.com`);
  await page.keyboard.press("Enter");
  await expect(card).toContainText(`Acme ${browserName}, replies to ${browserName}@example.com`);
  await expect(edit).toBeFocused();
  await expect(page).toHaveURL(/\/messages$/);
  expect(await marked(page), "the page was not loaded again").toBe(true);
});

test("the pages of a table are swapped in, the address keeps up and focus stays", async ({
  page,
}) => {
  await page.goto("/messages");
  await mark(page);
  const first = page.locator("#history tbody th").first();
  const onPageOne = await first.textContent();
  const current = page.locator("#history [aria-current=page]");

  await page.locator("#history-next").focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/page=2/);
  await expect(first).not.toHaveText(onPageOne ?? "");
  await expect(current).toHaveText("2");
  await expect(page.locator("#history-next"), "the link that was pressed").toBeFocused();
  await settled(page);

  // The links that were swapped in work the same way, and Back undoes them.
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/page=3/);
  await expect(current).toHaveText("3");
  await page.goBack();
  await expect(page).toHaveURL(/page=2/);
  await expect(current).toHaveText("2");
  expect(await marked(page), "the page was not loaded again").toBe(true);

  // The address answers with the whole page, on page two.
  await page.reload();
  await expect(page.getByRole("link", { name: "2", exact: true })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await expect(first).not.toHaveText(onPageOne ?? "");
});

test("a progress bar follows a message going out, then the history has it", async ({
  page,
  browserName,
}) => {
  await page.goto("/messages");
  const subject = `Hello from ${browserName} ${String(Date.now())}`;

  // A subject of spaces passes the browser's check and fails the server's.
  await page.getByLabel("Subject").fill("   ");
  await page.getByRole("button", { name: "Send to everyone active" }).click();
  await expect(page.getByLabel("Subject")).toHaveAccessibleDescription(/Enter a subject/);

  await page.getByLabel("Subject").fill(subject);
  await page.getByRole("button", { name: "Send to everyone active" }).click();
  const bar = page.getByRole("progressbar");
  await expect(bar).toBeVisible();
  await expect(bar).toHaveAccessibleName(new RegExp(`Sending “${subject}”`));

  await expect(page.getByRole("status")).toContainText(`“${subject}” went out to`, {
    timeout: 15_000,
  });
  await expect(bar, "the asking stopped and the form is back").toHaveCount(0);
  await expect(page.getByLabel("Subject")).toHaveValue("");
  await expect(page.locator("#history tbody th").first()).toHaveText(subject);
});

/** Where an element is on the page: its corner and its size, in whole pixels. */
const place = (locator: Locator): Promise<number[]> =>
  locator.evaluate((element) => {
    const box = element.getBoundingClientRect();
    return [box.x + scrollX, box.y + scrollY, box.width, box.height].map(Math.round);
  });

test("nothing on the Messages page moves when the server answers", async ({
  page,
  browserName,
}) => {
  await page.goto("/messages");
  const sent = page.getByRole("heading", { name: "Sent" });
  const one = page.locator("#history-1");
  const links = page.locator("#history nav");
  const button = page.getByRole("button", { name: "Send to everyone active" });
  const at = {
    sent: await place(sent),
    one: await place(one),
    links: await place(links),
    button: await place(button),
  };

  // The pages of the table: Previous and Next are always there, and the last
  // page is as tall as the first.
  await expect(page.locator("#history-previous")).toHaveAttribute("aria-disabled", "true");
  const last = page.locator("#history nav a[href]").last();
  await page.locator("#history-next").click();
  await expect(page.locator("#history-previous")).toHaveAttribute("href", "?page=1");
  expect(await place(one), "the numbers stay where they were").toEqual(at.one);
  while ((await page.locator("#history-next").getAttribute("href")) !== null) {
    await page.locator("#history-next").click();
    await settled(page);
  }
  await expect(last).toHaveAttribute("aria-current", "page");
  expect(await place(one), "on the last page too").toEqual(at.one);
  expect(await place(links), "and the links are under a table of the same height").toEqual(
    at.links,
  );
  // Focus goes to the link that was pressed, though it leads nowhere now.
  const current = page.locator("#history [aria-current=page]");
  await page.locator("#history-2").click();
  await expect(current).toHaveText("2");
  await settled(page);
  await page.locator("#history-previous").focus();
  await page.keyboard.press("Enter");
  await expect(current).toHaveText("1");
  await expect(page.locator("#history-previous")).toBeFocused();

  // A subject the server turns down: its message has a line that was kept.
  await page.getByLabel("Subject").fill("   ");
  await button.click();
  await expect(page.getByLabel("Subject")).toHaveAccessibleDescription(/Enter a subject/);
  expect(await place(button), "the button stays beside the field").toEqual(at.button);
  expect(await place(sent)).toEqual(at.sent);

  // A message going out: the progress takes the form's box, and the message
  // at the end has its place beside the title.
  await page.getByLabel("Subject").fill(`Still ${browserName} ${String(Date.now())}`);
  await button.click();
  await expect(page.getByRole("progressbar")).toBeVisible();
  expect(await place(sent), "while it goes out").toEqual(at.sent);
  await expect(page.getByRole("status")).toContainText("went out to", { timeout: 15_000 });
  await expect(page.getByRole("progressbar")).toHaveCount(0);
  expect(await place(sent), "and after").toEqual(at.sent);
  expect(await place(button)).toEqual(at.button);
});

test("nothing on the Subscribers page moves when the server answers", async ({
  page,
  browserName,
}) => {
  await page.goto("/subscribers");
  await expect(numbers(page)).toHaveCount(3);
  const stats = page.locator("#stats");
  const at = await place(stats);

  // A message is a toast over the page, so it takes no room in it.
  await page.getByRole("button", { name: "Pause" }).click();
  await expect(page.getByRole("status")).toHaveText("Tick at least one subscriber.");
  expect(await place(stats), "nothing under the title moved").toEqual(at);

  // The server's word on a name arrives under the field, in a line that was kept.
  await page.getByRole("button", { name: "Add subscriber" }).click();
  const add = page.getByRole("dialog", { name: "Add subscriber" });
  const before = await place(add);
  const name = fresh(browserName);
  await add.getByLabel("Name").fill(name);
  await add.getByLabel("Country").focus();
  await expect(add.getByLabel("Name")).toHaveAccessibleDescription("Nobody has this name yet.");
  expect(await place(add), "the dialog did not grow or move").toEqual(before);

  // The message after an action has its place beside the title.
  await add.getByRole("button", { name: "Add", exact: true }).click();
  await expect(page.getByRole("status")).toHaveText(`${name} was added.`);
  expect(await place(stats), "nothing under the title moved").toEqual(at);

  // A dialog that is filled after it opens is as tall before as after.
  await page.route("**/subscribers/*", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    await route.continue();
  });
  await page.getByRole("button", { name: `Rename ${name}` }).click();
  const view = page.getByRole("dialog", { name: "Rename subscriber" });
  await expect(view).toContainText("Loading");
  const loading = await place(view);
  await expect(view.getByLabel("Name")).toHaveValue(name);
  expect(await place(view), "the dialog did not grow or move").toEqual(loading);
});

test("a field that gets focus from the server has its caret at the end", async ({ page }) => {
  await page.goto("/messages");
  await page.locator("#sender").getByRole("link", { name: "Edit" }).click();
  const from = page.locator("#sender").getByLabel("From");
  await expect(from).toBeFocused();
  const caret = await from.evaluate((input: HTMLInputElement) => [
    input.selectionStart,
    input.selectionEnd,
    input.value.length,
  ]);
  expect(caret[0]).toBe(caret[2]);
  expect(caret[1]).toBe(caret[2]);
});

test("a search engine is told what the app is, and which of its pages to list", async ({
  page,
  request,
}) => {
  await page.goto("/?period=7");
  await expect(page).toHaveTitle("Letters: a live htmx example app built with inert-ui");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    /twelve htmx recipes/,
  );
  // The page's own address, without the filter.
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://htmx.inertui.dev/",
  );
  await expect(page.getByRole("link", { name: "Recipes" })).toHaveAttribute(
    "href",
    "https://inertui.dev/docs/recipes/",
  );

  // A crawler is told where the three pages are.
  expect(await (await request.get("/robots.txt")).text()).toContain(
    "Sitemap: https://htmx.inertui.dev/sitemap.xml",
  );
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap.match(/<loc>[^<]+<\/loc>/g)).toEqual([
    "<loc>https://htmx.inertui.dev/</loc>",
    "<loc>https://htmx.inertui.dev/subscribers</loc>",
    "<loc>https://htmx.inertui.dev/messages</loc>",
  ]);

  // The three pages of the app are listed. A part, or a form of its own, is not.
  for (const address of ["/", "/subscribers", "/messages"])
    expect((await request.get(address)).headers()["x-robots-tag"], address).toBeUndefined();
  for (const address of ["/sender", "/stats", "/parts/names?q=a", "/subscribers/1"])
    expect((await request.get(address)).headers()["x-robots-tag"], address).toBe("noindex");
});

test("Reset puts the data back as it was on a first visit", async ({ page, browserName }) => {
  await page.goto("/subscribers");
  const name = fresh(browserName);
  const dialog = await addSubscriber(page, name);
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("row", { name })).toBeVisible();

  await page.getByRole("button", { name: "Reset" }).click();
  await expect(page).toHaveURL(/\/subscribers$/);
  await expect(page.getByRole("row", { name })).toHaveCount(0);
  await expect(page.getByRole("row", { name: "Anna Kowalska" })).toBeVisible();
});

test("no hx- attribute on any page is misspelt", async ({ page }) => {
  const known = new Set<string>(ATTRIBUTES);
  const used = new Set<string>();
  const collect = async () => {
    const names = await page.evaluate(() =>
      [...document.querySelectorAll("*")].flatMap((element) =>
        element.getAttributeNames().filter((name) => name.startsWith("hx-")),
      ),
    );
    for (const name of names) used.add(name);
  };

  await page.goto("/subscribers");
  await expect(numbers(page)).toHaveCount(3);
  await page.getByRole("button", { name: "Rename Anna Kowalska" }).click();
  await expect(
    page.getByRole("dialog", { name: "Rename subscriber" }).getByLabel("Name"),
  ).toBeVisible();
  await collect();
  for (const address of ["/messages", "/sender", "/stats"]) {
    await page.goto(address);
    await collect();
  }

  expect(used.size).toBeGreaterThan(10);
  // `hx-on:` and `hx-status:` end in a name of the page's own, and `:inherited`
  // hands an attribute down to the elements inside.
  const unknown = [...used].filter(
    (name) => !known.has(name.replace(/:inherited$/, "")) && !/^hx-(on|status):/.test(name),
  );
  expect(unknown).toEqual([]);
});

test.describe("with scripting off", () => {
  test.use({ javaScriptEnabled: false });

  test("a message is still a toast, printed open by the server, and its button closes it", async ({
    page,
  }) => {
    await page.goto("/messages");
    // A space passes `required`, and the server turns it down.
    await page.getByLabel("Subject").fill(" ");
    await page.getByRole("button", { name: "Send to everyone active" }).click();
    const toast = page.locator("#flash .in-toast");
    await expect(toast).toBeVisible();
    await expect(toast).toHaveText("Not sent. Check the subject.");
    await expect(toast).toHaveAttribute("data-variant", "danger");
    // The button is a form with method="dialog": the browser closes the toast.
    await toast.getByRole("button", { name: "Dismiss" }).click();
    await expect(toast).toBeHidden();
  });

  test("the forms still work: filter, add with an error in the page, remove", async ({
    page,
    browserName,
  }) => {
    await page.goto("/subscribers");
    await page.getByLabel("Search by name").fill("nowak");
    await page.getByRole("button", { name: "Filter" }).click();
    await expect(page.getByRole("rowheader")).toHaveText(["Jan Nowak"]);

    await page.goto("/subscribers");
    await page.getByRole("button", { name: "Add subscriber" }).click();
    const dialog = page.getByRole("dialog", { name: "Add subscriber" });
    await dialog.getByLabel("Name").fill("Jan Nowak");
    await dialog.getByRole("button", { name: "Add", exact: true }).click();
    // A server cannot open a dialog, so the form comes back in the page.
    const name = fresh(browserName);
    await expect(page.getByLabel("Name").first()).toHaveAccessibleDescription(/already subscribed/);
    await page.getByLabel("Name").first().fill(name);
    await page.getByRole("button", { name: "Add", exact: true }).click();
    await expect(page.getByRole("rowheader", { name })).toBeVisible();

    await page.getByRole("button", { name: `Remove ${name}` }).click();
    await page
      .getByRole("alertdialog", { name: `Remove ${name}?` })
      .getByRole("button", { name: "Remove", exact: true })
      .click();
    await expect(page.getByRole("rowheader", { name })).toHaveCount(0);
  });

  test("the rest works as pages: the numbers, the ticked rows, the sender, the pages of the table, a message", async ({
    page,
    browserName,
  }) => {
    // The placeholder holds a link to the numbers.
    await page.goto("/subscribers");
    await page.getByRole("link", { name: "See the numbers" }).click();
    await expect(page).toHaveURL(/\/stats$/);
    await expect(numbers(page)).toHaveCount(3);

    // The bulk form is a plain form: it comes back to the list it was sent from.
    await page.goto("/subscribers?q=kowal");
    await page.getByLabel("Tick Anna Kowalska").check();
    await page.getByRole("button", { name: "Pause" }).click();
    await expect(page).toHaveURL(/\?q=kowal$/);
    await expect(badge(page, "Anna Kowalska")).toHaveText("Paused");
    await page.getByLabel("Tick Anna Kowalska").check();
    await page.getByRole("button", { name: "Resume" }).click();
    await expect(badge(page, "Anna Kowalska")).toHaveText("Active");

    // Edit is a link to a page with the form, and saving comes back.
    await page.goto("/messages");
    await page.getByRole("link", { name: "Edit" }).click();
    await expect(page).toHaveURL(/\/sender$/);
    await page.getByLabel("From").fill(`Plain ${browserName}`);
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page).toHaveURL(/\/messages$/);
    await expect(page.locator("#sender")).toContainText(`Plain ${browserName}, replies to`);

    // The pages of the table are links.
    const first = await page.locator("#history tbody th").first().textContent();
    await page.getByRole("link", { name: "2", exact: true }).click();
    await expect(page).toHaveURL(/page=2/);
    await expect(page.locator("#history tbody th").first()).not.toHaveText(first ?? "");

    // A message starts going out, and the page shows how far it is when it loads.
    const subject = `Plain hello ${browserName} ${String(Date.now())}`;
    await page.getByLabel("Subject").fill(subject);
    await page.getByRole("button", { name: "Send to everyone active" }).click();
    await expect(page.getByRole("progressbar")).toBeVisible();
    await expect(async () => {
      const again = page.getByRole("link", { name: "Check again" });
      if (await again.count()) await again.click();
      await expect(page.getByRole("progressbar")).toHaveCount(0, { timeout: 500 });
    }).toPass({ timeout: 15_000 });
    await expect(page.locator("#history tbody th").first()).toHaveText(subject);
  });
});

test("the Overview's numbers follow the period, in place, and the address keeps up", async ({
  page,
}) => {
  await page.goto("/");
  const delivered = page.locator("#numbers strong").first();
  const usage = page.getByRole("heading", { name: "This month" });
  const before = await delivered.textContent();
  const at = await place(usage);
  await mark(page);

  await page.getByLabel("7 days").check();
  await expect(page).toHaveURL(/period=7/);
  await expect(delivered).not.toHaveText(before ?? "");
  await settled(page);
  expect(await place(usage), "what is under the numbers stays where it was").toEqual(at);
  // The radio was not swapped, so the browser still holds the choice.
  await expect(page.getByLabel("7 days")).toBeChecked();
  expect(await marked(page), "the page was not loaded again").toBe(true);

  // An old link to the list, from when it was the first page, still leads to it.
  await page.goto("/?q=kowal");
  await expect(page).toHaveURL(/\/subscribers\?q=kowal$/);
});

test("pausing on a subscriber's page keeps the open tab, and focus on the button", async ({
  page,
}) => {
  await page.goto("/subscribers");
  await page.getByRole("link", { name: "Jan Nowak", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Jan Nowak" })).toBeVisible();

  // The second tab is opened by the browser. It holds a list while Jan is active.
  await page.getByLabel("Messages").check();
  await expect(page.locator("#received li")).not.toHaveCount(0);
  await mark(page);

  await page.getByRole("button", { name: "Pause" }).click();
  await expect(page.getByRole("status")).toHaveText("1 paused.");
  await expect(page.locator("#received")).toContainText("Nothing is sent");
  await expect(page.locator("#details")).toContainText("Paused");
  await expect(page.getByLabel("Messages"), "the tab is still the open one").toBeChecked();
  await expect(page.getByRole("button", { name: "Resume" })).toBeFocused();
  expect(await marked(page), "the page was not loaded again").toBe(true);
});

test("the preview of a message follows what is typed, and moves nothing", async ({ page }) => {
  await page.goto("/messages");
  const sent = page.getByRole("heading", { name: "Sent" });
  const at = await place(sent);
  await page.getByLabel("Subject").pressSequentially("Hello in December");
  await expect(page.locator("#preview strong")).toHaveText("Hello in December");
  await expect(page.getByLabel("Subject"), "focus stays in the field").toBeFocused();
  expect(await place(sent)).toEqual(at);
});

test("a very long name is turned down past its limit, and one at the limit breaks nothing", async ({
  page,
}) => {
  await page.goto("/subscribers");
  await page.getByRole("button", { name: "Add subscriber" }).click();
  const add = page.getByRole("dialog", { name: "Add subscriber" });

  // The field stops the typing at the limit. What gets past it, the server turns down.
  await expect(add.getByLabel("Name")).toHaveAttribute("maxlength", "80");
  await add.getByLabel("Name").evaluate((field: HTMLInputElement) => {
    field.removeAttribute("maxlength");
    field.value = "W".repeat(81);
  });
  await add.getByRole("button", { name: "Add", exact: true }).click();
  await expect(add.getByLabel("Name")).toHaveAccessibleDescription("Use 80 letters or fewer.");
  await expect(add, "the dialog is still open").toBeVisible();

  // One word of eighty letters: the longest a name can be, with nowhere to break.
  const name = "Wolfeschlegelsteinhausenbergerdorff".padEnd(80, "x");
  await add.getByLabel("Name").fill(name);
  await add.getByRole("button", { name: "Add", exact: true }).click();
  const link = page.getByRole("rowheader").getByRole("link", { name });
  await expect(link).toBeVisible();

  // In the table it has two lines and no more, and the page is no wider than the screen.
  const lines = await link.evaluate(
    (a) => a.getBoundingClientRect().height / parseFloat(getComputedStyle(a).lineHeight),
  );
  expect(Math.round(lines)).toBe(2);
  const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  expect(await fits(), "the list is no wider than the screen").toBe(true);

  // Their own page holds it too.
  await page.locator("#flash .in-toast").getByRole("button", { name: "Dismiss" }).click();
  await link.click();
  await expect(page.getByRole("heading", { name })).toBeVisible();
  expect(await fits(), "their page is no wider than the screen").toBe(true);
});
