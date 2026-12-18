// The contract: a generated Solid component prints exactly the markup in html/.
// Rendered on the server, where a Solid app renders first.
import { renderToString } from "@solidjs/web";
import type { JSX } from "@solidjs/web";
import { expect, test } from "vitest";
import {
  Accordion,
  Badge,
  Button,
  Checkbox,
  Choice,
  ConfirmDialog,
  DatePicker,
  Details,
  DetailsContent,
  Dialog,
  DialogBody,
  DialogFooter,
  DialogHeader,
  Drawer,
  Field,
  Fieldset,
  HoverCard,
  Input,
  Menu,
  MenuItem,
  MenuLink,
  Option,
  Popover,
  Radio,
  Select,
  Separator,
  Slider,
  Switch,
  Table,
  TableScroll,
  Tooltip,
  Textarea,
} from "../../generated/solid/index.ts";
import { fixture, normalise } from "../unit/html.ts";

const render = (view: () => JSX.Element): string => normalise(renderToString(view));

test("Button prints the fixture's markup", () => {
  const html = fixture("button");
  expect(html).toContain(render(() => <Button>Default</Button>));
  expect(html).toContain(render(() => <Button inVariant="primary">Primary</Button>));
  expect(html).toContain(render(() => <Button inSize="sm">Small</Button>));
  expect(html).toContain(
    render(() => (
      <Button inVariant="danger" disabled>
        Danger
      </Button>
    )),
  );
});

test("Button does not submit unless told to, and keeps a class it is given", () => {
  expect(render(() => <Button>Cancel</Button>)).toBe(
    normalise('<button class="in-button" type="button">Cancel</button>'),
  );
  expect(render(() => <Button type="submit">Save</Button>)).toBe(
    normalise('<button class="in-button" type="submit">Save</button>'),
  );
  expect(render(() => <Button class="mine">Go</Button>)).toContain('class="in-button mine"');
});

test("Input and Textarea print the fixture's markup", () => {
  const html = fixture("field");
  expect(html).toContain(
    render(() => (
      <Input
        id="email"
        name="email"
        type="email"
        autocomplete="email"
        required
        placeholder="you@example.com"
        aria-describedby="email-hint"
      />
    )),
  );
  expect(html).toContain(render(() => <Input inSize="sm" value="Small" aria-label="Small" />));
  expect(html).toContain(
    render(() => <Textarea id="bio" name="bio" aria-describedby="bio-hint" />),
  );
});

test("Select prints the fixture's markup, rich options included", () => {
  expect(fixture("select")).toContain(
    render(() => (
      <Select id="plan" name="plan">
        <option value="">Choose a plan</option>
        <option value="free">Free</option>
        <option value="pro">
          Pro <small>For teams</small> <Badge>Popular</Badge>
        </option>
        <optgroup>
          <legend>Enterprise</legend>
          <option value="ent">Enterprise</option>
          <option value="gov" disabled>
            Government
          </option>
        </optgroup>
      </Select>
    )),
  );
  expect(fixture("select")).toContain(
    render(() => (
      <Select inSize="lg" aria-label="Large">
        <option value="large">Large</option>
        <option value="other">Other</option>
      </Select>
    )),
  );
});

test("Dialog wires what it is handed: trigger, title and closing buttons", () => {
  // The only id written here is the dialog's own. No commandfor, no
  // aria-labelledby, no id on the heading, no type on a button.
  const html = render(() => (
    <Dialog
      id="delete"
      inTrigger={
        <Button inVariant="danger" id="open-delete">
          Delete project
        </Button>
      }
    >
      <h2>Delete this project?</h2>
      <p>This can't be undone.</p>
      <form method="dialog">
        <Button id="delete-cancel">Cancel</Button>
        <Button inVariant="danger" value="delete">
          Delete
        </Button>
      </form>
    </Dialog>
  ));
  const at = html.indexOf("<dialog");
  const trigger = html.slice(0, at);
  const dialog = html.slice(at);
  expect(trigger).toContain('commandfor="delete"');
  expect(dialog).toContain('aria-labelledby="delete-title"');
  expect(fixture("dialog")).toContain(trigger);
  expect(fixture("dialog")).toContain(dialog);
});

test("Dialog leaves alone what the consumer already decided", () => {
  const html = render(() => (
    <Dialog aria-label="Confirm">
      <h2>Delete?</h2>
      <form action="/save">
        <Button>Stays a plain button</Button>
      </form>
      <form method="dialog">
        <Button type="submit">Already a closer</Button>
        <button type="button">Not ours</button>
      </form>
    </Dialog>
  ));
  expect(html).toContain("<h2>Delete?</h2>");
  expect(html).not.toContain("aria-labelledby");
  expect(html).toContain('<button class="in-button" type="button">Stays a plain button');
  expect(html).toContain('<button type="button">Not ours</button>');
  expect(html.match(/type="submit"/g)).toHaveLength(1);
});

