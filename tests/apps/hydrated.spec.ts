// What must hold in every app that runs in the browser too: it takes over
// what the server sent without complaint, and the callbacks hand back values.
import { expect, test } from "@playwright/test";
import { hydrated, watch } from "./support.ts";

test("it hydrates without an error or a warning", async ({ page }) => {
  const problems = watch(page);
  await page.goto("/");
  await expect(page.locator("#plan")).toHaveText("none");
  // Hydration has run once a callback works.
  await hydrated(page);
  expect(problems).toEqual([]);
  await expect(page.locator("html")).not.toHaveAttribute("data-hydration-error");
});

test("the rich select survives hydration", async ({ page }) => {
  await page.goto("/");
  await hydrated(page);
  const select = page.getByLabel("Plan");
  await expect(select.locator("option")).toHaveCount(2);
  await expect(select.locator("option small")).toHaveText("For teams");
  await expect(select.locator("> button > selectedcontent")).toHaveCount(1);
});

test("a value callback gets the value, after the native handler", async ({ page }) => {
  await page.goto("/");
  // A choice made before hydration has no callback to reach, so wait for one to work.
  await hydrated(page);
  const select = page.getByLabel("Plan");
  await select.selectOption("pro");
  await expect(page.locator("#plan")).toHaveText("pro");
  await expect(page.locator("#events")).toHaveText("native,value");
  // The closed control is the browser's to fill. It still does, where it can.
  if (await page.evaluate(() => CSS.supports("appearance: base-select"))) {
    await expect(select.locator("selectedcontent")).toHaveText("Pro For teams");
  }
});

test("a text callback follows what is typed, not only what is committed", async ({ page }) => {
  await page.goto("/");
  const name = page.getByLabel("Name");
  await name.pressSequentially("Vl");
  // Focus has not left the field.
  await expect(name).toBeFocused();
  await expect(page.locator("#name")).toHaveText("Vl");
});

test("a checked callback gets true and false", async ({ page }) => {
  await page.goto("/");
  const alerts = page.getByRole("switch", { name: "Email alerts" });
  await alerts.check();
  await expect(page.locator("#alerts")).toHaveText("true");
  await alerts.uncheck();
  await expect(page.locator("#alerts")).toHaveText("false");
});

test("with several values the callback gets every ticked one, each time one changes", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("#tags")).toHaveText("html");
  await page.getByRole("button", { name: "Tags" }).click();
  const list = page.getByRole("group", { name: "Tags" });
  await list.getByLabel("CSS").check();
  await expect(page.locator("#tags")).toHaveText("css,html");
  await list.getByLabel("JavaScript").check();
  await list.getByLabel("HTML").uncheck();
  await expect(page.locator("#tags")).toHaveText("css,js");
  // The boxes are where the values live: the page and the app agree.
  await expect(list.getByLabel("CSS")).toBeChecked();
  await expect(list.getByLabel("HTML")).not.toBeChecked();
  await expect(list).toBeVisible();
});

test("a confirm dialog with a callback closes and calls it", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#archived")).toHaveText("false");
  await page.getByRole("button", { name: "Archive project" }).click();
  const confirm = page.getByRole("alertdialog", { name: "Archive this project?" });
  await confirm.getByRole("button", { name: "Archive", exact: true }).click();
  await expect(confirm).toBeHidden();
  await expect(page.locator("#archived")).toHaveText("true");
});

test("the wiring is still there after hydration", async ({ page }) => {
  await page.goto("/");
  await hydrated(page);
  const dialog = page.getByRole("dialog", { name: "Delete this project?" });
  await page.getByRole("button", { name: "Delete project" }).click();
  await expect(dialog).toBeVisible();
  const cancel = dialog.getByRole("button", { name: "Cancel" });
  await expect(cancel).toHaveAttribute("type", "submit");
  await cancel.click();
  await expect(dialog).toBeHidden();
  await expect(page.getByLabel("Name")).toHaveAccessibleDescription("As it appears on your card.");
});

// `inOpen` is the one prop that needs script. The app's state asks, and the
// browser still owns whether the dialog is open.

