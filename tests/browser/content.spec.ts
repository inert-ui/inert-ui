// Content in a set shape: Stat, Description list, Timeline, Steps, Prose, Chat.
import { expect, test, type Locator } from "@playwright/test";
import { keyboardFocus, style, withCss } from "./support.ts";

test.beforeEach(async ({ page }) => {
  await page.goto("/content");
});

async function box(locator: Locator) {
  const found = await locator.boundingBox();
  if (!found) throw new Error("element is not rendered");
  return found;
}

/** A style of an element's pseudo-element. */
const pseudo = (locator: Locator, which: "::before" | "::after", property: string) =>
  locator.evaluate((el, [w, p]) => getComputedStyle(el, w).getPropertyValue(p), [
    which,
    property,
  ] as const);

test("a stat shows what it counts, then the number, larger, in digits of one width", async ({
  page,
}) => {
  const label = page.locator("#stat .in-stat-header > span");
  const value = page.locator("#stat .in-stat-header > strong");
  await expect(label).toHaveText("Subscribers");
  await expect(value).toHaveText("12,480");
  expect((await box(value)).y).toBeGreaterThan((await box(label)).y);
  const [small, large] = await Promise.all([style(label, "font-size"), style(value, "font-size")]);
  expect(parseFloat(large)).toBeGreaterThan(parseFloat(small) * 1.5);
  await expect(value).toHaveCSS("font-variant-numeric", "tabular-nums");
});

test("a change in a stat draws an arrow, up or down, in the colour of its direction", async ({
  page,
}) => {
  const up = page.locator("#stat-up");
  const down = page.locator("#stat-down");
  expect(await style(up, "color")).not.toBe(await style(down, "color"));
  const [upArrow, downArrow] = await Promise.all([
    pseudo(up, "::before", "clip-path"),
    pseudo(down, "::before", "clip-path"),
  ]);
  expect(upArrow).toContain("polygon");
  expect(downArrow).toContain("polygon");
  expect(upArrow).not.toBe(downArrow);
});

test("an icon in a stat is beside the header, at the far side, or over it", async ({ page }) => {
  const at = async (id: string) =>
    Promise.all([
      box(page.locator(`#${id} .in-stat-icon`)),
      box(page.locator(`#${id} .in-stat-header`)),
    ]);
  const [icon, header] = await at("stat-icon");
  expect(icon.x + icon.width).toBeLessThanOrEqual(header.x);
  expect(Math.abs(icon.y + icon.height / 2 - (header.y + header.height / 2))).toBeLessThan(2);
  const [endIcon, endHeader] = await at("stat-icon-end");
  expect(endIcon.x).toBeGreaterThanOrEqual(endHeader.x + endHeader.width);
  expect(Math.abs(endIcon.y - endHeader.y)).toBeLessThan(2);
  // What is written after the icon is under both, from the start of the stat.
  const change = await box(page.locator("#stat-icon-end > p"));
  expect(change.x).toBe(endHeader.x);
  expect(change.y).toBeGreaterThanOrEqual(endHeader.y + endHeader.height);
  const [topIcon, topHeader] = await at("stat-icon-top");
  expect(topIcon.y + topIcon.height).toBeLessThanOrEqual(topHeader.y);
  expect(topIcon.x).toBe(topHeader.x);
});

test("the tile of a stat's icon is tinted, filled, outlined or left out", async ({ page }) => {
  const tile = (id: string) => page.locator(`#${id} .in-stat-icon`);
  const soft = await style(tile("stat-icon"), "background-color");
  const solid = await style(tile("stat-icon-end"), "background-color");
  expect(soft).not.toBe(solid);
  expect(await style(tile("stat-icon-plain"), "background-color")).toBe("rgba(0, 0, 0, 0)");
  expect(await style(tile("stat-icon-top"), "background-color")).toBe("rgba(0, 0, 0, 0)");
  expect(await style(tile("stat-icon-top"), "border-top-color")).not.toBe("rgba(0, 0, 0, 0)");
  // Without a tile the drawing is as large as the tile was.
  const [drawing, plain] = await Promise.all([
    box(page.locator("#stat-icon svg")),
    box(page.locator("#stat-icon-plain svg")),
  ]);
  expect(plain.width).toBeCloseTo(drawing.width * 2, 0);
  await expect(tile("stat-icon")).toHaveAttribute("aria-hidden", "true");
});

test("a step's line is never drawn through its words, however narrow the list", async ({
  page,
}) => {
  await page.locator("#steps").evaluate((list) => {
    list.style.inlineSize = "max-content";
  });
  for (const item of await page.locator("#steps > .in-steps-item:not(:last-child)").all()) {
    const words = await box(item.locator(".in-steps-header"));
    const end = await item.evaluate((el) => el.getBoundingClientRect().right);
    // The line is what is left of the step after its words, and it has a least length.
    expect(end - (words.x + words.width)).toBeGreaterThanOrEqual(16);
  }
});