test("Dialog prints its header from inTitle and inDescription, and the fixture's markup", () => {
  const html = render(() => (
    <Dialog
      id="edit"
      closedby="any"
      inTitle="Edit profile"
      inDescription="Shown on your public page."
    >
      <DialogBody>
        <form id="edit-form" action="/dialog">
          <Field inLabel="Display name">
            <Input id="display-name" name="name" value="Vlad" required />
          </Field>
        </form>
      </DialogBody>
      <DialogFooter>
        <form method="dialog">
          <Button id="edit-cancel">Cancel</Button>
        </form>
        <Button type="submit" inVariant="primary" id="edit-save" form="edit-form">
          Save
        </Button>
      </DialogFooter>
    </Dialog>
  ));
  expect(fixture("dialog")).toContain(html);
});

test("a DialogHeader written by hand still names the dialog from its heading", () => {
  expect(
    render(() => (
      <Dialog id="d">
        <DialogHeader>
          <h2>Hi</h2>
        </DialogHeader>
      </Dialog>
    )),
  ).toBe(
    normalise(
      '<dialog class="in-dialog" closedby="any" id="d" aria-labelledby="d-title"><header class="in-dialog-header"><h2 id="d-title">Hi</h2></header></dialog>',
    ),
  );
});

test("inTitle wins over a heading inside, and a name the consumer gave wins over both", () => {
  const titled = render(() => (
    <Dialog id="d" inTitle="Title">
      <h2>Inside</h2>
    </Dialog>
  ));
  expect(titled).toContain('aria-labelledby="d-title"');
  expect(titled).toContain("<h2>Inside</h2>");
  const named = render(() => <Dialog id="d" aria-label="Mine" inTitle="Title" />);
  expect(named).toContain('aria-label="Mine"');
  expect(named).not.toContain("aria-labelledby");
});

test("Checkbox, Radio and Switch print their Choice from inLabel", () => {
  const html = fixture("choice");
  expect(html).toContain(
    render(() => <Checkbox name="terms" id="terms" required inLabel="I accept the terms" />),
  );
  expect(html).toContain(
    render(() => <Radio name="plan" value="gov" disabled inLabel="Government" />),
  );
  expect(html).toContain(
    render(() => <Switch name="alerts" id="alerts" value="on" inLabel="Email alerts" />),
  );
  // Without it, the control alone.
  expect(render(() => <Checkbox name="a" />)).toBe(
    normalise('<input type="checkbox" name="a" class="in-checkbox">'),
  );
});

test("Details prints its summary and content from inSummary", () => {
  expect(fixture("accordion")).toContain(
    render(() => (
      <Details id="alone" inSummary="Shipping details">
        <p>Sent within two working days.</p>
      </Details>
    )),
  );
});

test("Tooltip wires the button it is given, or makes one from text", () => {
  const html = fixture("tooltip");
  expect(html).toContain(
    render(() => (
      <Tooltip
        id="archive-tip"
        inTrigger={<Button id="open-archive">What does archiving do?</Button>}
      >
        An archived project is read-only. Nothing in it is deleted, and it can be restored.
      </Tooltip>
    )),
  );
  // A text trigger cannot be given an id; the rest is the fixture.
  expect(html.replace(' id="open-seats"', "")).toContain(
    render(() => (
      <Tooltip id="seats-tip" inTrigger="?" inTriggerLabel="About seats">
        Everyone who can sign in counts as a seat, invited or not.
      </Tooltip>
    )),
  );
  // With no trigger, the note alone, and no id is made up.
  expect(render(() => <Tooltip>Note</Tooltip>)).toBe(
    normalise('<span popover role="tooltip" class="in-tooltip">Note</span>'),
  );
});

test("with no id written, Dialog makes one and points the trigger at it", () => {
  const html = render(() => <Dialog inTrigger={<Button>Open</Button>}>Hello</Dialog>);
  const id = /<dialog [^>]*id="([^"]+)"/.exec(html)?.[1] ?? "";
  expect(id).toMatch(/\S/);
  expect(html).toContain(`commandfor="${id}"`);
  expect(html).toContain('command="show-modal"');
});

test("with no trigger, Dialog prints the element alone and invents no id", () => {
  expect(render(() => <Dialog>Hello</Dialog>)).toBe(
    '<dialog class="in-dialog" closedby="any">Hello</dialog>',
  );
});

