// The kitchen sink: every component, in its shortest form, in one Next.js
// screen, Server Components and server actions throughout, installed from the
// packed library.
import fs from "node:fs";
import path from "node:path";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { descriptions } from "../../components/index.ts";
import { watch } from "./support.ts";

const app = path.resolve(import.meta.dirname, "../../examples/kitchen-sink");

/** Every file under a folder. */
const files = (dir: string): string[] =>
  fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((entry) =>
      entry.isDirectory() ? files(path.join(dir, entry.name)) : [path.join(dir, entry.name)],
    );

// The list lives in the server's memory. Every test starts from the same three people.
async function startAgain(page: Page): Promise<void> {
  await page.goto("/");
  await page.getByRole("button", { name: "Options" }).click();
  // "3 of 3" is on the page before the action as well as after it, so the
  // action itself is what to wait for. Otherwise a test starts while the
  // router is still bringing the page back, and what it opened is closed again.
  const done = page.waitForResponse((response) => response.request().method() === "POST");
  await page.getByRole("button", { name: "Start again" }).click();
  await done;
  await page.waitForLoadState("networkidle");
  await expect(page.getByText("3 of 3")).toBeVisible();
}

async function fillIn(scope: Locator, email: string): Promise<void> {
  await scope.getByLabel("Name").fill("Ewa Lewandowska");
  await scope.getByLabel("Email").fill(email);
  await scope.getByText("Pro", { exact: true }).click();
  await scope.getByText("They agreed to receive messages").click();
}

