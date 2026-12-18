// The contract: a generated React component prints exactly the markup in html/.
// Rendered on the server, as a Server Component would be.
import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import {
  Alert,
  Avatar,
  Card,
  Empty,
  Icon,
  Item,
  Kbd,
  Meter,
  Pagination,
  Progress,
  Skeleton,
  Spinner,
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
} from "../../generated/react/index.ts";
import { fixture, normalise } from "./html.ts";

const render = (element: ReactElement): string => normalise(renderToStaticMarkup(element));

test("Button prints the fixture's markup", () => {
  const html = fixture("button");
  expect(html).toContain(render(<Button>Default</Button>));
  expect(html).toContain(render(<Button inVariant="primary">Primary</Button>));
  expect(html).toContain(render(<Button inSize="sm">Small</Button>));
  expect(html).toContain(
    render(
      <Button inVariant="danger" disabled>
        Danger
      </Button>,
    ),
  );
});

test("Button does not submit unless told to, and keeps a class it is given", () => {
  expect(render(<Button>Cancel</Button>)).toBe(
    normalise('<button class="in-button" type="button">Cancel</button>'),
  );
  expect(render(<Button type="submit">Save</Button>)).toBe(
    normalise('<button class="in-button" type="submit">Save</button>'),
  );
  expect(render(<Button className="mine">Go</Button>)).toContain('class="in-button mine"');
});

test("Input and Textarea print the fixture's markup", () => {
  const html = fixture("field");
  expect(html).toContain(
    render(
      <Input
        id="email"
        name="email"
        type="email"
        autoComplete="email"
        required
        placeholder="you@example.com"
        aria-describedby="email-hint"
      />,
    ),
  );
  expect(html).toContain(render(<Input inSize="sm" defaultValue="Small" aria-label="Small" />));
  expect(html).toContain(render(<Textarea id="bio" name="bio" aria-describedby="bio-hint" />));
});

test("Select prints the fixture's markup, rich options included", () => {
  const plan = (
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
  );
  expect(fixture("select")).toContain(render(plan));
  expect(fixture("select")).toContain(
    render(
      <Select inSize="lg" aria-label="Large">
        <option value="large">Large</option>
        <option value="other">Other</option>
      </Select>,
    ),
  );
});

test("Dialog wires what it is handed: trigger, title and closing buttons", () => {
  // The only id written here is the dialog's own. No commandfor, no
  // aria-labelledby, no id on the heading, no type on a button.
  const html = render(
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
    </Dialog>,
  );
  const at = html.indexOf("<dialog");
  const trigger = html.slice(0, at);
  const dialog = html.slice(at);
  expect(trigger).toContain('commandfor="delete"');
  expect(dialog).toContain('aria-labelledby="delete-title"');
  expect(fixture("dialog")).toContain(trigger);
  expect(fixture("dialog")).toContain(dialog);
});

test("Dialog leaves alone what the consumer already decided", () => {
  const html = render(
    <Dialog aria-label="Confirm">
      <h2>Delete?</h2>
      <form method="dialog">
        <Button type="button">Not a closer</Button>
      </form>
      <form action="/save">
        <Button>Stays a plain button</Button>
      </form>
    </Dialog>,
  );
  expect(html).toContain("<h2>Delete?</h2>");
  expect(html).not.toContain("aria-labelledby");
  expect(html).not.toContain('type="submit"');
});

test("Dialog prints its header from inTitle and inDescription, and the fixture's markup", () => {
  const html = render(
    <Dialog
      id="edit"
      closedby="any"
      inTitle="Edit profile"
      inDescription="Shown on your public page."
    >
      <DialogBody>
        <form id="edit-form" action="/dialog">
          <Field inLabel="Display name">
            <Input id="display-name" name="name" defaultValue="Vlad" required />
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
    </Dialog>,
  );
  expect(fixture("dialog")).toContain(html);
});

test("a DialogHeader written by hand still names the dialog from its heading", () => {
  expect(
    render(
      <Dialog id="d">
        <DialogHeader>
          <h2>Hi</h2>
        </DialogHeader>
      </Dialog>,
    ),
  ).toBe(
    normalise(
      '<dialog class="in-dialog" closedby="any" id="d" aria-labelledby="d-title"><header class="in-dialog-header"><h2 id="d-title">Hi</h2></header></dialog>',
    ),
  );
});