test("a click outside closes a Dialog and a Drawer unless closedby says otherwise", () => {
  expect(render(() => <Dialog closedby="closerequest">Hello</Dialog>)).toBe(
    '<dialog class="in-dialog" closedby="closerequest">Hello</dialog>',
  );
  expect(render(() => <Drawer closedby="none">Hello</Drawer>)).toBe(
    '<dialog class="in-dialog in-drawer" closedby="none">Hello</dialog>',
  );
});

test("inOpen adds no markup: the server sends the dialog closed, with an id to find it by", () => {
  for (const open of [true, false]) {
    expect(
      render(() => (
        <Dialog id="d" inOpen={open}>
          Hello
        </Dialog>
      )),
    ).toBe('<dialog class="in-dialog" closedby="any" id="d">Hello</dialog>');
  }
  expect(render(() => <Dialog inOpen>Hello</Dialog>)).toMatch(
    /^<dialog class="in-dialog" closedby="any" id="[^"]+">Hello<\/dialog>$/,
  );
  expect(
    render(() => (
      <Drawer id="d" inOpen>
        Hello
      </Drawer>
    )),
  ).toBe('<dialog class="in-dialog in-drawer" closedby="any" id="d">Hello</dialog>');
  expect(render(() => <Dialog onInOpenChange={() => undefined}>Hello</Dialog>)).toBe(
    '<dialog class="in-dialog" closedby="any">Hello</dialog>',
  );
});

test("a ConfirmDialog stays open on a click outside, and a closedby written on it wins", () => {
  expect(
    render(() => <ConfirmDialog id="c" inTitle="Delete?" inConfirmLabel="Delete" />),
  ).toContain('closedby="closerequest"');
  const html = render(() => (
    <ConfirmDialog id="c" inTitle="Delete?" inConfirmLabel="Delete" closedby="any" />
  ));
  expect(html).toContain('closedby="any"');
  expect(html).not.toContain("closerequest");
});

test("ConfirmDialog takes inOpen as a Dialog does", () => {
  const closed = render(() => <ConfirmDialog id="c" inTitle="Delete?" inConfirmLabel="Delete" />);
  expect(
    render(() => <ConfirmDialog id="c" inTitle="Delete?" inConfirmLabel="Delete" inOpen />),
  ).toBe(closed);
});

test("Field ties the label, hint and messages to the control it is given", () => {
  const html = fixture("field");
  expect(html).toContain(
    render(() => (
      <Field
        id="email-field"
        inLabel="Email"
        inHint="We only use it to sign you in."
        inInvalid="Enter a valid email address."
      >
        <Input
          id="email"
          name="email"
          type="email"
          autocomplete="email"
          required
          placeholder="you@example.com"
        />
      </Field>
    )),
  );
  // An error from the server is linked and marks the control invalid.
  expect(html).toContain(
    render(() => (
      <Field id="username-field" inLabel="Username" inError="That name is already taken.">
        <Input
          id="username"
          name="username"
          autocomplete="username"
          spellcheck="false"
          autocapitalize="none"
          value="vlad"
        />
      </Field>
    )),
  );
  // No message, no element.
  expect(
    render(() => (
      <Field inLabel="Bio" inError={undefined}>
        <Textarea id="bio" />
      </Field>
    )),
  ).toBe(
    normalise(
      '<div class="in-field"><label class="in-label" for="bio">Bio</label><textarea class="in-input" id="bio"></textarea></div>',
    ),
  );
});

test("with no id written, Field makes one and uses it everywhere", () => {
  const html = render(() => (
    <Field inLabel="Plan" inHint="You can change it later.">
      <Select name="plan">
        <option>Free</option>
      </Select>
    </Field>
  ));
  const id = /<label [^>]*for="([^"]+)"/.exec(html)?.[1] ?? "";
  expect(id).toMatch(/\S/);
  expect(html).toContain(
    `<select aria-describedby="${id}-hint" class="in-select" id="${id}" name="plan">`,
  );
  expect(html).toContain(`id="${id}-hint"`);
});

test("the README's first example prints a wired, named, closable dialog", () => {
  const html = render(() => (
    <Dialog inTrigger={<Button inVariant="danger">Delete project</Button>}>
      <h2>Delete this project?</h2>
      <p>This can't be undone.</p>
      <form method="dialog">
        <Button>Cancel</Button>
      </form>
    </Dialog>
  ));
  const id = /commandfor="([^"]+)"/.exec(html)?.[1] ?? "";
  expect(html).toBe(
    normalise(`
    <button class="in-button" type="button" data-variant="danger" commandfor="${id}" command="show-modal">Delete project</button>
    <dialog class="in-dialog" closedby="any" id="${id}" aria-labelledby="${id}-title">
      <h2 id="${id}-title">Delete this project?</h2>
      <p>This can't be undone.</p>
      <form method="dialog"><button class="in-button" type="submit">Cancel</button></form>
    </dialog>`),
  );
});