test("the app has no client component, and the browser gets none of the library's code", () => {
  const sources = files(path.join(app, "app")).filter((file) => /\.tsx?$/.test(file));
  expect(sources.length).toBeGreaterThan(3);
  for (const file of sources) {
    expect(fs.readFileSync(file, "utf8"), file).not.toMatch(/^\s*["']use client["']/m);
  }
  // What Next.js sends to the browser: its own runtime, and nothing of ours.
  const chunks = files(path.join(app, ".next/static")).filter((file) => file.endsWith(".js"));
  expect(chunks.length).toBeGreaterThan(0);
  for (const file of chunks) {
    // `showModal` is the effect behind `inOpen`, which this app never passes
    // and a Server Component never gets.
    expect(fs.readFileSync(file, "utf8"), file).not.toMatch(
      /in-dialog|in-button|inTrigger|showModal/,
    );
  }
});

test("the screen uses every component of the library", () => {
  const source = files(path.join(app, "app"))
    .filter((file) => file.endsWith(".tsx"))
    .map((file) => fs.readFileSync(file, "utf8"))
    .join("\n");
  // Printed for the app by a prop of another component: inLabel, inTitle, inItems.
  const through = ["Choice", "DialogHeader", "Details", "DetailsContent"];
  const unused = descriptions
    .map((d) => d.name)
    .filter((name) => !through.includes(name))
    .filter((name) => !new RegExp(`<${name}[\\s/>]`).test(source));
  expect(unused).toEqual([]);
});

test.describe("scripting off", () => {
  test.use({ javaScriptEnabled: false });
  test.beforeEach(async ({ page }) => startAgain(page));

  test("the top of the page is a lit surface, and the owner's picture has a ring", async ({
    page,
  }) => {
    const top = page.locator(".in-ambient");
    await expect(top.getByRole("heading", { name: "Subscribers" })).toBeVisible();
    // Each is drawn by a pseudo-element: the light behind what the surface holds, the ring around the picture.
    const drawn = (locator: Locator, pseudo: string, property: string) =>
      locator.evaluate(
        (el, [p, name]) => getComputedStyle(el, p).getPropertyValue(name ?? ""),
        [pseudo, property],
      );
    expect(await drawn(top, "::before", "mask-image")).toContain("linear-gradient");
    const ring = page.locator(".in-halo");
    await expect(ring.getByText("MZ")).toBeVisible();
    expect(await drawn(ring, "::after", "backdrop-filter")).toContain("blur");
  });

  test("a drawer opens from the edge of the screen, over a page that still shows", async ({
    page,
  }) => {
    await page.getByRole("button", { name: "Shortcuts" }).click();
    const drawer = page.getByRole("dialog", { name: "Keyboard shortcuts" });
    await expect(drawer).toBeVisible();
    const box = await drawer.boundingBox();
    const view = page.viewportSize();
    if (!box || !view) throw new Error("not rendered");
    expect(Math.round(box.x + box.width)).toBe(view.width);
    expect(Math.round(box.height)).toBe(view.height);
    await expect(drawer.getByText("Esc", { exact: true })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();
  });

  test("the components that only show something are on the screen", async ({ page }) => {
    await expect(page.getByRole("progressbar", { name: "Messages sent this month" })).toBeVisible();
    await expect(page.getByRole("listitem").filter({ hasText: "Marta Zielińska" })).toContainText(
      "MZ",
    );
    await expect(
      page.getByRole("navigation", { name: "Team pages" }).getByRole("link", { name: "1" }),
    ).toHaveAttribute("aria-current", "page");
    // With no one to show, the list says so and offers a way back.
    await page.goto("/?q=nobody-by-this-name");
    await expect(page.getByRole("heading", { name: "Nobody matches" })).toBeVisible();
    await page.getByRole("link", { name: "Clear the filters" }).click();
    await expect(page.getByText("3 of 3")).toBeVisible();
  });

  test("one import line brought the styles", async ({ page }) => {
    const add = page.getByRole("button", { name: "Add subscriber" });
    await expect(add).toHaveCSS("border-radius", "8px");
    await expect(add).toHaveCSS("min-block-size", "36px");
    await expect(page.getByLabel("Search by name")).toHaveCSS("min-block-size", "36px");
  });

  test("add a subscriber through the dialog and a server action", async ({ page }) => {
    await page.getByRole("button", { name: "Add subscriber" }).click();
    const dialog = page.getByRole("dialog", { name: "Add subscriber" });
    await expect(dialog).toBeVisible();

    // The browser refuses an empty form, and the message shows.
    await dialog.getByRole("button", { name: "Add", exact: true }).click();
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText("Enter a name.")).toBeVisible();

    await fillIn(dialog, "ewa@example.com");
    await dialog.getByRole("button", { name: "Add", exact: true }).click();
    await expect(page.getByRole("status")).toHaveText("Ewa Lewandowska was added.");
    await expect(page.getByRole("rowheader", { name: "Ewa Lewandowska" })).toBeVisible();
    await expect(page.getByText("4 of 4")).toBeVisible();
  });

  test("the server turns down an address it already has, in the same Field", async ({ page }) => {
    await page.getByRole("button", { name: "Add subscriber" }).click();
    const dialog = page.getByRole("dialog", { name: "Add subscriber" });
    await fillIn(dialog, "anna@example.com");
    await dialog.getByRole("button", { name: "Add", exact: true }).click();

    // Back on the page, with what was typed and the reason.
    const again = page.getByRole("region", { name: "That did not go through" });
    const email = again.getByLabel("Email");
    await expect(email).toHaveValue("anna@example.com");
    await expect(email).toHaveAttribute("aria-invalid", "true");
    await expect(email).toHaveAccessibleDescription(
      "Used for the confirmation only. That address is already on the list.",
    );
    await expect(again.getByLabel("Name")).toHaveValue("Ewa Lewandowska");
    await expect(again.getByLabel("Pro")).toBeChecked();

    await email.fill("ewa@example.com");
    await again.getByText("They agreed to receive messages").click();
    await again.getByRole("button", { name: "Add", exact: true }).click();
    await expect(page.getByRole("status")).toHaveText("Ewa Lewandowska was added.");
  });

  test("Cancel closes the dialog and nothing is added", async ({ page }) => {
    await page.getByRole("button", { name: "Add subscriber" }).click();
    const dialog = page.getByRole("dialog", { name: "Add subscriber" });
    await dialog.getByRole("button", { name: "Cancel" }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByText("3 of 3")).toBeVisible();
  });

  test("the filters are a plain form, answered by the server", async ({ page }) => {
    await page.getByLabel("Search by name").fill("an");
    await page.getByRole("button", { name: "Filter" }).click();
    await expect(page.getByText("2 of 3")).toBeVisible();

    // Several plans at once: a button, a popover and a checkbox for each.
    await page.getByRole("button", { name: "Plan" }).click();
    const plans = page.getByRole("group", { name: "Plan" });
    await plans.getByRole("checkbox", { name: /^Pro/ }).check();
    await plans.getByRole("checkbox", { name: /^Team/ }).check();
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "Filter" }).click();
    await expect(page).toHaveURL(/q=an&plan=pro&plan=team&dir=asc&since=&least=0$/);
    await expect(page.getByText("1 of 3")).toBeVisible();
    // The server sent the page back with both still ticked.
    // The list is closed again, so the boxes are found by what they submit.
    await expect(page.locator('.in-multiselect input[value="pro"]')).toBeChecked();
    await expect(page.locator('.in-multiselect input[value="team"]')).toBeChecked();
    await expect(page.locator('.in-multiselect input[value="free"]')).not.toBeChecked();
    await expect(page.locator(".in-multiselect-count")).toBeVisible();

    await page.getByLabel("Search by name").fill("");
    await page.getByLabel("Order").selectOption("desc");
    await page.getByRole("switch", { name: "Active only" }).check();
    await page.getByRole("button", { name: "Filter" }).click();
    await expect(page).toHaveURL(/q=&plan=pro&plan=team&dir=desc&since=&least=0&active=1$/);
    await expect(page.getByText("1 of 3")).toBeVisible();
    await expect(page.getByRole("rowheader")).toHaveText("Anna Kowalska");
  });

  test("a date and a slider filter too, as plain fields", async ({ page }) => {
    await page.getByLabel("Joined since").fill("2024-01-01");
    await page.getByRole("button", { name: "Filter" }).click();
    await expect(page.getByText("2 of 3")).toBeVisible();
    await expect(page.getByLabel("Joined since")).toHaveValue("2024-01-01");

    const least = page.getByRole("slider", { name: "At least this many messages" });
    await least.focus();
    await page.keyboard.press("ArrowRight");
    await page.getByRole("button", { name: "Filter" }).click();
    await expect(page).toHaveURL(/since=2024-01-01&least=1000/);
    await expect(page.getByText("1 of 3")).toBeVisible();
    await expect(page.getByRole("rowheader")).toHaveText("Anna Kowalska");
  });

  test("the breadcrumb ends at this page, and the pages left out open from a menu", async ({
    page,
  }) => {
    const trail = page.getByRole("navigation", { name: "Breadcrumb" });
    await expect(trail.locator('[aria-current="page"]')).toHaveText("Subscribers");
    await trail.getByRole("button", { name: "More pages" }).click();
    await expect(trail.getByRole("link", { name: "Workspace" })).toBeVisible();
  });

  test("a plan's name is a link that filters by it, with a card about the plan", async ({
    page,
  }) => {
    await page.getByRole("link", { name: "Team", exact: true }).click();
    await expect(page).toHaveURL(/\?plan=team$/);
    await expect(page.getByText("1 of 3")).toBeVisible();
    await expect(page.getByText("Unlimited messages, for up to 25 senders.")).toBeHidden();
  });

  test("a day picked in the calendar is sent with a plain form", async ({ page }) => {
    await page.goto("/?month=2026-12");
    const calendar = page.getByRole("table", { name: "Send on" });
    await expect(calendar.locator("caption")).toContainText("December 2026");
    await calendar.getByLabel("Thursday, December 3, 2026").check();
    await page.getByRole("button", { name: "Schedule" }).click();
    await expect(page.getByRole("status")).toHaveText(
      "The next newsletter goes out on 2026-12-03.",
    );
    await calendar.getByRole("link", { name: "Next month" }).click();
    await expect(page).toHaveURL(/\?month=2027-01$/);
  });

  test("a day in the plain calendar is picked in the page, with nothing sent", async ({ page }) => {
    // It is in a popover in the bar at the top.
    await page.getByRole("button", { name: "Calendar" }).click();
    const calendar = page.getByRole("table", { name: "Pick a day" });
    await expect(calendar.getByRole("link")).toHaveCount(0);
    const url = page.url();
    const requests: string[] = [];
    page.on("request", (request) => requests.push(request.url()));
    const day = calendar.getByRole("radio").nth(9);
    await day.check();
    await expect(day).toBeChecked();
    expect(page.url()).toBe(url);
    expect(requests).toEqual([]);
  });

  test("ticked rows are removed by a server action", async ({ page }) => {
    await page.getByLabel("Select Jan Nowak").check();
    await page.getByRole("button", { name: "Remove selected" }).click();
    await expect(page.getByRole("status")).toHaveText("Removed: 1.");
    await expect(page.getByRole("rowheader", { name: "Jan Nowak" })).toHaveCount(0);
  });

  test("a press anywhere on a row ticks it, and the row's own button removes that row alone", async ({
    page,
  }) => {
    const row = page.getByRole("row", { name: /Jan Nowak/ });
    const box = page.getByLabel("Select Jan Nowak");
    // The middle of a plain cell, as a person presses it: the checkbox answers there.
    const cell = await row.getByRole("cell", { name: /^[\d,]+$/ }).boundingBox();
    if (!cell) throw new Error("not rendered");
    await page.mouse.click(cell.x + cell.width / 2, cell.y + cell.height / 2);
    await expect(box).toBeChecked();
    // A link in the row is still a link, and the buttons at its end are still buttons.
    await expect(row.getByRole("link", { name: "Email" })).toHaveAttribute("href", /^mailto:/);
    await page.getByRole("button", { name: "Remove Anna Kowalska" }).click();
    await expect(page.getByRole("status")).toHaveText("Removed: 1.");
    await expect(page.getByRole("rowheader", { name: "Anna Kowalska" })).toHaveCount(0);
    await expect(page.getByRole("rowheader", { name: "Jan Nowak" })).toHaveCount(1);
  });

  test("a menu item opens a second dialog, which confirms before removing everyone", async ({
    page,
  }) => {
    await page.getByRole("button", { name: "Options" }).click();
    await page.getByRole("button", { name: "Remove everyone" }).click();
    const confirm = page.getByRole("alertdialog", { name: "Remove everyone?" });
    await expect(confirm).toHaveAccessibleDescription(
      "All 3 subscribers are removed. This can't be undone.",
    );
    await expect(confirm).toBeVisible();
    await confirm.getByRole("button", { name: "Cancel" }).click();
    await expect(confirm).toBeHidden();
    await expect(page.getByText("3 of 3")).toBeVisible();

    await page.getByRole("button", { name: "Options" }).click();
    await page.getByRole("button", { name: "Remove everyone" }).click();
    await confirm.getByRole("button", { name: "Remove", exact: true }).click();
    await expect(page.getByText("0 of 0")).toBeVisible();
  });

  test("the popover and the questions open and close", async ({ page }) => {
    await page.getByRole("button", { name: "What is this?" }).click();
    await expect(page.getByText("Every inert-ui component, in one screen.")).toBeVisible();

    const second = page.getByText("What happens when I press Add subscriber?");
    await second.click();
    await expect(page.getByText("The browser opens a modal dialog")).toBeVisible();
    // Each question opens on its own, so the first stays open beside it.
    await expect(page.getByText("None of it.")).toBeVisible();
    // And closes on its own.
    await second.click();
    await expect(page.getByText("The browser opens a modal dialog")).toBeHidden();
    await expect(page.getByText("None of it.")).toBeVisible();
  });
});