test("inTitle wins over a heading inside, and a name the consumer gave wins over both", () => {
  const titled = render(
    <Dialog id="d" inTitle="Title">
      <h2>Inside</h2>
    </Dialog>,
  );
  expect(titled).toContain('aria-labelledby="d-title"');
  expect(titled).toContain("<h2>Inside</h2>");
  const named = render(<Dialog id="d" aria-label="Mine" inTitle="Title" />);
  expect(named).toContain('aria-label="Mine"');
  expect(named).not.toContain("aria-labelledby");
});

test("Checkbox, Radio and Switch print their Choice from inLabel", () => {
  const html = fixture("choice");
  expect(html).toContain(
    render(<Checkbox name="terms" id="terms" required inLabel="I accept the terms" />),
  );
  expect(html).toContain(render(<Radio name="plan" value="gov" disabled inLabel="Government" />));
  expect(html).toContain(
    render(<Switch name="alerts" id="alerts" value="on" inLabel="Email alerts" />),
  );
  // Without it, the control alone.
  expect(render(<Checkbox name="a" />)).toBe(
    normalise('<input type="checkbox" name="a" class="in-checkbox">'),
  );
});

test("Details prints its summary and content from inSummary", () => {
  expect(fixture("accordion")).toContain(
    render(
      <Details id="alone" inSummary="Shipping details">
        <p>Sent within two working days.</p>
      </Details>,
    ),
  );
});

test("Tooltip wires the button it is given, or makes one from text", () => {
  const html = fixture("tooltip");
  expect(html).toContain(
    render(
      <Tooltip
        id="archive-tip"
        inTrigger={<Button id="open-archive">What does archiving do?</Button>}
      >
        An archived project is read-only. Nothing in it is deleted, and it can be restored.
      </Tooltip>,
    ),
  );
  // A text trigger cannot be given an id; the rest is the fixture.
  expect(html.replace(' id="open-seats"', "")).toContain(
    render(
      <Tooltip id="seats-tip" inTrigger="?" inTriggerLabel="About seats">
        Everyone who can sign in counts as a seat, invited or not.
      </Tooltip>,
    ),
  );
  // With no trigger, the note alone, and no id is made up.
  expect(render(<Tooltip>Note</Tooltip>)).toBe(
    normalise('<span popover role="tooltip" class="in-tooltip">Note</span>'),
  );
});

test("HoverCard wires the link it is given and prints its header", () => {
  const html = fixture("hover-card");
  expect(html).toContain(
    render(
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
      </HoverCard>,
    ),
  );
  expect(html).toContain(
    render(
      <HoverCard
        id="jan"
        inTrigger={
          <a href="#jan" id="jan-link">
            Jan Novak
          </a>
        }
      >
        On the Pro plan since 2025.
      </HoverCard>,
    ),
  );
  // With no trigger, the card alone, and no id is made up.
  expect(render(<HoverCard>Card</HoverCard>)).toBe(
    normalise('<span popover class="in-popover in-hover-card">Card</span>'),
  );
});

test("Slider and DatePicker print the fixture's markup", () => {
  expect(fixture("slider")).toContain(
    render(
      <Slider
        id="price"
        name="price"
        min="0"
        max="500"
        step="50"
        defaultValue="250"
        aria-describedby="price-hint"
      />,
    ),
  );
  expect(fixture("slider")).toContain(render(<Slider id="locked" defaultValue="70" disabled />));
  expect(fixture("date-picker")).toContain(
    render(
      <DatePicker
        id="trip"
        name="trip"
        min="2026-11-01"
        max="2026-12-31"
        defaultValue="2026-11-29"
        aria-describedby="trip-hint"
      />,
    ),
  );
  expect(fixture("date-picker")).toContain(render(<DatePicker inSize="sm" aria-label="Small" />));
});

test("with no id written, Dialog makes one and points the trigger at it", () => {
  const html = render(<Dialog inTrigger={<Button>Open</Button>}>Hello</Dialog>);
  const id = html.match(/<dialog [^>]*id="([^"]+)"/)?.[1];
  expect(id ?? "").toMatch(/\S/);
  expect(html).toContain(`commandfor="${id}"`);
  expect(html).toContain('command="show-modal"');
});

test("with no trigger, Dialog prints the element alone and invents no id", () => {
  expect(render(<Dialog>Hello</Dialog>)).toBe(
    '<dialog class="in-dialog" closedby="any">Hello</dialog>',
  );
});

test("a click outside closes a Dialog and a Drawer unless closedby says otherwise", () => {
  expect(render(<Dialog closedby="closerequest">Hello</Dialog>)).toBe(
    '<dialog class="in-dialog" closedby="closerequest">Hello</dialog>',
  );
  expect(render(<Drawer closedby="none">Hello</Drawer>)).toBe(
    '<dialog class="in-dialog in-drawer" closedby="none">Hello</dialog>',
  );
});