test("a Field inside a Dialog still gets its one control", () => {
  const html = render(() => (
    <Dialog aria-label="Rename">
      <Field inLabel="Name">
        <Input id="rename" />
      </Field>
    </Dialog>
  ));
  expect(html).toContain('<label class="in-label" for="rename">Name</label>');
});

test("Checkbox, Radio and Switch print the fixture's markup", () => {
  const html = fixture("choice");
  expect(html).toContain(
    render(() => (
      <Choice>
        <Checkbox name="terms" id="terms" required />I accept the terms
      </Choice>
    )),
  );
  expect(html).toContain(
    render(() => (
      <Fieldset id="plan-group">
        <legend>Plan</legend>
        <Choice>
          <Radio name="plan" id="plan-free" value="free" checked /> Free
        </Choice>
        <Choice>
          <Radio name="plan" id="plan-pro" value="pro" /> Pro
        </Choice>
        <Choice>
          <Radio name="plan" id="plan-team" value="team" /> Team
        </Choice>
        <Choice>
          <Radio name="plan" value="gov" disabled /> Government
        </Choice>
      </Fieldset>
    )),
  );
  expect(html).toContain(
    render(() => (
      <Choice>
        <Switch name="alerts" id="alerts" value="on" />
        Email alerts
      </Choice>
    )),
  );
});

test("Menu and Popover wire their trigger and print the fixture's markup", () => {
  const html = render(() => (
    <Menu id="more" inTrigger={<Button id="open-menu">Options</Button>}>
      <MenuLink href="#settings" id="item-settings">
        Settings
      </MenuLink>
      <MenuItem id="item-duplicate">Duplicate</MenuItem>
      <MenuItem disabled>Archive</MenuItem>
      <Separator />
      <MenuItem
        action="/popover"
        method="get"
        name="deleted"
        value="812"
        inVariant="danger"
        id="item-delete"
      >
        Delete
      </MenuItem>
    </Menu>
  ));
  const at = html.indexOf("<div");
  expect(html.slice(0, at)).toContain('command="toggle-popover"');
  expect(fixture("popover")).toContain(html.slice(0, at));
  expect(fixture("popover")).toContain(html.slice(at));

  const plain = render(() => <Popover inTrigger={<Button>Info</Button>}>Hello</Popover>);
  const id = /commandfor="([^"]+)"/.exec(plain)?.[1] ?? "";
  expect(id).toMatch(/\S/);
  expect(plain).toContain(`<div class="in-popover" id="${id}" popover>Hello</div>`);
});

test("a MenuItem with action sends a form of its own, by post unless told otherwise", () => {
  expect(render(() => <MenuItem action="/archive">Archive</MenuItem>)).toBe(
    normalise(
      '<form action="/archive" method="post"><button class="in-menu-item" type="submit">Archive</button></form>',
    ),
  );
  expect(render(() => <MenuItem>Copy</MenuItem>)).toBe(
    normalise('<button class="in-menu-item" type="button">Copy</button>'),
  );
});

test("Accordion prints its questions from inItems, with one name when exclusive", () => {
  const html = render(() => (
    <Accordion
      id="faq"
      inExclusive
      inItems={[
        {
          id: "faq-js",
          open: true,
          summary: "Does it need JavaScript?",
          content: <p>No. The browser opens and closes it.</p>,
        },
        {
          id: "faq-server",
          summary: "Does it work on the server?",
          content: <p>Yes. There is no state to hold, so there is nothing to hydrate.</p>,
        },
        {
          id: "faq-find",
          summary: "Can find-in-page see what is closed?",
          content: <p>Where the browser supports it, a match inside a closed item opens it.</p>,
        },
      ]}
    />
  ));
  expect(fixture("accordion")).toContain(html);

  // Without an id, the name is made up, and every question shares it.
  const made = render(() => (
    <Accordion
      inExclusive
      inItems={[
        { summary: "A", content: "1" },
        { summary: "B", content: "2" },
      ]}
    />
  ));
  const names = [...made.matchAll(/name="([^"]+)"/g)].map((m) => m[1]);
  expect(names).toHaveLength(2);
  expect(names[0]).toMatch(/\S/);
  expect(names[1]).toBe(names[0]);

  // Not exclusive: no name. A question's own name and class are kept.
  expect(
    render(() => (
      <Accordion inItems={[{ summary: "A", content: "1", name: "mine", class: "wide" }]} />
    )),
  ).toBe(
    normalise(
      '<div class="in-accordion"><details name="mine" class="in-details wide"><summary>A</summary><div class="in-details-content">1</div></details></div>',
    ),
  );
});

