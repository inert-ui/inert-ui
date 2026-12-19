// The contract: a generated Svelte component prints exactly the markup in html/.
// The pages in cases/ are rendered the way Svelte renders a page on the server.
import type { Component } from "svelte";
import { render } from "svelte/server";
import { expect, test } from "vitest";
import { fixture, normalise } from "../unit/html.ts";
import basics from "./cases/basics.svelte";
import calendar from "./cases/calendar.svelte";
import dialog from "./cases/dialog.svelte";
import drawer from "./cases/drawer.svelte";
import field from "./cases/field.svelte";
import more from "./cases/more.svelte";
import multi from "./cases/multi.svelte";
import rest from "./cases/rest.svelte";

/** Renders a page and returns what each of its <test-case> elements holds. */
function cases(page: Component): Record<string, string> {
  // Svelte marks where its blocks begin and end with comments, for hydration.
  const html = render(page).body.replaceAll(/<!--[\s\S]*?-->|<!>/g, "");
  return Object.fromEntries(
    [...html.matchAll(/<test-case name="([^"]+)">([\s\S]*?)<\/test-case>/g)].map(
      ([, name = "", body = ""]) => [name, normalise(body)],
    ),
  );
}

/** The id a Field wrote for its control: the one its label points at. */
const fieldId = (html: string): string => /<label [^>]*for="([^"]+)"/.exec(html)?.[1] ?? "";

/** In Svelte the Field writes the control's id. This puts the fixture's in its place. */
const withId = (html: string, id: string): string => html.replaceAll(fieldId(html), id);

test("Button, Badge, Input and Textarea print the fixture's markup", () => {
  const c = cases(basics);
  for (const name of ["button", "button-primary", "button-small", "button-danger-disabled"]) {
    expect(fixture("button"), name).toContain(c[name]);
  }
  expect(c["button-cancel"]).toBe(
    normalise('<button class="in-button" type="button">Cancel</button>'),
  );
  expect(c["button-submit"]).toBe(
    normalise('<button class="in-button" type="submit">Save</button>'),
  );
  expect(c["button-class"]).toContain('class="in-button mine"');
  expect(c.badge).toBe('Pro <span class="in-badge">Popular</span>');

  for (const name of ["input", "input-small", "textarea"]) {
    expect(fixture("field"), name).toContain(c[name]);
  }
});

test("Select prints the fixture's markup, rich options included", () => {
  const c = cases(basics);
  expect(fixture("select")).toContain(c.select);
  expect(fixture("select")).toContain(c["select-large"]);
});

test("Dialog points its trigger at itself and prints the fixture's markup", () => {
  const { wired = "" } = cases(dialog);
  const at = wired.indexOf("<dialog");
  const trigger = wired.slice(0, at);
  expect(trigger).toContain('commandfor="delete"');
  expect(fixture("dialog")).toContain(trigger);
  expect(fixture("dialog")).toContain(wired.slice(at));
});

test("what is ours in the trigger is wired, and what is inside the dialog is not", () => {
  const c = cases(dialog);
  expect(c.inside?.match(/commandfor="two"/g)).toHaveLength(1);
  expect(c.inside).toMatch(/^<button class="in-button" command="show-modal" commandfor="two"/);
});

test("with no id written, Dialog makes one and points the trigger at it", () => {
  const c = cases(dialog);
  const id = /<dialog [^>]*id="([^"]+)"/.exec(c["no-id"] ?? "")?.[1] ?? "";
  expect(id).toMatch(/\S/);
  expect(c["no-id"]).toContain(`commandfor="${id}"`);
  expect(c["no-id"]).toContain('command="show-modal"');
  // With no trigger it prints the element alone and invents no id.
  expect(c.alone).toBe('<dialog class="in-dialog" closedby="any">Hello</dialog>');
});