test("inOpen adds no markup: the server sends the dialog closed, with an id to find it by", () => {
  // HTML has no attribute that opens a modal, so there is nothing to print.
  // `open` would make it a dialog that is not modal.
  for (const open of [true, false]) {
    expect(
      render(
        <Dialog id="d" inOpen={open}>
          Hello
        </Dialog>,
      ),
    ).toBe('<dialog class="in-dialog" closedby="any" id="d">Hello</dialog>');
  }
  expect(render(<Dialog inOpen>Hello</Dialog>)).toMatch(
    /^<dialog class="in-dialog" closedby="any" id="[^"]+">Hello<\/dialog>$/,
  );
  expect(
    render(
      <Drawer id="d" inOpen>
        Hello
      </Drawer>,
    ),
  ).toBe('<dialog class="in-dialog in-drawer" closedby="any" id="d">Hello</dialog>');
});

test("onInOpenChange adds no markup either, only the id it listens by", () => {
  // No handler is written on the element: React would not call it on a dialog
  // it took over from the server. The Opener listens instead, by id.
  expect(
    render(
      <Dialog id="d" onInOpenChange={() => undefined}>
        Hello
      </Dialog>,
    ),
  ).toBe('<dialog class="in-dialog" closedby="any" id="d">Hello</dialog>');
  expect(render(<Dialog onInOpenChange={() => undefined}>Hello</Dialog>)).toMatch(
    /^<dialog class="in-dialog" closedby="any" id="[^"]+">Hello<\/dialog>$/,
  );
});

test("a ConfirmDialog stays open on a click outside, and a closedby written on it wins", () => {
  const asked = <ConfirmDialog id="c" inTitle="Delete?" inConfirmLabel="Delete" />;
  expect(render(asked)).toContain('closedby="closerequest"');
  const html = render(<ConfirmDialog {...asked.props} closedby="any" />);
  expect(html).toContain('closedby="any"');
  expect(html).not.toContain("closerequest");
});

test("ConfirmDialog takes inOpen as a Dialog does", () => {
  const asked = <ConfirmDialog id="c" inTitle="Delete?" inConfirmLabel="Delete" />;
  expect(render(<ConfirmDialog {...asked.props} inOpen />)).toBe(render(asked));
});

test("Field ties the label, hint and messages to the control it is given", () => {
  const html = fixture("field");
  expect(html).toContain(
    render(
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
          autoComplete="email"
          required
          placeholder="you@example.com"
        />
      </Field>,
    ),
  );
  // An error from the server is linked and marks the control invalid.
  expect(html).toContain(
    render(
      <Field id="username-field" inLabel="Username" inError="That name is already taken.">
        <Input
          id="username"
          name="username"
          autoComplete="username"
          spellCheck={false}
          autoCapitalize="none"
          defaultValue="vlad"
        />
      </Field>,
    ),
  );
  // No message, no element.
  expect(
    render(
      <Field inLabel="Bio" inError={undefined}>
        <Textarea id="bio" />
      </Field>,
    ),
  ).toBe(
    normalise(
      '<div class="in-field"><label class="in-label" for="bio">Bio</label><textarea class="in-input" id="bio"></textarea></div>',
    ),
  );
});

test("with no id written, Field makes one and uses it everywhere", () => {
  const html = render(
    <Field inLabel="Plan" inHint="You can change it later.">
      <Select name="plan">
        <option>Free</option>
      </Select>
    </Field>,
  );
  const id = html.match(/<label [^>]*for="([^"]+)"/)?.[1] ?? "";
  expect(id).toMatch(/\S/);
  expect(html).toContain(
    `<select aria-describedby="${id}-hint" class="in-select" id="${id}" name="plan">`,
  );
  expect(html).toContain(`id="${id}-hint"`);
});

interface ChangeProps {
  onChange?: (event: { currentTarget: { value: string } }) => void;
}

/** Select hands over to the component for one value or for several. This is what that one returns. */
function printed(element: ReactElement): ReactElement {
  const inner = element.type as (props: unknown) => ReactElement;
  return inner(element.props);
}