test("Select takes its options as data, and prints what Options print", () => {
  expect(fixture("select")).toContain(
    render(() => (
      <Select
        inSize="lg"
        aria-label="Large"
        inOptions={[
          { value: "large", content: "Large" },
          { value: "other", content: "Other" },
        ]}
      />
    )),
  );
  expect(render(() => <Select inOptions={["S", { value: "M", disabled: true }]} />)).toBe(
    render(() => (
      <Select>
        <Option value="S">S</Option>
        <Option value="M" disabled>
          M
        </Option>
      </Select>
    )),
  );
  // With several values, the data becomes rows like Options do.
  expect(fixture("multi-select")).toContain(
    render(() => (
      <Select
        inMultiple
        inLabel="Small"
        inSize="sm"
        id="small"
        name="small"
        inOptions={[
          { value: "a", content: "One", selected: true },
          { value: "b", content: "Two", selected: true },
        ]}
      />
    )),
  );
});

test("Accordion, Details and Table print the fixture's markup", () => {
  expect(fixture("accordion")).toContain(
    render(() => (
      <Accordion id="faq">
        <Details name="faq" id="faq-js" open>
          <summary>Does it need JavaScript?</summary>
          <DetailsContent>
            <p>No. The browser opens and closes it.</p>
          </DetailsContent>
        </Details>
      </Accordion>
    )).replace("</div></details></div>", "</div></details>"),
  );
  expect(fixture("table")).toContain(
    render(() => (
      <TableScroll>
        <Table inVariant="zebra" inSize="sm" id="compact">
          <thead>
            <tr>
              <th scope="col">Plan</th>
              <th scope="col" data-align="end">
                Seats
              </th>
              <th scope="col" data-align="end">
                Price
              </th>
            </tr>
          </thead>
        </Table>
      </TableScroll>
    )).replace("</thead></table></div>", "</thead>"),
  );
});

const plans = [
  ["Free", "1", "0"],
  ["Pro", "5", "29"],
  ["Team", "25", "99"],
  ["Enterprise", "Unlimited", "Ask"],
] as const;

test("Table takes its header cells in inHead and puts its rows in a tbody", () => {
  expect(fixture("table")).toContain(
    render(() => (
      <TableScroll>
        <Table
          inVariant="zebra"
          inSize="sm"
          id="compact"
          inHead={
            <>
              <th scope="col">Plan</th>
              <th scope="col" data-align="end">
                Seats
              </th>
              <th scope="col" data-align="end">
                Price
              </th>
            </>
          }
        >
          {plans.map(([plan, seats, price]) => (
            <tr>
              <th scope="row">{plan}</th>
              <td data-align="end">{seats}</td>
              <td data-align="end">{price}</td>
            </tr>
          ))}
        </Table>
      </TableScroll>
    )),
  );
});

test("a string in inHead becomes a column heading, and a cell of your own is kept", () => {
  expect(
    render(() => (
      <Table
        inHead={[
          "Plan",
          <th scope="col" data-align="end">
            Seats
          </th>,
        ]}
      >
        <tr>
          <td>Free</td>
          <td>1</td>
        </tr>
      </Table>
    )),
  ).toBe(
    normalise(
      '<table class="in-table"><thead><tr><th scope="col">Plan</th><th scope="col" data-align="end">Seats</th></tr></thead><tbody><tr><td>Free</td><td>1</td></tr></tbody></table>',
    ),
  );
  // No head, no wrapping: the children are the whole table.
  expect(render(() => <Table inHead={[]} />)).toBe(normalise('<table class="in-table"></table>'));
});

const subscribers = [
  {
    id: "812",
    name: "Anna Kowalska",
    email: "anna@example.com",
    plan: "Pro",
    messages: "1,204",
    status: "Active",
  },
  {
    id: "813",
    name: "Jan Nowak",
    email: "jan@example.com",
    plan: "Free",
    messages: "87",
    status: "Active",
  },
  {
    id: "814",
    name: "Ola Zielińska",
    email: "ola@example.com",
    plan: "Team",
    messages: "15,930",
    status: "Paused",
  },
  {
    id: "815",
    name: "Piotr Wiśniewski",
    email: "piotr@example.com",
    plan: "Free",
    messages: "0",
    status: "Invited",
  },
  {
    id: "816",
    name: "Ewa Lewandowska",
    email: "ewa@example.com",
    plan: "Pro",
    messages: "642",
    status: "Active",
  },
  {
    id: "817",
    name: "Marek Dąbrowski",
    email: "marek@example.com",
    plan: "Team",
    messages: "9,311",
    status: "Active",
  },
  {
    id: "818",
    name: "Zofia Kamińska",
    email: "zofia@example.com",
    plan: "Free",
    messages: "12",
    status: "Paused",
  },
  {
    id: "819",
    name: "Tomasz Zieliński",
    email: "tomasz@example.com",
    plan: "Pro",
    messages: "3,078",
    status: "Active",
  },
];