test("inOpen opens the dialog as a modal and closes it again, from the app's state", async ({
  page,
}) => {
  await page.goto("/");
  await hydrated(page);
  const notice = page.getByRole("dialog", { name: "Notice" });
  await expect(notice).toBeHidden();

  await page.getByRole("button", { name: "Show notice" }).click();
  await expect(notice).toBeVisible();
  // A modal, not a dialog with `open` written on it: the page behind is out of reach.
  expect(await notice.evaluate((dialog) => dialog.matches(":modal"))).toBe(true);
  await expect(page.locator("#notice")).toHaveText("true");

  // Closed by the state alone. Nothing here is a closing form or a command.
  await notice.getByRole("button", { name: "Dismiss" }).click();
  await expect(notice).toBeHidden();
  await expect(page.locator("#notice")).toHaveText("false");
});

test("a person can close what inOpen opened, and the app hears of it", async ({ page }) => {
  await page.goto("/");
  await hydrated(page);
  const notice = page.getByRole("dialog", { name: "Notice" });
  const show = page.getByRole("button", { name: "Show notice" });

  await show.click();
  await expect(notice).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(notice).toBeHidden();
  await expect(page.locator("#notice")).toHaveText("false");

  // The state followed the browser, so asking again opens it again.
  await show.click();
  await expect(notice).toBeVisible();
  await notice.getByRole("button", { name: "Close" }).click();
  await expect(notice).toBeHidden();
  await expect(page.locator("#notice")).toHaveText("false");
});

test("inOpen that is true from the start opens the dialog once the app has the page", async ({
  page,
}) => {
  const problems = watch(page);
  await page.goto("/?welcome");
  const welcome = page.getByRole("dialog", { name: "Welcome" });
  await expect(welcome).toBeVisible();
  expect(await welcome.evaluate((dialog) => dialog.matches(":modal"))).toBe(true);
  // The prop still says open. The browser closed it, and it stays closed.
  await welcome.getByRole("button", { name: "Start" }).click();
  await expect(welcome).toBeHidden();
  expect(problems).toEqual([]);
  await expect(page.locator("html")).not.toHaveAttribute("data-hydration-error");
});

test.describe("with scripting off", () => {
  test.use({ javaScriptEnabled: false });

  test("inOpen does nothing: the server sent the dialog closed", async ({ page }) => {
    await page.goto("/?welcome");
    await expect(page.getByRole("button", { name: "Delete project" })).toBeVisible();
    await expect(page.locator("dialog[open]")).toHaveCount(0);
  });
});

// Conditional rendering: the dialog is in the page only while it is wanted,
// and `inOpen` is what opens it when it arrives.

test("a dialog rendered with inOpen opens as it arrives, and is gone when a person closes it", async ({
  page,
}) => {
  await page.goto("/");
  await hydrated(page);
  const dialog = page.getByRole("dialog", { name: "Mounted open" });
  await expect(page.locator("dialog", { hasText: "Mounted open" })).toHaveCount(0);

  // Opened from the keyboard, so that every engine has the button focused.
  const mount = page.getByRole("button", { name: "Mount open" });
  await mount.focus();
  await page.keyboard.press("Enter");
  await expect(dialog).toBeVisible();
  expect(await dialog.evaluate((element) => element.matches(":modal"))).toBe(true);

  // The closing form closes it, the callback says so, and the app takes it out.
  await dialog.getByRole("button", { name: "Done" }).click();
  await expect(page.locator("#late")).toHaveText("false");
  await expect(page.locator("dialog", { hasText: "Mounted open" })).toHaveCount(0);
  // The browser closed it before it went, so focus is back where it was.
  await expect(mount).toBeFocused();
});

test("taking an open dialog out of the page leaves the page within reach", async ({ page }) => {
  await page.goto("/");
  await hydrated(page);
  const mount = page.getByRole("button", { name: "Mount open" });
  await mount.click();
  const dialog = page.getByRole("dialog", { name: "Mounted open" });
  await expect(dialog).toBeVisible();

  await dialog.getByRole("button", { name: "Remove" }).click();
  await expect(page.locator("dialog", { hasText: "Mounted open" })).toHaveCount(0);
  // The browser never closed it, so nothing handed focus back: say so in the
  // docs, and here only check what matters most.
  // The page behind is no longer out of reach.
  await page.getByRole("button", { name: "Show notice" }).click();
  await expect(page.getByRole("dialog", { name: "Notice" })).toBeVisible();
});

