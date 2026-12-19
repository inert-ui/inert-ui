// The contract: a generated Astro component prints exactly the markup in html/.
// The pages in cases/ are rendered the way Astro renders a page on the server.
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import type { AstroComponentFactory } from "astro/runtime/server/index.js";
import { expect, test } from "vitest";
import { fixture, normalise } from "../unit/html.ts";
import basics from "./cases/basics.astro";
import calendar from "./cases/calendar.astro";
import dialog from "./cases/dialog.astro";
import drawer from "./cases/drawer.astro";
import exact from "./cases/exact.astro";
import field from "./cases/field.astro";
import form from "./cases/form.astro";
import more from "./cases/more.astro";
import multi from "./cases/multi.astro";
import rest from "./cases/rest.astro";

/** Renders a page and returns what each of its <test-case> elements holds, as printed. */
async function raw(page: AstroComponentFactory): Promise<Record<string, string>> {
  const container = await AstroContainer.create();
  const html = await container.renderToString(page);
  return Object.fromEntries(
    [...html.matchAll(/<test-case name="([^"]+)">([\s\S]*?)<\/test-case>/g)].map(
      ([, name = "", body = ""]) => [name, body],
    ),
  );
}

async function cases(page: AstroComponentFactory): Promise<Record<string, string>> {
  const found = await raw(page);
  return Object.fromEntries(Object.entries(found).map(([name, body]) => [name, normalise(body)]));
}

test("Button, Badge, Input and Textarea print the fixture's markup", async () => {
  const c = await cases(basics);
  for (const name of ["button", "button-primary", "button-small", "button-danger-disabled"]) {
    expect(fixture("button")).toContain(c[name]);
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
    expect(fixture("field")).toContain(c[name]);
  }
});

test("Select prints the fixture's markup, rich options included", async () => {
  const c = await cases(basics);
  expect(fixture("select")).toContain(c.select);
  expect(fixture("select")).toContain(c["select-large"]);
});

test("Dialog wires what it is handed: trigger, title and closing buttons", async () => {
  const { wired = "" } = await cases(dialog);
  const at = wired.indexOf("<dialog");
  const trigger = wired.slice(0, at);
  expect(trigger).toContain('commandfor="delete"');
  expect(wired.slice(at)).toContain('aria-labelledby="delete-title"');
  expect(fixture("dialog")).toContain(trigger);
  expect(fixture("dialog")).toContain(wired.slice(at));
});

test("Dialog leaves alone what the consumer already decided", async () => {
  const { decided = "" } = await cases(dialog);
  expect(decided).toContain("<h2>Delete?</h2>");
  expect(decided).not.toContain("aria-labelledby");
  // A Button outside the closing form, and a button that is not ours inside it.
  expect(decided).toContain('<button class="in-button" type="button">Stays a plain button');
  expect(decided).toContain('<button type="button">Not ours</button>');
  expect(decided.match(/type="submit"/g)).toHaveLength(1);
});

test("Dialog parts print the fixture's markup", async () => {
  const { parts } = await cases(dialog);
  expect(fixture("dialog")).toContain(parts);
});

test("with no id written, Dialog makes one and points the trigger at it", async () => {
  const c = await cases(dialog);
  const id = /<dialog [^>]*id="([^"]+)"/.exec(c["no-id"] ?? "")?.[1] ?? "";
  expect(id).toMatch(/\S/);
  expect(c["no-id"]).toContain(`commandfor="${id}"`);
  expect(c["no-id"]).toContain('command="show-modal"');
  // With no trigger it prints the element alone and invents no id.
  expect(c.alone).toBe('<dialog class="in-dialog" closedby="any">Hello</dialog>');
});

test("inOpen marks the dialog to be opened when the page loads, and adds nothing else", async () => {
  const c = await cases(dialog);
  // `open` would make it a dialog that is not modal, so a mark is printed and
  // a script opens what is marked. Without the script the dialog stays closed.
  expect(c.open).toBe(
    '<dialog class="in-dialog" closedby="any" data-open id="welcome">Hello</dialog>',
  );
  expect(c["not-open"]).toBe('<dialog class="in-dialog" closedby="any">Hello</dialog>');
  expect(c["open-no-id"]).toMatch(
    /^<dialog class="in-dialog" closedby="any" data-open id="[^"]+">Hello/,
  );
  expect(c["confirm-open"]).toContain(
    '<dialog aria-labelledby="sure-title" class="in-dialog" closedby="closerequest" data-open id="sure" role="alertdialog">',
  );
});