test("Table prints the whole fixture table from inHead settings and inBody rows", () => {
  expect(fixture("table")).toContain(
    render(() => (
      <Table
        id="subscribers"
        data-sticky
        inHead={[
          { content: "Select", hideLabel: true },
          { content: "Name", sort: "ascending", href: "?sort=name&dir=desc", rowHeader: true },
          "Email",
          "Plan",
          { content: "Messages", align: "end" },
          "Status",
        ]}
        inBody={subscribers.map((s) => [
          <Checkbox
            name="ids"
            value={s.id}
            aria-label={`Select ${s.name}`}
            checked={s.id === "813"}
          />,
          s.name,
          s.email,
          s.plan,
          s.messages,
          <Badge>{s.status}</Badge>,
        ])}
      />
    )).replace(' data-sticky="true"', " data-sticky"),
  );
});

test("columns can make their own cells from the rows they are given", () => {
  expect(fixture("table")).toContain(
    render(() => (
      <Table
        id="subscribers"
        data-sticky
        inBody={subscribers}
        inHead={[
          {
            content: "Select",
            hideLabel: true,
            cell: (s) => (
              <Checkbox
                name="ids"
                value={s.id}
                aria-label={`Select ${s.name}`}
                checked={s.id === "813"}
              />
            ),
          },
          {
            content: "Name",
            sort: "ascending",
            href: "?sort=name&dir=desc",
            rowHeader: true,
            cell: (s) => s.name,
          },
          { content: "Email", cell: (s) => s.email },
          { content: "Plan", cell: (s) => s.plan },
          { content: "Messages", align: "end", cell: (s) => s.messages },
          { content: "Status", cell: (s) => <Badge>{s.status}</Badge> },
        ]}
      />
    )).replace(' data-sticky="true"', " data-sticky"),
  );
});

test("a row can carry attributes, a cell can override its column, and inBody needs no head", () => {
  expect(
    render(() => (
      <Table
        inHead={[{ content: "Seats", align: "end" }, "Plan"]}
        inBody={[
          { cells: ["5", "Pro"], id: "pro" },
          [{ content: "Ask", align: "start", colspan: 2 }],
        ]}
      />
    )),
  ).toBe(
    normalise(
      '<table class="in-table"><thead><tr><th scope="col" data-align="end">Seats</th><th scope="col">Plan</th></tr></thead><tbody><tr id="pro"><td data-align="end">5</td><td>Pro</td></tr><tr><td colspan="2">Ask</td></tr></tbody></table>',
    ),
  );
  expect(render(() => <Table inBody={[["Free", "1"]]} />)).toBe(
    normalise('<table class="in-table"><tbody><tr><td>Free</td><td>1</td></tr></tbody></table>'),
  );
});

const members = [
  {
    id: "812",
    name: "Anna Kowalska",
    email: "anna@example.com",
    role: "Owner",
    messages: "1,204",
    seen: "Today, 9:41",
  },
  {
    id: "813",
    name: "Jan Nowak",
    email: "jan@example.com",
    role: "Editor",
    messages: "87",
    seen: "Yesterday",
  },
  {
    id: "814",
    name: "Ola Zielińska",
    email: "ola@example.com",
    role: "Viewer",
    messages: "15,930",
    seen: "12 December",
  },
];

test("a column of actions is marked as one, and for cards each cell names its column", () => {
  expect(fixture("table")).toContain(
    render(() => (
      <Table
        id="members"
        inMobile="cards"
        inBody={members}
        inHead={[
          {
            content: "Select",
            hideLabel: true,
            cell: (m) => <Checkbox name="members" value={m.id} aria-label={`Select ${m.name}`} />,
          },
          { content: "Name", rowHeader: true, cell: (m) => m.name },
          { content: "Email", cell: (m) => <span data-stretch="off">{m.email}</span> },
          { content: "Role", cell: (m) => m.role },
          { content: "Messages", align: "end", cell: (m) => m.messages },
          { content: "Last seen", cell: (m) => m.seen },
          {
            content: "Actions",
            hideLabel: true,
            actions: true,
            cell: () => (
              <>
                <Button inSize="sm">Edit</Button>
                <Button inSize="sm" inVariant="danger">
                  Remove
                </Button>
              </>
            ),
          },
        ]}
      />
    )),
  );
});