test("a callback gets the value, after the native handler, and only when passed", () => {
  const calls: string[] = [];
  const native = () => calls.push("native");
  const event = { currentTarget: { value: "pro" } };

  const both = printed(Select({ onChange: native, onInValueChange: (value) => calls.push(value) }));
  (both.props as ChangeProps).onChange?.(event);
  expect(calls).toEqual(["native", "pro"]);

  // No callback: the consumer's handler is passed through untouched, or nothing at all.
  expect((printed(Select({ onChange: native })).props as ChangeProps).onChange).toBe(native);
  expect((printed(Select({})).props as ChangeProps).onChange).toBe(undefined);
  expect(render(<Input onInValueChange={() => {}} />)).toBe('<input class="in-input">');
});

const tags = (
  <Select inMultiple inLabel="Tags" id="tags" name="tags" defaultValue={["html"]}>
    <Option value="css">CSS</Option>
    <Option value="html">HTML</Option>
    <Option value="js">
      JavaScript <small>Optional</small>
    </Option>
    <Option value="wasm" disabled>
      WebAssembly
    </Option>
  </Select>
);

test("Select takes its options as data, and prints what Options print", () => {
  const data = render(
    <Select
      inSize="lg"
      aria-label="Large"
      inOptions={[
        { value: "large", content: "Large" },
        { value: "other", content: "Other" },
      ]}
    />,
  );
  expect(fixture("select")).toContain(data);
  // A string is the value and the text; content defaults to the value; attributes pass.
  expect(render(<Select inOptions={["S", { value: "M", disabled: true }]} />)).toBe(
    render(
      <Select>
        <Option value="S">S</Option>
        <Option value="M" disabled>
          M
        </Option>
      </Select>,
    ),
  );
  // With several values, the data becomes rows like Options do.
  expect(fixture("multi-select")).toContain(
    render(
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
      />,
    ),
  );
  expect(fixture("multi-select")).toContain(
    render(
      <Select
        inMultiple
        inLabel="Regions"
        id="off"
        name="region"
        disabled
        defaultValue={["eu"]}
        inOptions={[{ value: "eu", content: "Europe" }]}
      />,
    ),
  );
});

test("Select with inMultiple prints the fixture's markup", () => {
  const html = fixture("multi-select");
  expect(html).toContain(render(tags));
  expect(html).toContain(
    render(
      <Field inLabel="Team" inHint="Everyone you pick gets an invitation.">
        <Select inMultiple inLabel="Choose people" id="team" name="team">
          <Option value="anna">Anna</Option>
          <Option value="jan">Jan</Option>
        </Select>
      </Field>,
    ),
  );
  expect(html).toContain(
    render(
      <Select inMultiple inLabel="Small" inSize="sm" id="small" name="small">
        <Option value="a" selected>
          One
        </Option>
        <Option value="b" selected>
          Two
        </Option>
      </Select>,
    ),
  );
  expect(html).toContain(
    render(
      <Select inMultiple inLabel="Regions" id="off" name="region" disabled defaultValue={["eu"]}>
        <Option value="eu">Europe</Option>
      </Select>,
    ),
  );
});

test("going from one value to several changes the Select's line and nothing else", () => {
  const options = [
    <Option key="css" value="css">
      CSS
    </Option>,
    <optgroup key="more">
      <Option value="html">HTML</Option>
    </optgroup>,
  ];
  expect(render(<Select name="tags">{options}</Select>)).toContain(
    normalise('<option value="css">CSS</option><optgroup><option value="html">HTML</option>'),
  );
  const several = render(
    <Select name="tags" inMultiple inLabel="Tags">
      {options}
    </Select>,
  );
  // Every option became a row, at any depth, and so does a plain <option>.
  expect(several).not.toContain("<option");
  expect(several.match(/<input class="in-checkbox" name="tags" type="checkbox"/g)).toHaveLength(2);
  expect(
    render(
      <Select inMultiple inLabel="Tags" className="wide" aria-label="Pick tags">
        <option value="css" className="first" data-kind="style">
          CSS
        </option>
      </Select>,
    ),
  ).toMatch(
    /^<div class="in-multiselect wide"><button aria-label="Pick tags" class="in-button" .*<label class="in-choice first" data-kind="style"><input class="in-checkbox" type="checkbox" value="css">CSS<\/label>/,
  );
});

test("with no id written, a Select with inMultiple makes one and ties its parts with it", () => {
  const html = render(
    <Select inMultiple inLabel="Tags">
      <Option value="css">CSS</Option>
    </Select>,
  );
  const id = html.match(/<button [^>]*\bid="([^"]+)"/)?.[1] ?? "";
  expect(id).toMatch(/\S/);
  expect(html).toContain(`commandfor="${id}-options"`);
  expect(html).toContain(
    `<fieldset aria-labelledby="${id}" class="in-popover in-multiselect-options" id="${id}-options" popover>`,
  );
});