test("a description list lines its values up beside their names", async ({ page }) => {
  const names = page.locator("#details dt");
  const values = page.locator("#details dd");
  const [plan, planValue, invoice, invoiceValue] = await Promise.all([
    box(names.nth(0)),
    box(values.nth(0)),
    box(names.nth(2)),
    box(values.nth(2)),
  ]);
  // A name and its value share a row, and every value starts at the same place.
  expect(Math.abs(plan.y - planValue.y)).toBeLessThan(2);
  expect(planValue.x).toBeGreaterThan(plan.x + plan.width);
  expect(Math.abs(planValue.x - invoiceValue.x)).toBeLessThan(1);
  expect(invoice.y).toBeGreaterThan(plan.y);
  // Pairs in a <div> have a line between them.
  await expect(page.locator("#details > div").nth(1)).not.toHaveCSS("border-top-width", "0px");
});

test("a stacked description list puts each name over its value", async ({ page }) => {
  const [name, value] = await Promise.all([
    box(page.locator("#details-stacked dt").first()),
    box(page.locator("#details-stacked dd").first()),
  ]);
  expect(Math.abs(name.x - value.x)).toBeLessThan(1);
  expect(value.y).toBeGreaterThanOrEqual(name.y + name.height - 1);
});

test("a timeline is an ordered list with a dot for each entry and a line between them", async ({
  page,
}) => {
  await expect(page.getByRole("list").filter({ hasText: "Campaign sent" })).toHaveCount(1);
  await expect(page.locator("#timeline").getByRole("listitem")).toHaveCount(3);
  const sent = page.locator("#event-sent");
  expect(await pseudo(sent, "::before", "border-top-left-radius")).toBe("50%");
  // The entry's variant colours its dot.
  expect(await pseudo(sent, "::before", "border-top-color")).not.toBe(
    await pseudo(page.locator("#event-scheduled"), "::before", "border-top-color"),
  );
  // A line runs down from every entry but the last.
  expect(await pseudo(sent, "::after", "border-left-style")).toBe("solid");
  expect(await pseudo(page.locator("#event-draft"), "::after", "border-left-style")).toBe("none");
  // The time is at the end of the title's line.
  const [item, time] = await Promise.all([
    box(sent),
    box(sent.locator(".in-timeline-header > span")),
  ]);
  expect(Math.abs(time.x + time.width - (item.x + item.width))).toBeLessThan(1);
});

test("steps mark the one someone is on, and draw the ones before it as done", async ({ page }) => {
  await expect(page.locator('#steps [aria-current="step"]')).toHaveText("Plan");
  const done = page.locator("#step-account");
  const current = page.locator("#step-plan");
  const next = page.locator("#step-payment");
  const [doneBorder, currentBg, nextBorder, nextBg] = await Promise.all([
    pseudo(done, "::before", "border-top-color"),
    pseudo(current, "::before", "background-color"),
    pseudo(next, "::before", "border-top-color"),
    pseudo(next, "::before", "background-color"),
  ]);
  // Done and current share the accent; a step still to come is plain.
  expect(doneBorder).toBe(currentBg);
  expect(nextBorder).not.toBe(doneBorder);
  expect(nextBg).not.toBe(currentBg);
  // The line after a done step is in the same colour; the line after the current one is not.
  expect(await pseudo(done, "::after", "border-top-color")).toBe(doneBorder);
  expect(await pseudo(current, "::after", "border-top-color")).toBe(nextBorder);
  // The steps are numbered by the stylesheet.
  await expect(done).toHaveCSS("counter-increment", "in-steps 1");
  // Side by side.
  expect((await box(current)).x).toBeGreaterThan((await box(done)).x);
  expect(Math.abs((await box(current)).y - (await box(done)).y)).toBeLessThan(1);
});

test("vertical steps are one under another, each with a line under its title", async ({ page }) => {
  const [first, second] = await Promise.all([
    box(page.locator("#step-import")),
    box(page.locator("#step-write")),
  ]);
  expect(Math.abs(first.x - second.x)).toBeLessThan(1);
  expect(second.y).toBeGreaterThan(first.y + 30);
  await expect(page.locator("#step-write .in-steps-header > span")).toHaveText(
    "Start from a template.",
  );
});