test("actions can be left in their place, a table that is no cards names no column, and a cell's own name wins", () => {
  expect(
    render(() => (
      <Table
        inHead={["Plan", { content: "Do", actions: true, sticky: false, class: "mine" }]}
        inBody={[["Free", { content: "Open", class: "yours" }]]}
      />
    )),
  ).toBe(
    normalise(
      '<table class="in-table"><thead><tr><th scope="col">Plan</th><th scope="col" class="in-table-actions mine" data-sticky="off">Do</th></tr></thead><tbody><tr><td>Free</td><td class="in-table-actions yours" data-sticky="off">Open</td></tr></tbody></table>',
    ),
  );
  expect(
    render(() => (
      <Table
        inMobile="cards"
        inHead={["Plan", { content: <b>Seats</b> }, "Price"]}
        inBody={[["Free", "1", { content: "0", "data-label": "A month" }]]}
      />
    )),
  ).toBe(
    normalise(
      '<table class="in-table" data-mobile="cards"><thead><tr><th scope="col">Plan</th><th scope="col"><b>Seats</b></th><th scope="col">Price</th></tr></thead><tbody><tr><td data-label="Plan">Free</td><td>1</td><td data-label="A month">0</td></tr></tbody></table>',
    ),
  );
});

test("a callback costs nothing on the server", () => {
  expect(render(() => <Input onInValueChange={() => undefined} />)).toBe(
    '<input class="in-input">',
  );
  expect(render(() => <Switch onInCheckedChange={() => undefined} />)).toBe(
    normalise('<input class="in-switch" type="checkbox" switch="" role="switch">'),
  );
});

test("ConfirmDialog prints the fixture's markup, whether it sends a form or closes", () => {
  const html = fixture("confirm-dialog");
  const sends = render(() => (
    <ConfirmDialog
      id="remove"
      inTrigger={
        <Button inVariant="danger" id="open-remove">
          Delete project
        </Button>
      }
      inTitle="Delete this project?"
      inDescription="This can't be undone."
      inConfirmLabel="Delete"
      inVariant="danger"
      action="/confirm-dialog?removed=1"
    />
  ));
  const at = sends.indexOf("<dialog");
  expect(html).toContain(sends.slice(0, at));
  expect(html).toContain(sends.slice(at));

  expect(html).toContain(
    render(() => (
      <ConfirmDialog
        id="archive"
        inTitle="Archive this project?"
        inConfirmLabel="Archive"
        inCancelLabel="Not now"
      />
    )),
  );
});

test("an initial value is given the way Solid gives one, and the form carries it", () => {
  // What the inert-ui-solid skill tells an agent to write.
  expect(render(() => <Input name="name" defaultValue="Vlad" />)).toBe(
    normalise('<input class="in-input" name="name" value="Vlad">'),
  );
  expect(render(() => <Button class={["mine", { active: true, off: false }]}>Go</Button>)).toBe(
    normalise('<button class="in-button mine active" type="button">Go</button>'),
  );
});

test("Select with inMultiple prints the fixture's markup", () => {
  const html = fixture("multi-select");
  expect(html).toContain(
    render(() => (
      <Select inMultiple inLabel="Tags" id="tags" name="tags">
        <Option value="css">CSS</Option>
        <Option value="html" selected>
          HTML
        </Option>
        <Option value="js">
          JavaScript <small>Optional</small>
        </Option>
        <Option value="wasm" disabled>
          WebAssembly
        </Option>
      </Select>
    )),
  );
  expect(html).toContain(
    render(() => (
      <Field inLabel="Team" inHint="Everyone you pick gets an invitation.">
        <Select inMultiple inLabel="Choose people" id="team" name="team">
          <Option value="anna">Anna</Option>
          <Option value="jan">Jan</Option>
        </Select>
      </Field>
    )),
  );
  expect(html).toContain(
    render(() => (
      <Select inMultiple inLabel="Small" inSize="sm" id="small" name="small">
        <Option value="a" selected>
          One
        </Option>
        <Option value="b" selected>
          Two
        </Option>
      </Select>
    )),
  );
  expect(html).toContain(
    render(() => (
      <Select inMultiple inLabel="Regions" id="off" name="region" disabled>
        <Option value="eu" selected>
          Europe
        </Option>
      </Select>
    )),
  );
});

// An Option made inside the consumer's own component is still found: it reads
// where it is from context, which is the one place this library uses context.
function Languages(): JSX.Element {
  return (
    <>
      <Option value="css">CSS</Option>
      <optgroup>
        <Option value="html">HTML</Option>
      </optgroup>
    </>
  );
}