test("inOpen adds no markup: the server sends the dialog closed, with an id to find it by", () => {
  const c = cases(dialog);
  expect(c.open).toBe('<dialog class="in-dialog" closedby="any" id="welcome">Hello</dialog>');
  expect(c.closed).toBe('<dialog class="in-dialog" closedby="any" id="later">Hello</dialog>');
  expect(c["open-no-id"]).toMatch(
    /^<dialog class="in-dialog" closedby="any" id="[^"]+">Hello<\/dialog>$/,
  );
  expect(c.heard).toBe('<dialog class="in-dialog" closedby="any">Hello</dialog>');
  expect(c["confirm-open"]).toBe((c["confirm-closed"] ?? "").replaceAll("sure-too", "sure"));
});

test("Dialog parts print the fixture's markup", () => {
  const { parts = "" } = cases(dialog);
  expect(fixture("dialog")).toContain(withId(parts, "display-name"));
});

test("ConfirmDialog prints the fixture's markup, whether it sends a form or closes", () => {
  const c = cases(dialog);
  const sends = c["confirm-sends"] ?? "";
  const at = sends.indexOf("<dialog");
  expect(fixture("confirm-dialog")).toContain(sends.slice(0, at));
  expect(fixture("confirm-dialog")).toContain(sends.slice(at));
  expect(fixture("confirm-dialog")).toContain(c["confirm-closes"]);
});

test("two components on one page never share an id", () => {
  for (const page of [dialog, field, multi]) {
    const ids = Object.values(cases(page)).flatMap((html) =>
      [...html.matchAll(/ id="([^"]+)"/g)].map(([, id]) => id),
    );
    expect(new Set(ids).size).toBe(ids.length);
  }
});

test("Field ties the label, hint and messages to the control inside it", () => {
  const c = cases(field);
  expect(fixture("field")).toContain(withId(c["hint-and-invalid"] ?? "", "email"));
  expect(fixture("field")).toContain(withId(c["server-error"] ?? "", "username"));
  expect(withId(c["no-message"] ?? "", "bio")).toBe(
    normalise(
      '<div class="in-field"><label class="in-label" for="bio">Bio</label><textarea class="in-input" id="bio"></textarea></div>',
    ),
  );
  const id = fieldId(c.select ?? "");
  expect(id).toMatch(/\S/);
  expect(c.select).toContain(
    `<select aria-describedby="${id}-hint" class="in-select" id="${id}" name="plan">`,
  );
  expect(c.select).toContain(`id="${id}-hint"`);
});

test("Field hands a plain control its attributes, and adds to what describes one", () => {
  const c = cases(field);
  const plain = fieldId(c["plain-control"] ?? "");
  expect(c["plain-control"]).toContain(
    `<input aria-describedby="${plain}-hint" class="in-input" id="${plain}" name="code">`,
  );
  const id = fieldId(c.described ?? "");
  expect(c.described).toContain(
    `<input aria-describedby="other ${id}-hint" class="in-input" id="${id}" name="code">`,
  );
});

test("the Field writes the control's id, also over one written on the control", () => {
  const c = cases(field);
  const id = fieldId(c["own-id"] ?? "");
  expect(id).not.toBe("mine");
  expect(c["own-id"]).toContain(`<input class="in-input" id="${id}" name="from">`);
});

test("Checkbox, Radio and Switch print the fixture's markup", () => {
  const c = cases(rest);
  for (const name of ["checkbox", "radios", "switch"]) {
    expect(fixture("choice"), name).toContain(c[name]);
  }
});

test("Menu and Popover wire their trigger and print the fixture's markup", () => {
  const { menu = "", popover = "" } = cases(rest);
  const at = menu.indexOf("<div");
  expect(menu.slice(0, at)).toContain('command="toggle-popover"');
  expect(fixture("popover")).toContain(menu.slice(0, at));
  expect(fixture("popover")).toContain(menu.slice(at));

  // A plain element as the trigger is handed the attributes.
  const id = /commandfor="([^"]+)"/.exec(popover)?.[1] ?? "";
  expect(id).toMatch(/\S/);
  expect(popover).toMatch(/^<button class="in-button" command="toggle-popover" commandfor=/);
  expect(popover).toContain(`<div class="in-popover" id="${id}" popover>Hello</div>`);
});