// The callback of a Select with inMultiple is tested in the browser, in tests/apps:
// it reads the page, and the component cannot be called outside a render.

test("with inMultiple, `value` holds the boxes and `defaultValue` only starts them", () => {
  const held = render(
    <Select inMultiple inLabel="Tags" value={["html"]}>
      <Option value="css">CSS</Option>
      <Option value="html">HTML</Option>
    </Select>,
  );
  expect(held.match(/<input[^>]*>/g)).toEqual([
    '<input class="in-checkbox" readonly type="checkbox" value="css">',
    '<input checked class="in-checkbox" readonly type="checkbox" value="html">',
  ]);
});

test("React renders what we write without a warning", () => {
  const warnings: string[] = [];
  const original = console.error;
  console.error = (...args: unknown[]) => warnings.push(args.map(String).join(" "));
  try {
    renderToStaticMarkup(
      <Dialog closedby="any" inTrigger={<Button interestfor="hint">Open</Button>}>
        <Select name="plan">
          <option value="pro">
            Pro <small>For teams</small>
          </option>
        </Select>
        <Button commandfor="elsewhere" command="close">
          Close
        </Button>
        {tags}
        <Select inMultiple inLabel="Held" value={["a"]}>
          <Option value="a">A</Option>
        </Select>
      </Dialog>,
    );
  } finally {
    console.error = original;
  }
  expect(warnings).toEqual([]);
});

test("the README's first example prints a wired, named, closable dialog", () => {
  const html = render(
    <Dialog inTrigger={<Button inVariant="danger">Delete project</Button>}>
      <h2>Delete this project?</h2>
      <p>This can't be undone.</p>
      <form method="dialog">
        <Button>Cancel</Button>
      </form>
    </Dialog>,
  );
  const id = html.match(/commandfor="([^"]+)"/)?.[1] ?? "";
  const shown = normalise(`
    <button class="in-button" type="button" data-variant="danger" commandfor="${id}" command="show-modal">Delete project</button>
    <dialog class="in-dialog" closedby="any" id="${id}" aria-labelledby="${id}-title">
      <h2 id="${id}-title">Delete this project?</h2>
      <p>This can't be undone.</p>
      <form method="dialog"><button class="in-button" type="submit">Cancel</button></form>
    </dialog>`);
  expect(html).toBe(shown);
});

test("a Field inside a Dialog still gets its one control", () => {
  const html = render(
    <Dialog aria-label="Rename">
      <Field inLabel="Name">
        <Input id="rename" />
      </Field>
    </Dialog>,
  );
  expect(html).toContain('<label class="in-label" for="rename">Name</label>');
});

test("Checkbox, Radio and Switch print the fixture's markup", () => {
  const html = fixture("choice");
  expect(html).toContain(
    render(
      <Choice>
        <Checkbox name="terms" id="terms" required />I accept the terms
      </Choice>,
    ),
  );
  expect(html).toContain(
    render(
      <Fieldset id="plan-group">
        <legend>Plan</legend>
        <Choice>
          <Radio name="plan" id="plan-free" value="free" defaultChecked /> Free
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
      </Fieldset>,
    ),
  );
  expect(html).toContain(
    render(
      <Choice>
        <Switch name="alerts" id="alerts" value="on" />
        Email alerts
      </Choice>,
    ),
  );
});

test("onInCheckedChange gets true or false", () => {
  const seen: boolean[] = [];
  const element = Switch({ onInCheckedChange: (checked) => seen.push(checked) });
  const props = element.props as {
    onChange?: (event: { currentTarget: { checked: boolean } }) => void;
  };
  props.onChange?.({ currentTarget: { checked: true } });
  expect(seen).toEqual([true]);
});

test("Menu and Popover wire their trigger and print the fixture's markup", () => {
  const html = render(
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
    </Menu>,
  );
  const at = html.indexOf("<div");
  expect(html.slice(0, at)).toContain('command="toggle-popover"');
  expect(fixture("popover")).toContain(html.slice(0, at));
  expect(fixture("popover")).toContain(html.slice(at));

  const plain = render(<Popover inTrigger={<Button>Info</Button>}>Hello</Popover>);
  const id = plain.match(/commandfor="([^"]+)"/)?.[1] ?? "";
  expect(id).toMatch(/\S/);
  expect(plain).toContain(`<div class="in-popover" id="${id}" popover>Hello</div>`);
});

