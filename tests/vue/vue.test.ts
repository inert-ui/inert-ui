// The contract: a generated Vue component prints exactly the markup in html/.
// The pages in cases/ are .vue files, written as a consumer writes them, and
// rendered the way Vue renders a page on a server.
import { expect, test } from "vitest";
import { fixture, normalise } from "../unit/html.ts";
import { cases, fieldId, withId } from "./cases.ts";
import basics from "./cases/basics.vue";
import calendar from "./cases/calendar.vue";
import dialog from "./cases/dialog.vue";
import drawer from "./cases/drawer.vue";
import field from "./cases/field.vue";
import model from "./cases/model.vue";
import more from "./cases/more.vue";
import multi from "./cases/multi.vue";
import rest from "./cases/rest.vue";

test("Button, Badge, Input and Textarea print the fixture's markup", async () => {
  const c = await cases(basics);
  for (const name of ["button", "button-primary", "button-small", "button-danger-disabled"]) {
    expect(fixture("button"), name).toContain(c[name]);
  }
  // A prop written with a dash, as HTML writes an attribute, is the same prop.
  expect(c["button-dashed"]).toBe(c["button-primary"]);
  expect(c["button-cancel"]).toBe(
    normalise('<button class="in-button" type="button">Cancel</button>'),
  );
  expect(c["button-submit"]).toBe(
    normalise('<button class="in-button" type="submit">Save</button>'),
  );
  // The consumer's class comes after ours, in any form Vue takes one.
  expect(c["button-class"]).toContain('class="in-button mine"');
  expect(c["button-classes"]).toContain('class="in-button mine wide"');
  expect(c.badge).toBe('Pro <span class="in-badge">Popular</span>');

  for (const name of ["input", "input-small", "textarea"]) {
    expect(fixture("field"), name).toContain(c[name]);
  }
});

test("Select prints the fixture's markup, rich options included", async () => {
  const c = await cases(basics);
  expect(fixture("select")).toContain(c.select);
  expect(fixture("select")).toContain(c["select-large"]);
});

test("Dialog points its trigger at itself, is named by its heading and prints the fixture's markup", async () => {
  const { wired = "" } = await cases(dialog);
  const at = wired.indexOf("<dialog");
  const trigger = wired.slice(0, at);
  expect(trigger).toContain('commandfor="delete"');
  expect(fixture("dialog")).toContain(trigger);
  // The heading was given its id, and both Buttons of the closing form their type.
  expect(fixture("dialog")).toContain(wired.slice(at));
});