test("Accordion and Table print the fixture's markup", () => {
  const c = cases(rest);
  // The case holds the first of the fixture's questions.
  const details = /<details[\s\S]*<\/details>/.exec(c.accordion ?? "")?.[0] ?? "missing";
  expect(c.accordion).toMatch(/^<div class="in-accordion"><details /);
  expect(fixture("accordion")).toContain(details);
  expect(c.table).toContain(
    '<table class="in-table" data-size="sm" data-variant="zebra" id="compact">',
  );
  // With a head, the rows go in a tbody.
  expect(fixture("table")).toContain(c["table-head"]);
  expect(c["table-text"]).toBe(
    normalise(
      '<table class="in-table"><thead><tr><th scope="col">Plan</th><th scope="col">Seats</th></tr></thead><tbody><tr><td>Free</td><td>1</td></tr></tbody></table>',
    ),
  );
  expect(c["table-empty"]).toBe(normalise('<table class="in-table"></table>'));
});

test("Select with inMultiple prints the fixture's markup", () => {
  const c = cases(multi);
  for (const name of ["tags", "small", "off"]) {
    expect(fixture("multi-select"), name).toContain(c[name]);
  }
  expect(fixture("multi-select")).toContain(withId(c.team ?? "", "team"));
});

test("going from one value to several changes the Select's line and nothing else", () => {
  const { one = "", several = "" } = cases(multi);
  expect(one).toContain(
    normalise('<option value="css">CSS</option><optgroup><option value="html">HTML</option>'),
  );
  // Every Option became a row, also one made inside the consumer's own component.
  expect(several).not.toContain("<option");
  expect(several.match(/<input class="in-checkbox" name="tags" type="checkbox"/g)).toHaveLength(2);
  expect(several).toMatch(
    /^<div class="in-multiselect wide"><button aria-label="Pick tags" class="in-button" /,
  );
});

test("Select takes its options as data, and prints what Options print", () => {
  const c = cases(multi);
  expect(fixture("multi-select")).toContain(cases(rest)["small-data"]);
  expect(fixture("select")).toContain(c["select-data"]);
  expect(c["select-strings"]).toBe(c["select-children"]);
});

test("Accordion prints its questions from inItems, with one name when exclusive", () => {
  const c = cases(rest);
  expect(fixture("accordion")).toContain(c["accordion-items"]);
  const names = [...(c["accordion-made"] ?? "").matchAll(/name="([^"]+)"/g)].map((m) => m[1]);
  expect(names).toHaveLength(2);
  expect(names[0]).toMatch(/\S/);
  expect(names[1]).toBe(names[0]);
  expect(c["accordion-plain"]).toBe(
    normalise(
      '<div class="in-accordion"><details name="mine" class="in-details wide"><summary>A</summary><div class="in-details-content">1</div></details></div>',
    ),
  );
});

test("a MenuItem with action sends a form of its own, by post unless told otherwise", () => {
  expect(cases(rest)["menu-sends"]).toBe(
    normalise(
      '<form action="/archive" method="post"><button class="in-menu-item" type="submit">Archive</button></form>',
    ),
  );
});

test("Drawer prints the fixture's markup, and points its trigger at itself", () => {
  const c = cases(drawer);
  const html = fixture("drawer");
  const filters = c.filters ?? "";
  const at = filters.indexOf("<dialog");
  expect(filters.slice(0, at)).toContain('commandfor="filters"');
  expect(html).toContain(filters.slice(0, at));
  expect(html).toContain(filters.slice(at));
  expect(html).toContain(c.nav);
  expect(html).toContain(c.share);
});

test("Checkbox, Radio and Switch print their Choice from inLabel", () => {
  const c = cases(rest);
  const html = fixture("choice");
  const [checkbox, radio, sw] = (c.labelled ?? "").split(/(?=<label)/);
  expect(html).toContain(checkbox);
  expect(html).toContain(radio);
  expect(html).toContain(sw);
  expect(c.bare).toBe(normalise('<input type="checkbox" name="a" class="in-checkbox">'));
});