test.describe("scripting on", () => {
  test.beforeEach(async ({ page }) => startAgain(page));

  test("Next.js takes the page over without an error or a warning", async ({ page }) => {
    const problems = watch(page);
    await page.goto("/");
    await expect(page.getByText("3 of 3")).toBeVisible();
    await page.waitForLoadState("networkidle");
    expect(problems).toEqual([]);
  });

  test("the same forms work once the router has them", async ({ page }) => {
    await page.getByRole("button", { name: "Add subscriber" }).click();
    const dialog = page.getByRole("dialog", { name: "Add subscriber" });
    await fillIn(dialog, "ewa@example.com");
    await dialog.getByRole("button", { name: "Add", exact: true }).click();
    await expect(page.getByRole("status")).toHaveText("Ewa Lewandowska was added.");
    await expect(page.getByText("4 of 4")).toBeVisible();
  });
});

// The components added in 0.1.1: radios drawn as tabs and segments, checkboxes
// drawn as toggles, and toasts the server prints open.
test.describe("tabs, toggles and toasts, scripting off", () => {
  test.use({ javaScriptEnabled: false });
  test.beforeEach(async ({ page }) => startAgain(page));

  test("the tabs are radios: the form sends the open one, and the page comes back on it", async ({
    page,
  }) => {
    const activity = page.getByRole("region", { name: "Activity" });
    await expect(activity).toBeHidden();
    await page.getByText("Activity", { exact: true }).click();
    await expect(activity).toBeVisible();
    await expect(activity).toContainText("Weekly digest sent");

    await page.getByText("Sending", { exact: true }).click();
    await page.getByText("Monthly", { exact: true }).click();
    await page.getByText("Fri", { exact: true }).click();
    await page.getByRole("button", { name: "Save settings" }).click();
    await expect(page).toHaveURL(/tab=sending/);
    await expect(page).toHaveURL(/often=monthly/);
    await expect(page).toHaveURL(/day=Tue&day=Fri/);
    await expect(page).toHaveURL(/sender=hello/);

    // The server printed what was sent: the same tab, segment and toggles, and a toast.
    await expect(page.getByRole("status")).toHaveText("Settings saved.");
    await expect(page.getByRole("radio", { name: "Monthly" })).toBeChecked();
    await expect(page.getByRole("checkbox", { name: "Fri" })).toBeChecked();
    await expect(page.getByRole("checkbox", { name: "Mon" })).not.toBeChecked();
  });

  test("a toast is printed open by the server and closed by its own button", async ({ page }) => {
    await page.goto("/?added=Ewa+Lewandowska");
    const toast = page.locator(".in-toast");
    await expect(toast).toBeVisible();
    await expect(toast).toHaveText("Ewa Lewandowska was added.");
    await toast.getByRole("button", { name: "Dismiss" }).click();
    await expect(toast).toBeHidden();
    // Nothing behind it moved or was covered: the list is still there to use.
    await expect(page.getByRole("button", { name: "Add subscriber" })).toBeVisible();
  });

  test("the meter and the joined input are the native elements", async ({ page }) => {
    await expect(page.getByRole("meter", { name: "Seats taken" })).toHaveAttribute("value", "3");
    await expect(page.getByLabel("Sender address")).toHaveValue("hello");
    await expect(page.getByRole("radiogroup", { name: "How often" })).toBeVisible();
    await expect(page.getByRole("group", { name: "Send on" })).toBeVisible();
  });
});