test("a MenuItem with action sends a form of its own, by post unless told otherwise", () => {
  expect(render(<MenuItem action="/archive">Archive</MenuItem>)).toBe(
    normalise(
      '<form action="/archive" method="post"><button class="in-menu-item" type="submit">Archive</button></form>',
    ),
  );
  // A server action: React writes the form's method itself.
  const sent = render(
    <MenuItem action={async () => {}} type="button">
      Start again
    </MenuItem>,
  );
  expect(sent).toMatch(/^<form[^>]*><button class="in-menu-item" type="submit">Start again/);
  expect(render(<MenuItem>Copy</MenuItem>)).toBe(
    normalise('<button class="in-menu-item" type="button">Copy</button>'),
  );
});

test("Accordion and Details print the fixture's markup", () => {
  expect(fixture("accordion")).toContain(
    render(
      <Accordion id="faq">
        <Details name="faq" id="faq-js" open>
          <summary>Does it need JavaScript?</summary>
          <DetailsContent>
            <p>No. The browser opens and closes it.</p>
          </DetailsContent>
        </Details>
      </Accordion>,
    ).replace("</div></details></div>", "</div></details>"),
  );
});

test("Accordion prints its questions from inItems, with one name when exclusive", () => {
  const html = render(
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
    />,
  );
  expect(fixture("accordion")).toContain(html);

  // Without an id, the name is made up, and every question shares it.
  const made = render(
    <Accordion
      inExclusive
      inItems={[
        { summary: "A", content: "1" },
        { summary: "B", content: "2" },
      ]}
    />,
  );
  const names = [...made.matchAll(/name="([^"]+)"/g)].map((m) => m[1]);
  expect(names).toHaveLength(2);
  expect(names[0]).toMatch(/\S/);
  expect(names[1]).toBe(names[0]);
  expect(made).not.toContain(" id=");

  // Not exclusive: no name. A question's own name and class are kept.
  expect(
    render(
      <Accordion inItems={[{ summary: "A", content: "1", name: "mine", className: "wide" }]} />,
    ),
  ).toBe(
    normalise(
      '<div class="in-accordion"><details name="mine" class="in-details wide"><summary>A</summary><div class="in-details-content">1</div></details></div>',
    ),
  );
});

test("Table prints the fixture's markup", () => {
  expect(fixture("table")).toContain(
    render(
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
      </TableScroll>,
    ).replace("</thead></table></div>", "</thead>"),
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
    render(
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
            <tr key={plan}>
              <th scope="row">{plan}</th>
              <td data-align="end">{seats}</td>
              <td data-align="end">{price}</td>
            </tr>
          ))}
        </Table>
      </TableScroll>,
    ),
  );
});

test("a string in inHead becomes a column heading, and a cell of your own is kept", () => {
  expect(
    render(
      <Table
        inHead={[
          "Plan",
          <th key="seats" scope="col" data-align="end">
            Seats
          </th>,
        ]}
      >
        <tr>
          <td>Free</td>
          <td>1</td>
        </tr>
      </Table>,
    ),
  ).toBe(
    normalise(
      '<table class="in-table"><thead><tr><th scope="col">Plan</th><th scope="col" data-align="end">Seats</th></tr></thead><tbody><tr><td>Free</td><td>1</td></tr></tbody></table>',
    ),
  );
  // No head, no wrapping: the children are the whole table.
  expect(render(<Table inHead={[]}>{null}</Table>)).toBe(
    normalise('<table class="in-table"></table>'),
  );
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
    render(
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
            defaultChecked={s.id === "813"}
          />,
          s.name,
          s.email,
          s.plan,
          s.messages,
          <Badge>{s.status}</Badge>,
        ])}
      />,
    ).replace(' data-sticky="true"', " data-sticky"),
  );
});

test("columns can make their own cells from the rows they are given", () => {
  expect(fixture("table")).toContain(
    render(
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
                defaultChecked={s.id === "813"}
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
      />,
    ).replace(' data-sticky="true"', " data-sticky"),
  );
});

test("a row can carry attributes, a cell can override its column, and inBody needs no head", () => {
  expect(
    render(
      <Table
        inHead={[{ content: "Seats", align: "end" }, "Plan"]}
        inBody={[
          { cells: ["5", "Pro"], id: "pro", key: "pro" },
          [{ content: "Ask", align: "start", colSpan: 2 }],
        ]}
      />,
    ),
  ).toBe(
    normalise(
      '<table class="in-table"><thead><tr><th scope="col" data-align="end">Seats</th><th scope="col">Plan</th></tr></thead><tbody><tr id="pro"><td data-align="end">5</td><td>Pro</td></tr><tr><td colspan="2">Ask</td></tr></tbody></table>',
    ),
  );
  expect(render(<Table inBody={[["Free", "1"]]} />)).toBe(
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
    render(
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
      />,
    ),
  );
});