test("the README's first example prints a wired, named, closable dialog", async () => {
  const { readme = "" } = await cases(dialog);
  const id = /commandfor="([^"]+)"/.exec(readme)?.[1] ?? "";
  expect(readme).toBe(
    normalise(`
    <button class="in-button" type="button" data-variant="danger" commandfor="${id}" command="show-modal">Delete project</button>
    <dialog class="in-dialog" closedby="any" id="${id}" aria-labelledby="${id}-title">
      <h2 id="${id}-title">Delete this project?</h2>
      <p>This can't be undone.</p>
      <form method="dialog"><button class="in-button" type="submit">Cancel</button></form>
    </dialog>`),
  );
});

test("ConfirmDialog prints the fixture's markup, whether it sends a form or closes", async () => {
  const c = await cases(dialog);
  const sends = c["confirm-sends"] ?? "";
  const at = sends.indexOf("<dialog");
  expect(fixture("confirm-dialog")).toContain(sends.slice(0, at));
  expect(fixture("confirm-dialog")).toContain(sends.slice(at));
  expect(fixture("confirm-dialog")).toContain(c["confirm-closes"]);
});

test("two components on one page never share an id", async () => {
  const c = await cases(dialog);
  const ids = Object.values(c).flatMap((html) =>
    [...html.matchAll(/ id="([^"]+)"/g)].map(([, id]) => id),
  );
  expect(new Set(ids).size).toBe(ids.length);
});

test("Field ties the label, hint and messages to the control it is given", async () => {
  const c = await cases(field);
  expect(fixture("field")).toContain(c["hint-and-invalid"]);
  expect(fixture("field")).toContain(c["server-error"]);
  expect(c["no-message"]).toBe(
    normalise(
      '<div class="in-field"><label class="in-label" for="bio">Bio</label><textarea class="in-input" id="bio"></textarea></div>',
    ),
  );
  expect((await cases(dialog))["field-inside"]).toContain(
    '<label class="in-label" for="rename">Name</label>',
  );
});

test("with no id written, Field makes one and uses it everywhere", async () => {
  const c = await cases(field);
  const id = /<label [^>]*for="([^"]+)"/.exec(c["no-id"] ?? "")?.[1] ?? "";
  expect(id).toMatch(/\S/);
  expect(c["no-id"]).toContain(
    `<select aria-describedby="${id}-hint" class="in-select" id="${id}" name="plan">`,
  );
  expect(c["no-id"]).toContain(`id="${id}-hint"`);
});

test("Field wires a control that is plain markup, and adds to what describes it", async () => {
  const c = await cases(field);
  const id = /<label [^>]*for="([^"]+)"/.exec(c["plain-control"] ?? "")?.[1] ?? "";
  expect(c["plain-control"]).toContain(
    `<input aria-describedby="other ${id}-hint" class="in-input" id="${id}" name="code">`,
  );
});

test("Checkbox, Radio and Switch print the fixture's markup", async () => {
  const c = await cases(rest);
  for (const name of ["checkbox", "radios", "switch"]) {
    expect(fixture("choice")).toContain(c[name]);
  }
});

test("Menu and Popover wire their trigger and print the fixture's markup", async () => {
  const { menu = "", popover = "" } = await cases(rest);
  const at = menu.indexOf("<div");
  expect(menu.slice(0, at)).toContain('command="toggle-popover"');
  expect(fixture("popover")).toContain(menu.slice(0, at));
  expect(fixture("popover")).toContain(menu.slice(at));

  const id = /commandfor="([^"]+)"/.exec(popover)?.[1] ?? "";
  expect(id).toMatch(/\S/);
  expect(popover).toContain(`<div class="in-popover" id="${id}" popover>Hello</div>`);
});

test("Accordion, Details and Table print the fixture's markup", async () => {
  const c = await cases(rest);
  expect(fixture("accordion")).toContain(
    (c.accordion ?? "").replace("</div></details></div>", "</div></details>"),
  );
  expect(fixture("table")).toContain((c.table ?? "").replace("</thead></table></div>", "</thead>"));
  // With a head, the rows go in a tbody.
  expect(fixture("table")).toContain(c["table-head"]);
  expect(c["table-text"]).toBe(
    normalise(
      '<table class="in-table"><thead><tr><th scope="col">Plan</th><th scope="col">Seats</th></tr></thead><tbody><tr><td>Free</td><td>1</td></tr></tbody></table>',
    ),
  );
  expect(c["table-empty"]).toBe(normalise('<table class="in-table"></table>'));
});