test("what is in the slot is the trigger, and what is inside the dialog is not", async () => {
  const c = await cases(dialog);
  expect(c.inside?.match(/commandfor="two"/g)).toHaveLength(1);
  expect(c.inside).toMatch(/^<button class="in-button" command="show-modal" commandfor="two"/);
  // A plain element is pointed at the dialog too. An attribute it wrote itself is kept.
  expect(c["plain-trigger"]).toMatch(
    /^<button class="in-button" command="request-close" commandfor="plain" type="button">Open<\/button>/,
  );
  // Under a v-if, the element that is rendered is the one.
  expect(c["conditional-trigger"]).toMatch(
    /^<button class="in-button" command="show-modal" commandfor="maybe" type="button">Open<\/button>/,
  );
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

test("inOpen adds no markup: the server sends the dialog closed, with an id to find it by", async () => {
  const c = await cases(dialog);
  expect(c.open).toBe('<dialog class="in-dialog" closedby="any" id="welcome">Hello</dialog>');
  expect(c.closed).toBe('<dialog class="in-dialog" closedby="any" id="later">Hello</dialog>');
  expect(c["open-no-id"]).toMatch(
    /^<dialog class="in-dialog" closedby="any" id="[^"]+">Hello<\/dialog>$/,
  );
  expect(c.heard).toBe('<dialog class="in-dialog" closedby="any">Hello</dialog>');
  expect(c["confirm-open"]).toBe((c["confirm-closed"] ?? "").replaceAll("sure-too", "sure"));
  // v-model:inOpen is the same prop.
  expect((await cases(model)).dialog).toBe(
    '<dialog class="in-dialog" closedby="any" id="modelled">Hello</dialog>',
  );
});

test("Dialog parts print the fixture's markup", async () => {
  const { parts = "" } = await cases(dialog);
  expect(fixture("dialog")).toContain(parts);
});

test("a title may be markup, in a slot of the same name", async () => {
  const c = await cases(dialog);
  expect(c["title-slot"]).toContain(
    '<header class="in-dialog-header"><h2 id="rich-title">Edit <em>profile</em></h2></header>',
  );
  expect(c["title-slot"]).toContain('aria-labelledby="rich-title"');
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
  for (const page of [dialog, field, multi]) {
    const ids = Object.values(await cases(page)).flatMap((html) =>
      [...html.matchAll(/ id="([^"]+)"/g)].map(([, id]) => id),
    );
    // The fixtures' own ids are written twice on these pages: only made-up ones are counted.
    const made = ids.filter((id) => id?.startsWith("v-"));
    expect(made.length).toBeGreaterThan(0);
    expect(new Set(made).size).toBe(made.length);
  }
});

test("Field ties the label, hint and messages to the control inside it", async () => {
  const c = await cases(field);
  expect(fixture("field")).toContain(c["hint-and-invalid"]);
  expect(fixture("field")).toContain(c["server-error"]);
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

test("Field gives a plain control its attributes, and adds to what describes one", async () => {
  const c = await cases(field);
  const plain = fieldId(c["plain-control"] ?? "");
  expect(c["plain-control"]).toContain(
    `<input aria-describedby="${plain}-hint" class="in-input" id="${plain}" name="code">`,
  );
  const id = fieldId(c.described ?? "");
  expect(c.described).toContain(
    `<input aria-describedby="other ${id}-hint" class="in-input" id="${id}" name="code">`,
  );
});

test("an id written on the control is kept, and the label points at it", async () => {
  const c = await cases(field);
  expect(fieldId(c["own-id"] ?? "")).toBe("mine");
  expect(c["own-id"]).toContain('<input class="in-input" id="mine" name="from">');
  // The label may be markup.
  expect(c["label-slot"]).toContain(
    '<label class="in-label" for="rich">Email <small>optional</small></label>',
  );
});

test("Checkbox, Radio and Switch print the fixture's markup", async () => {
  const c = await cases(rest);
  for (const name of ["checkbox", "radios", "switch"]) {
    expect(fixture("choice"), name).toContain(c[name]);
  }
});

test("Menu and Popover wire their trigger and print the fixture's markup", async () => {
  const { menu = "", popover = "" } = await cases(rest);
  const at = menu.indexOf("<div");
  expect(menu.slice(0, at)).toContain('command="toggle-popover"');
  expect(fixture("popover")).toContain(menu.slice(0, at));
  expect(fixture("popover")).toContain(menu.slice(at));

  // A plain element as the trigger is given the attributes.
  const id = /commandfor="([^"]+)"/.exec(popover)?.[1] ?? "";
  expect(id).toMatch(/\S/);
  expect(popover).toMatch(/^<button class="in-button" command="toggle-popover" commandfor=/);
  expect(popover).toContain(`<div class="in-popover" id="${id}" popover>Hello</div>`);
});

test("Accordion and Table print the fixture's markup", async () => {
  const c = await cases(rest);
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

test("Select with inMultiple prints the fixture's markup", async () => {
  const c = await cases(multi);
  for (const name of ["tags", "small", "off", "team"]) {
    expect(fixture("multi-select"), name).toContain(c[name]);
  }
  // A plain <option> is a row as an Option is.
  expect(c.plain).toContain(
    '<label class="in-choice"><input checked class="in-checkbox" name="tags" type="checkbox" value="css">CSS</label>',
  );
});

test("going from one value to several changes the Select's line and nothing else", async () => {
  const { one = "", several = "" } = await cases(multi);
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

test("Select takes its options as data, and prints what Options print", async () => {
  const c = await cases(multi);
  expect(fixture("multi-select")).toContain((await cases(rest))["small-data"]);
  expect(fixture("select")).toContain(c["select-data"]);
  expect(c["select-strings"]).toBe(c["select-children"]);
});

test("Accordion prints its questions from inItems, with one name when exclusive", async () => {
  const c = await cases(rest);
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

test("a MenuItem with action sends a form of its own, by post unless told otherwise", async () => {
  expect((await cases(rest))["menu-sends"]).toBe(
    normalise(
      '<form action="/archive" method="post"><button class="in-menu-item" type="submit">Archive</button></form>',
    ),
  );
});

test("Drawer prints the fixture's markup, and points its trigger at itself", async () => {
  const c = await cases(drawer);
  const html = fixture("drawer");
  const filters = c.filters ?? "";
  const at = filters.indexOf("<dialog");
  expect(filters.slice(0, at)).toContain('commandfor="filters"');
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

test("a heading names the dialog, through our own components too, and a name the consumer gave wins", async () => {
  const c = await cases(dialog);
  expect(c["header-by-hand"]).toBe(
    normalise(
      '<dialog id="hand" aria-labelledby="hand-title" class="in-dialog" closedby="any"><header class="in-dialog-header"><h2 id="hand-title">Hi</h2></header></dialog>',
    ),
  );
  expect(c["own-heading-id"]).toBe(
    normalise(
      '<dialog aria-labelledby="mine" class="in-dialog" closedby="any"><h3 id="mine">Hi</h3></dialog>',
    ),
  );
  expect(c.named).toContain('aria-label="Mine"');
  expect(c.named).not.toContain("aria-labelledby");
});

test("a Button in a closing form submits it, at any depth, unless it says what it is", async () => {
  const { adopts = "", theirs = "" } = await cases(dialog);
  expect(adopts).toContain('<button class="in-button" id="a" type="submit">Close</button>');
  expect(adopts).toContain('<button class="in-button" id="b" type="button">Stay</button>');
  expect(adopts).toContain('<button class="in-button" id="c" type="button">Other</button>');
  // What a component of the consumer's renders is out of the Dialog's sight.
  expect(theirs).toContain('<button class="in-button" id="theirs" type="button">Close</button>');
});

test("Table prints its head and body from data", async () => {
  const c = await cases(rest);
  expect(fixture("table")).toContain(c["table-data"]);
  // A column makes its cells with a function, or names a slot that is given the row.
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
  // v-model holds the chosen day.
  expect(c["calendar-model"]).toBe(c.calendar);
});

test("v-model is the value, the tick or the choice, as the server prints it", async () => {
  const c = await cases(model);
  expect(c.input).toBe(normalise('<input class="in-input" name="name" value="Anna">'));
  expect(c.textarea).toBe(normalise('<textarea class="in-input" name="bio">Hello</textarea>'));
  expect(c.slider).toBe(
    normalise('<input type="range" class="in-slider" name="volume" value="40">'),
  );
  expect(c.checkbox).toBe(
    normalise(
      '<input type="checkbox" class="in-checkbox" name="agreed" checked><input type="checkbox" switch role="switch" class="in-switch" name="alerts">',
    ),
  );
  // A radio is picked while the model is its value.
  expect(c.radio).toBe(
    normalise(
      '<input type="radio" class="in-radio" name="plan" value="free"><input type="radio" class="in-radio" name="plan" value="pro" checked>',
    ),
  );
});

test("v-model on a Select marks the option that is chosen, so the server prints it showing", async () => {
  const c = await cases(model);
  expect(c.select).toContain('<option value="free">Free</option>');
  expect(c.select).toContain('<option selected value="pro">Pro</option>');
  expect(c.select).toContain('<option value="team">Team</option>');
  expect(c["select-plain"]).toContain('<option selected value="pro">Pro</option>');
  expect(c["select-data"]).toContain('<option selected value="pro">pro</option>');
  expect(c["select-data"]).toContain('<option value="free">free</option>');
  // With several values it holds a list, and wins over `selected` on an option.
  const ticked = [...(c.multi ?? "").matchAll(/<input ([^>]*)>/g)].map(([, attrs = ""]) => [
    /value="([^"]+)"/.exec(attrs)?.[1],
    /\bchecked\b/.test(attrs),
  ]);
  expect(ticked).toEqual([
    ["css", true],
    ["html", false],
    ["js", true],
  ]);
});

test("v-model on a group ticks the radio that is picked, over the one written as checked", async () => {
  const c = await cases(model);
  const picked = (html = ""): string[] =>
    [...html.matchAll(/<input ([^>]*)>/g)]
      .filter(([, attrs = ""]) => /\bchecked\b/.test(attrs))
      .map(([, attrs = ""]) => /value="([^"]+)"/.exec(attrs)?.[1] ?? "");
  // The second tab is written in a v-for, which the group looks into.
  expect(picked(c.tabs)).toEqual(["password"]);
  expect(picked(c.segmented)).toEqual(["year"]);
});