test("actions can be left in their place, a table that is no cards names no column, and a cell's own name wins", () => {
  expect(
    render(
      <Table
        inHead={["Plan", { content: "Do", actions: true, sticky: false, className: "mine" }]}
        inBody={[["Free", { content: "Open", className: "yours" }]]}
      />,
    ),
  ).toBe(
    normalise(
      '<table class="in-table"><thead><tr><th scope="col">Plan</th><th scope="col" class="in-table-actions mine" data-sticky="off">Do</th></tr></thead><tbody><tr><td>Free</td><td class="in-table-actions yours" data-sticky="off">Open</td></tr></tbody></table>',
    ),
  );
  expect(
    render(
      <Table
        inMobile="cards"
        inHead={["Plan", { content: <b>Seats</b> }, "Price"]}
        inBody={[["Free", "1", { content: "0", "data-label": "A month" }]]}
      />,
    ),
  ).toBe(
    normalise(
      '<table class="in-table" data-mobile="cards"><thead><tr><th scope="col">Plan</th><th scope="col"><b>Seats</b></th><th scope="col">Price</th></tr></thead><tbody><tr><td data-label="Plan">Free</td><td>1</td><td data-label="A month">0</td></tr></tbody></table>',
    ),
  );
});

test("ConfirmDialog prints the fixture's markup, whether it sends a form or closes", () => {
  const html = fixture("confirm-dialog");
  const sends = render(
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
    />,
  );
  const at = sends.indexOf("<dialog");
  expect(html).toContain(sends.slice(0, at));
  expect(html).toContain(sends.slice(at));

  // From `action` to no action is the whole difference between the two.
  expect(html).toContain(
    render(
      <ConfirmDialog
        id="archive"
        inTitle="Archive this project?"
        inConfirmLabel="Archive"
        inCancelLabel="Not now"
      />,
    ),
  );
});

test("ConfirmDialog prints the same markup with callbacks, and takes a server action", () => {
  const plain = render(<ConfirmDialog id="go" inTitle="Go?" inConfirmLabel="Go" />);
  expect(
    render(
      <ConfirmDialog
        id="go"
        inTitle="Go?"
        inConfirmLabel="Go"
        onInConfirm={() => undefined}
        onInCancel={() => undefined}
      />,
    ),
  ).toBe(plain);

  // A function as the action is a server action. React sets the method for it
  // and complains if one is written, so none is.
  const warnings: string[] = [];
  const original = console.error;
  console.error = (...args: unknown[]) => warnings.push(args.map(String).join(" "));
  const served = (() => {
    try {
      return render(
        <ConfirmDialog id="go" inTitle="Go?" inConfirmLabel="Go" action={async () => {}} />,
      );
    } finally {
      console.error = original;
    }
  })();
  expect(warnings).toEqual([]);
  expect(served).not.toContain('method="post"');
});

test("Dialog with inBackdrop prints the fixture's blurred dialog", () => {
  const html = fixture("dialog");
  const blurred = render(
    <Dialog id="blur" inBackdrop="blur" closedby="any">
      <h2>Blurred backdrop</h2>
      <p>The page behind is blurred instead of darkened.</p>
      <form method="dialog">
        <Button>Close</Button>
      </form>
    </Dialog>,
  );
  expect(html).toContain(blurred);
});

test("Drawer prints the fixture's markup, and is wired as a Dialog is", () => {
  const html = fixture("drawer");
  const filters = render(
    <Drawer inTrigger={<Button id="open-filters">Filters</Button>} id="filters" closedby="any">
      <DialogHeader>
        <h2>Filters</h2>
        <p>Narrow the list.</p>
      </DialogHeader>
      <DialogBody>
        <label className="in-choice">
          <input className="in-checkbox" type="checkbox" name="active" /> Active only
        </label>
        <div className="tall" />
      </DialogBody>
      <DialogFooter>
        <form method="dialog">
          <Button id="filters-close">Close</Button>
        </form>
      </DialogFooter>
    </Drawer>,
  );
  // The trigger is pointed at the drawer, the heading names it, the Button closes it.
  const at = filters.indexOf("<dialog");
  expect(html).toContain(filters.slice(0, at));
  expect(html).toContain(filters.slice(at));

  expect(html).toContain(
    render(
      <Drawer id="nav" inSide="start">
        <h2>Menu</h2>
        <a href="#drawer">Home</a>
        <form method="dialog">
          <Button id="nav-close">Close</Button>
        </form>
      </Drawer>,
    ),
  );
  expect(html).toContain(
    render(
      <Drawer id="share" inSide="bottom" closedby="any">
        <h2>Share</h2>
        <p>Anyone with the link can view.</p>
        <form method="dialog">
          <Button id="share-done">Done</Button>
        </form>
      </Drawer>,
    ),
  );
});