test("a component prints no white space of its own", async () => {
  // A line break between a tag and what it holds is a text node. Inside a
  // button or a badge it would show as a space.
  const c = await raw(exact);
  expect(c.button).toBe('<button type="button" class="in-button">Go</button>');
  expect(c.badge).toBe('<span class="in-badge">New</span>');
  expect(c.dialog).toMatch(/^<button [^>]*>Open<\/button><dialog [^>]*>Hello<\/dialog>$/);
  expect(c.field).toBe(
    '<div class="in-field"><label class="in-label" for="name">Name</label><input id="name" class="in-input"></div>',
  );
  expect(c.select).toBe(
    '<select name="plan" class="in-select"><button><selectedcontent></selectedcontent></button><option value="a">A</option></select>',
  );
  expect(c.option).toBe('<option value="a" selected>A</option>');
  expect(c["select-data"]).toBe(c.select);
  expect(c.accordion).toBe(
    '<div class="in-accordion"><details class="in-details"><summary>Q</summary><div class="in-details-content">A</div></details></div>',
  );
  expect(c["menu-sends"]).toBe(
    '<form action="/go" method="post"><button type="submit" class="in-menu-item">Go</button></form>',
  );
  expect(c.multi).toBe(
    '<div class="in-multiselect"><button id="t" class="in-button" type="button" commandfor="t-options" command="toggle-popover">Tags</button><fieldset class="in-popover in-multiselect-options" id="t-options" popover aria-labelledby="t"><label class="in-choice"><input class="in-checkbox" type="checkbox" name="tags" value="a">A</label></fieldset><span class="in-multiselect-count" aria-hidden="true"></span></div>',
  );
});

test("Select with inMultiple prints the fixture's markup", async () => {
  const c = await cases(multi);
  for (const name of ["tags", "team", "small", "off"]) {
    expect(fixture("multi-select"), name).toContain(c[name]);
  }
});

test("going from one value to several changes the Select's line and nothing else", async () => {
  const { one = "", several = "" } = await cases(multi);
  expect(one).toContain(
    normalise('<option value="css">CSS</option><optgroup><option value="html">HTML</option>'),
  );
  // Every option became a row, at any depth, and so does a plain <option>.
  expect(several).not.toContain("<option");
  expect(several).toMatch(
    /^<div class="in-multiselect wide"><button aria-label="Pick tags" class="in-button" /,
  );
  expect(several).toContain(
    '<label class="in-choice"><input class="in-checkbox" name="tags" type="checkbox" value="css">CSS</label>',
  );
  // What the option carried stays on the row, and its text is left as it was written.
  expect(several).toContain(
    '<label class="in-choice first" data-kind="markup"><input class="in-checkbox" name="tags" type="checkbox" value="html">HTML &amp; "more"</label>',
  );
});

test("with no id written, a Select with inMultiple makes one, and a Field uses it", async () => {
  const { made = "" } = await cases(multi);
  const id = /<label [^>]*for="([^"]+)"/.exec(made)?.[1] ?? "";
  expect(id).toMatch(/^in-/);
  // The label points at the button, not at the box around it.
  expect(made).toContain('<div class="in-multiselect"><button');
  expect(made).toMatch(new RegExp(`<button [^>]*aria-invalid="true"[^>]* id="${id}"`));
  expect(made).toContain(`aria-describedby="${id}-error"`);
  expect(made).toContain(`commandfor="${id}-options"`);
  expect(made).toContain(
    `<fieldset aria-labelledby="${id}" class="in-popover in-multiselect-options" id="${id}-options" popover>`,
  );
});

test("a form answered by the server shows its error in the same Field", async () => {
  // The example in the inert-ui-astro skill, run as the server would run it.
  const container = await AstroContainer.create();
  const post = (email: string) => {
    const body = new FormData();
    body.set("email", email);
    return new Request("http://localhost/signup", { method: "POST", body });
  };

  const first = normalise(await container.renderToString(form));
  expect(first).not.toContain("aria-invalid");
  expect(first).toContain('<p class="in-error">Enter a valid email address.</p>');

  const refused = normalise(
    await container.renderToString(form, { request: post("vlad@example.com") }),
  );
  const id = /<label [^>]*for="([^"]+)"/.exec(refused)?.[1] ?? "";
  expect(refused).toContain(`aria-describedby="${id}-error"`);
  expect(refused).toContain('aria-invalid="true"');
  expect(refused).toContain('value="vlad@example.com"');
  expect(refused).toContain("That address is already registered.</p>");

  const accepted = await container.renderToResponse(form, { request: post("new@example.com") });
  expect(accepted.status).toBe(302);
  expect(accepted.headers.get("location")).toBe("/welcome");
});