test("prose styles the plain elements in it, and a component in it keeps its own look", async ({
  page,
}) => {
  const prose = page.locator("#prose");
  expect((await box(prose)).width).toBeLessThanOrEqual(640);
  const paragraph = prose.locator("p").first();
  await expect(paragraph).toHaveCSS("font-size", "16px");
  await expect(prose.locator("h1")).toHaveCSS("font-size", "32px");
  await expect(prose.locator("h1")).toHaveCSS("margin-top", "0px");
  // One space between blocks: 1.25 times the size of the text.
  await expect(paragraph).not.toHaveCSS("margin-top", "0px");
  const link = page.locator("#prose-link");
  expect(await style(link, "color")).not.toBe(await style(paragraph, "color"));
  await expect(link).toHaveCSS("text-decoration-line", "underline");
  expect(await style(page.locator("#prose-code"), "background-color")).not.toBe("rgba(0, 0, 0, 0)");
  // The Alert is one of ours: it keeps its own text size and its paragraph keeps no margin.
  await expect(page.locator("#prose-alert")).toHaveCSS("font-size", "14px");
  await expect(page.locator("#prose-alert p")).toHaveCSS("margin-top", "0px");
  await keyboardFocus(page, link);
  await expect(link).toHaveCSS("outline-style", "solid");
});

test("a chat puts the other person's message at the start and your own at the end", async ({
  page,
}) => {
  const [chat, theirs, mine] = await Promise.all([
    box(page.locator("#chat")),
    box(page.locator("#bubble-theirs")),
    box(page.locator("#bubble-mine")),
  ]);
  expect(Math.abs(theirs.x - chat.x)).toBeLessThan(1);
  expect(Math.abs(mine.x + mine.width - (chat.x + chat.width))).toBeLessThan(1);
  // A bubble is as wide as what it says, not as wide as the chat.
  expect(theirs.width).toBeLessThan(chat.width / 2);
  expect(await style(page.locator("#bubble-mine"), "background-color")).not.toBe(
    await style(page.locator("#bubble-theirs"), "background-color"),
  );
  await expect(page.locator("#bubble-theirs .in-chat-header > strong")).toHaveText("Anna");
});

test("a typing bubble draws its dots, says who is writing, and is still when motion is reduced", async ({
  page,
}) => {
  const typing = page.locator("#bubble-typing");
  await expect(page.getByRole("status", { name: "Anna is writing" })).toBeVisible();
  expect(await pseudo(typing, "::before", "background-image")).toContain("radial-gradient");
  expect(await pseudo(typing, "::before", "animation-name")).toBe("none");
});

test("with motion on, the three dots of a typing bubble run one short loop a beat apart", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const typing = page.locator("#bubble-typing");
  expect(await pseudo(typing, "::before", "animation-name")).toBe(
    "in-chat-dot-a, in-chat-dot-b, in-chat-dot-c",
  );
  // One loop for all three, under a second, and each starts later than the one before.
  const seconds = (value: string) => value.split(",").map((part) => parseFloat(part));
  const [duration] = seconds(await pseudo(typing, "::before", "animation-duration"));
  expect(duration).toBeGreaterThan(0.5);
  expect(duration).toBeLessThan(1);
  const delays = seconds(await pseudo(typing, "::before", "animation-delay"));
  expect(delays[0]).toBe(0);
  expect(delays[1]).toBeGreaterThan(0);
  expect(delays[2]).toBeGreaterThan(delays[1] ?? 0);
  // The wave overlaps: the last dot has started before the first has come down.
  expect(delays[2]).toBeLessThan((duration ?? 0) * 0.6);
});

test("tokens restyle a stat, a timeline, steps, prose and a chat", async ({ page }) => {
  await page.goto(
    withCss(
      "content",
      `#stat { --in-stat-size: 40px; }
       #stat-up { --in-stat-up: rgb(0, 0, 255); }
       #timeline { --in-timeline-dot: 20px; }
       #steps { --in-steps-tone: rgb(255, 0, 0); --in-steps-size: 40px; }
       #prose { --in-prose-size: 20px; --in-prose-width: 400px; }
       #chat { --in-chat-own: rgb(0, 128, 0); --in-chat-bg: rgb(250, 240, 230); }`,
    ),
  );
  await expect(page.locator("#stat .in-stat-header > strong")).toHaveCSS("font-size", "40px");
  expect(await pseudo(page.locator("#event-sent"), "::before", "border-top-width")).toBe("10px");
  expect(await pseudo(page.locator("#step-plan"), "::before", "background-color")).toBe(
    "rgb(255, 0, 0)",
  );
  expect(await pseudo(page.locator("#step-plan"), "::before", "width")).toBe("40px");
  await expect(page.locator("#prose p").first()).toHaveCSS("font-size", "20px");
  await expect(page.locator("#prose h1")).toHaveCSS("font-size", "40px");
  expect((await box(page.locator("#prose"))).width).toBe(400);
  await expect(page.locator("#bubble-mine")).toHaveCSS("background-color", "rgb(0, 128, 0)");
  await expect(page.locator("#bubble-theirs")).toHaveCSS("background-color", "rgb(250, 240, 230)");
});