test("the display components print the fixture's markup", () => {
  const html = fixture("display");
  for (const element of [
    <Alert id="alert-plain" inTitle="New feature available">
      <p>Dark mode follows your system.</p>
    </Alert>,
    <Alert inVariant="danger" role="alert" id="alert-danger" inTitle="Payment failed">
      <p>Your card was declined.</p>
    </Alert>,
    <Alert inVariant="success" inTitle="Saved" />,
    <Card id="card" inTitle="Pro plan" inDescription="For teams that send every day.">
      <p>5 seats, 20,000 messages a month.</p>
      <footer>
        <Button inVariant="primary">Upgrade</Button>
      </footer>
    </Card>,
    <Empty
      id="empty"
      inTitle="No subscribers yet"
      inDescription="Add the first one, or import a list you already have."
    >
      <Button inVariant="primary">Add subscriber</Button>
    </Empty>,
    <Item id="item" inTitle="Anna Kowalska" inDescription="anna@example.com">
      <Button inSize="sm">Message</Button>
    </Item>,
    <Avatar id="avatar">VS</Avatar>,
    <Avatar inSize="sm">AK</Avatar>,
    <Kbd>Ctrl</Kbd>,
    <Spinner id="spinner" />,
    <Progress value={40} max={100} aria-label="Uploading" id="progress" />,
    <Skeleton id="skeleton" />,
    <Pagination id="pages">
      <a href="?page=1" rel="prev" id="pages-prev">
        Previous
      </a>
      <a href="?page=1">1</a>
      <a href="?page=2" aria-current="page">
        2
      </a>
      <a href="?page=3">3</a>
      <span>…</span>
      <a href="?page=12">12</a>
      <a href="?page=3" rel="next" id="pages-next">
        Next
      </a>
    </Pagination>,
    // An icon of the consumer's own, written inside, after the title the Alert prints.
    <Alert inVariant="success" id="alert-icon" inTitle="Campaign sent">
      <Icon inName="send" />
      <p>1,204 subscribers will get it soon.</p>
    </Alert>,
    <Badge id="badge">Draft</Badge>,
    <Badge inVariant="success" inDot="solid" id="badge-dot-success">
      Active
    </Badge>,
    <Badge inVariant="accent" inDot="pulse" id="badge-pulse">
      Live
    </Badge>,
    <Badge inVariant="success" inSize="lg" inDot="solid" id="badge-lg">
      Large
    </Badge>,
    // With `inLabel` a Meter and a Progress are printed in a label, after its words.
    <Meter
      inLabel={
        <>
          Disk space<span>40 of 100 GB</span>
        </>
      }
      min={0}
      max={100}
      low={60}
      high={85}
      optimum={10}
      value={40}
      id="meter-labelled"
    />,
    <Progress inLabel="Cover image" value={70} max={100} id="progress-labelled" />,
    <Pagination inSize="sm" aria-label="Results" id="pages-small">
      <a rel="prev" aria-label="Previous page" id="small-prev" />
      <a href="?page=1" aria-current="page">
        1
      </a>
      <a href="?page=2">2</a>
      <a href="?page=3">3</a>
      <a href="?page=2" rel="next" aria-label="Next page" id="small-next" />
    </Pagination>,
  ]) {
    expect(html).toContain(render(element));
  }
  // Without the prop, the bar alone.
  expect(render(<Meter value={1} aria-label="Seats" />)).toBe(
    normalise('<meter class="in-meter" value="1" aria-label="Seats"></meter>'),
  );
});

test("Button takes the two new sizes, and an Icon inside", () => {
  const html = fixture("button");
  expect(html).toContain(render(<Button inSize="xs">Extra small</Button>));
  expect(html).toContain(render(<Button inSize="xl">Extra large</Button>));
  expect(html).toContain(
    render(
      <Button inVariant="primary" id="with-icon">
        <Icon inName="add" />
        New campaign
      </Button>,
    ),
  );
});