test("Details prints its summary and content from inSummary", () => {
  const c = cases(rest);
  expect(fixture("accordion")).toContain(c.summary);
});

test("Tooltip wires the button it is given, or makes one from text", () => {
  const c = cases(rest);
  const html = fixture("tooltip");
  expect(html).toContain(c["tooltip-element"]);
  // A text trigger cannot be given an id; the rest is the fixture.
  expect(html.replace(' id="open-seats"', "")).toContain(c["tooltip-text"]);
  expect(c["tooltip-alone"]).toBe(
    normalise('<span popover role="tooltip" class="in-tooltip">Note</span>'),
  );
});

test("inTitle names the dialog, a header by hand does not, and a name the consumer gave wins", () => {
  const c = cases(dialog);
  expect(c["header-by-hand"]).toBe(
    normalise(
      '<dialog id="hand" class="in-dialog" closedby="any"><header class="in-dialog-header"><h2>Hi</h2></header></dialog>',
    ),
  );

  expect(c.named).toContain('aria-label="Mine"');
  expect(c.named).not.toContain("aria-labelledby");
});

test("Table prints its head and body from data", () => {
  const c = cases(rest);
  expect(fixture("table")).toContain(c["table-data"]);
  expect(fixture("table")).toContain(c["table-columns"]);
  const head = (c["table-settings"] ?? "").replace(/<tbody><\/tbody><\/table>$/, "");
  expect(fixture("table")).toContain(
    head.replace('data-sticky=""', "data-sticky").replace('data-sticky="true"', "data-sticky"),
  );
  expect(c["table-row"]).toBe(
    normalise(
      '<table class="in-table"><tbody><tr id="pro"><td>5</td><td colspan="2">Ask</td></tr></tbody></table>',
    ),
  );
});

test("a column of actions is marked as one, and for cards each cell names its column", () => {
  const c = cases(rest);
  expect(fixture("table")).toContain(c["table-actions"]);
  expect(c["table-cards"]).toBe(
    normalise(
      '<table class="in-table" data-mobile="cards"><thead><tr><th scope="col">Plan</th><th scope="col">Seats</th><th scope="col" class="in-table-actions mine" data-sticky="off">Do</th></tr></thead><tbody><tr><th scope="row">Free</th><td data-label="People">1</td><td class="in-table-actions yours" data-sticky="off">Open</td></tr></tbody></table>',
    ),
  );
  expect(c["table-no-cards"]).toBe(
    normalise(
      '<table class="in-table"><thead><tr><th scope="col">Plan</th><th scope="col">Seats</th></tr></thead><tbody><tr><td>Free</td><td>1</td></tr></tbody></table>',
    ),
  );
});

test("HoverCard wires the link it is given, and Slider and DatePicker print the fixture's markup", () => {
  const c = cases(more);
  expect(fixture("hover-card")).toContain(c["hover-card"]);
  expect(fixture("hover-card")).toContain(c["hover-card-plain"]);
  expect(c["hover-card-alone"]).toBe(
    normalise('<span popover class="in-popover in-hover-card">Card</span>'),
  );
  expect(fixture("slider")).toContain(c.slider);
  expect(fixture("slider")).toContain(c["slider-disabled"]);
  expect(fixture("date-picker")).toContain(c["date-picker"]);
  expect(fixture("date-picker")).toContain(c["date-picker-small"]);
});

test("Calendar prints the fixture's markup, and names itself from its month", () => {
  const c = cases(calendar);
  const html = fixture("calendar");
  for (const name of ["calendar", "calendar-between", "calendar-monday"]) {
    expect(html, name).toContain(c[name]);
  }
  const unnamed = c["calendar-unnamed"] ?? "";
  const name = /name="([^"]+)"/.exec(unnamed)?.[1] ?? "";
  expect(name).toMatch(/\S/);
  expect(unnamed).toContain(`aria-labelledby="${name}-month"`);
  expect(c["calendar-labelled"]).not.toContain("aria-labelledby");
});