test("Select takes its options as data, as text", async () => {
  const c = await cases(rest);
  expect(fixture("select")).toContain(c["select-data"]);
  expect(fixture("multi-select")).toContain(c["small-data"]);
  // A string is the value and the text, escaped; content defaults to the value; false is left out.
  expect(c["select-strings"]).toBe(
    normalise(
      '<select class="in-select"><button><selectedcontent></selectedcontent></button><option value="S &amp; M">S &amp; M</option><option value="M" disabled>M</option></select>',
    ),
  );
});

test("Accordion prints its questions from inItems, with one name when exclusive", async () => {
  const c = await cases(rest);
  expect(c["accordion-items"]).toBe(
    normalise(
      '<div class="in-accordion" id="faq"><details class="in-details" name="faq" id="faq-js" open><summary>Does it need JavaScript?</summary><div class="in-details-content">No.</div></details><details class="in-details" name="faq" id="faq-server"><summary>Does it work on the server?</summary><div class="in-details-content">Yes.</div></details></div>',
    ),
  );
  const names = [...(c["accordion-made"] ?? "").matchAll(/name="([^"]+)"/g)].map((m) => m[1]);
  expect(names).toHaveLength(2);
  expect(names[0]).toMatch(/\S/);
  expect(names[1]).toBe(names[0]);
  // Text is text: what looks like a tag is escaped.
  expect(c["accordion-plain"]).toBe(
    normalise(
      '<div class="in-accordion"><details name="mine" class="in-details wide"><summary>A</summary><div class="in-details-content">1 &lt; 2</div></details></div>',
    ),
  );
});

test("a MenuItem with action sends a form of its own, by post unless told otherwise", async () => {
  expect((await cases(rest))["menu-sends"]).toBe(
    normalise(
      '<form action="/archive" method="post"><button class="in-menu-item" type="submit">Archive</button></form>',
    ),
  );
});

test("Drawer prints the fixture's markup, and is wired as a Dialog is", async () => {
  const c = await cases(drawer);
  const html = fixture("drawer");
  const filters = c.filters ?? "";
  const at = filters.indexOf("<dialog");
  expect(html).toContain(filters.slice(0, at));
  expect(html).toContain(filters.slice(at));
  expect(html).toContain(c.nav);
  expect(html).toContain(c.share);
});

test("Checkbox, Radio and Switch print their Choice from inLabel", async () => {
  const c = await cases(rest);
  const html = fixture("choice");
  const [checkbox, radio, sw] = (c.labelled ?? "").split(/(?=<label)/);
  expect(html).toContain(checkbox);
  expect(html).toContain(radio);
  expect(html).toContain(sw);
  expect(c.bare).toBe(normalise('<input type="checkbox" name="a" class="in-checkbox">'));
});

test("Details prints its summary and content from inSummary", async () => {
  const c = await cases(rest);
  expect(fixture("accordion")).toContain(c.summary);
});

test("Tooltip wires the button it is given, or makes one from text", async () => {
  const c = await cases(rest);
  const html = fixture("tooltip");
  expect(html).toContain(c["tooltip-element"]);
  // A text trigger cannot be given an id; the rest is the fixture.
  expect(html.replace(' id="open-seats"', "")).toContain(c["tooltip-text"]);
  expect(c["tooltip-alone"]).toBe(
    normalise('<span popover role="tooltip" class="in-tooltip">Note</span>'),
  );
});

test("inTitle names the dialog, a header by hand still does, and a name the consumer gave wins", async () => {
  const c = await cases(dialog);
  expect(c["header-by-hand"]).toBe(
    normalise(
      '<dialog id="hand" aria-labelledby="hand-title" class="in-dialog" closedby="any"><header class="in-dialog-header"><h2 id="hand-title">Hi</h2></header></dialog>',
    ),
  );
  expect(c.titled).toContain('aria-labelledby="titled-title"');
  expect(c.titled).toContain("<h2>Inside</h2>");
  expect(c.named).toContain('aria-label="Mine"');
  expect(c.named).not.toContain("aria-labelledby");
});

test("Table prints its head and body from data", async () => {
  const c = await cases(rest);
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

test("a column of actions is marked as one, and for cards each cell names its column", async () => {
  const c = await cases(rest);
  expect(fixture("table")).toContain(
    (c["table-actions"] ?? "").replace(/<tbody><\/tbody><\/table>$/, ""),
  );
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

test("HoverCard wires the link it is given, and Slider and DatePicker print the fixture's markup", async () => {
  const c = await cases(more);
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

test("Calendar prints the fixture's markup, and names itself from its month", async () => {
  const c = await cases(calendar);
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