test("going from one value to several changes the Select's line and nothing else", () => {
  expect(
    render(() => (
      <Select name="tags">
        <Languages />
      </Select>
    )),
  ).toContain(
    normalise('<option value="css">CSS</option><optgroup><option value="html">HTML</option>'),
  );
  const several = render(() => (
    <Select name="tags" inMultiple inLabel="Tags" class="wide" aria-label="Pick tags">
      <Languages />
    </Select>
  ));
  expect(several).not.toContain("<option");
  expect(several.match(/<input class="in-checkbox" name="tags" type="checkbox"/g)).toHaveLength(2);
  expect(several).toMatch(
    /^<div class="in-multiselect wide"><button aria-label="Pick tags" class="in-button" /,
  );
});

test("with no id written, a Select with inMultiple makes one, and a Field uses it", () => {
  const html = render(() => (
    <Field inLabel="Tags" inError="Pick at least one.">
      <Select inMultiple inLabel="Choose">
        <Option value="css">CSS</Option>
      </Select>
    </Field>
  ));
  const id = /<label [^>]*for="([^"]+)"/.exec(html)?.[1] ?? "";
  expect(id).toMatch(/\S/);
  // The label points at the button, not at the box around it.
  expect(html).toContain('<div class="in-multiselect"><button');
  expect(html).toMatch(new RegExp(`<button [^>]*aria-invalid="true"[^>]* id="${id}"`));
  expect(html).toContain(`aria-describedby="${id}-error"`);
  expect(html).toContain(`commandfor="${id}-options"`);
  expect(html).toContain(
    `<fieldset aria-labelledby="${id}" class="in-popover in-multiselect-options" id="${id}-options" popover>`,
  );
});

test("Drawer prints the fixture's markup, and is wired as a Dialog is", () => {
  const html = fixture("drawer");
  const filters = render(() => (
    <Drawer inTrigger={<Button id="open-filters">Filters</Button>} id="filters" closedby="any">
      <DialogHeader>
        <h2>Filters</h2>
        <p>Narrow the list.</p>
      </DialogHeader>
      <DialogBody>
        <label class="in-choice">
          <input class="in-checkbox" type="checkbox" name="active" /> Active only
        </label>
        <div class="tall" />
      </DialogBody>
      <DialogFooter>
        <form method="dialog">
          <Button id="filters-close">Close</Button>
        </form>
      </DialogFooter>
    </Drawer>
  ));
  const at = filters.indexOf("<dialog");
  expect(html).toContain(filters.slice(0, at));
  expect(html).toContain(filters.slice(at));

  expect(html).toContain(
    render(() => (
      <Drawer id="nav" inSide="start">
        <h2>Menu</h2>
        <a href="#drawer">Home</a>
        <form method="dialog">
          <Button id="nav-close">Close</Button>
        </form>
      </Drawer>
    )),
  );
  expect(html).toContain(
    render(() => (
      <Drawer id="share" inSide="bottom" closedby="any">
        <h2>Share</h2>
        <p>Anyone with the link can view.</p>
        <form method="dialog">
          <Button id="share-done">Done</Button>
        </form>
      </Drawer>
    )),
  );
});

test("HoverCard wires the link it is given and prints its header", () => {
  const html = fixture("hover-card");
  expect(html).toContain(
    render(() => (
      <HoverCard
        id="anna"
        inTrigger={
          <a href="#anna" id="anna-link">
            Anna Kowalska
          </a>
        }
        inTitle="Anna Kowalska"
        inSubtitle="Joined March 2024"
      >
        Writes the weekly digest.
      </HoverCard>
    )),
  );
  expect(html).toContain(
    render(() => (
      <HoverCard
        id="jan"
        inTrigger={
          <a href="#jan" id="jan-link">
            Jan Novak
          </a>
        }
      >
        On the Pro plan since 2025.
      </HoverCard>
    )),
  );
  expect(render(() => <HoverCard>Card</HoverCard>)).toBe(
    normalise('<span popover class="in-popover in-hover-card">Card</span>'),
  );
});

test("Slider and DatePicker print the fixture's markup", () => {
  expect(fixture("slider")).toContain(
    render(() => (
      <Slider
        id="price"
        name="price"
        min="0"
        max="500"
        step="50"
        value="250"
        aria-describedby="price-hint"
      />
    )),
  );
  expect(fixture("slider")).toContain(render(() => <Slider id="locked" value="70" disabled />));
  expect(fixture("date-picker")).toContain(
    render(() => (
      <DatePicker
        id="trip"
        name="trip"
        min="2026-11-01"
        max="2026-12-31"
        value="2026-11-29"
        aria-describedby="trip-hint"
      />
    )),
  );
  expect(fixture("date-picker")).toContain(
    render(() => <DatePicker inSize="sm" aria-label="Small" />),
  );
});