test("a ConfirmDialog takes inOpen and onInOpenChange as a Dialog does", async ({ page }) => {
  await page.goto("/");
  await hydrated(page);
  const confirm = page.getByRole("alertdialog", { name: "Leave without saving?" });
  await expect(confirm).toBeHidden();

  await page.getByRole("button", { name: "Leave", exact: true }).click();
  await expect(confirm).toBeVisible();
  expect(await confirm.evaluate((dialog) => dialog.matches(":modal"))).toBe(true);
  await expect(page.locator("#leaving")).toHaveText("true");

  await confirm.getByRole("button", { name: "Cancel" }).click();
  await expect(confirm).toBeHidden();
  await expect(page.locator("#leaving")).toHaveText("false");
});

// The same two props on a popover: `inOpen` asks, the browser owns whether it
// is open, and `onInOpenChange` says when that changed.
test("inOpen shows a popover from the app's state and hides it again", async ({ page }) => {
  await page.goto("/");
  await hydrated(page);
  const hint = page.locator("#hint-popover");
  await expect(hint).toBeHidden();

  await page.getByRole("button", { name: "Show hint" }).click();
  await expect(hint).toBeVisible();
  expect(await hint.evaluate((popover) => popover.matches(":popover-open"))).toBe(true);
  await expect(page.locator("#hint")).toHaveText("true");

  // Closed by the state alone.
  await hint.getByRole("button", { name: "Got it" }).click();
  await expect(hint).toBeHidden();
  await expect(page.locator("#hint")).toHaveText("false");
});

test("a person can close the popover inOpen opened, and the app hears of it", async ({ page }) => {
  await page.goto("/");
  await hydrated(page);
  const hint = page.locator("#hint-popover");
  const show = page.getByRole("button", { name: "Show hint" });
  await show.click();
  await expect(hint).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(hint).toBeHidden();
  await expect(page.locator("#hint")).toHaveText("false");

  // The state changed, so asking again opens it again.
  await show.click();
  await expect(hint).toBeVisible();
});

test("a group's callback gets the value of the tab that was picked", async ({ page }) => {
  await page.goto("/");
  await hydrated(page);
  await expect(page.locator("#tab")).toHaveText("one");
  await expect(page.getByText("First panel")).toBeVisible();

  await page.getByText("Two", { exact: true }).click();
  await expect(page.locator("#tab")).toHaveText("two");
  await expect(page.getByText("Second panel")).toBeVisible();
  await expect(page.getByText("First panel")).toBeHidden();
});

test("a Details says when it opens and when it closes", async ({ page }) => {
  await page.goto("/");
  await hydrated(page);
  await expect(page.locator("#disclosed")).toHaveText("false");
  await page.getByText("More about this").click();
  await expect(page.locator("#disclosed")).toHaveText("true");
  await page.getByText("More about this").click();
  await expect(page.locator("#disclosed")).toHaveText("false");
});

test("a Rating says its score as it is set, and a NumberField's buttons point at its input", async ({
  page,
}) => {
  await page.goto("/");
  await hydrated(page);
  const rating = page.getByRole("slider", { name: "Stars" });
  await expect(page.locator("#stars")).toHaveText("4");
  await rating.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#stars")).toHaveText("5");
  await page.keyboard.press("Home");
  await expect(page.locator("#stars")).toHaveText("0");

  // The id is one the field made up, and both buttons carry it after hydration.
  const id = (await page.getByLabel("Places", { exact: true }).getAttribute("id")) ?? "";
  expect(id).not.toBe("");
  for (const name of ["One place fewer", "One place more"]) {
    await expect(page.locator(`button[commandfor="${id}"]`, { hasText: name })).toHaveCount(1);
  }
});
