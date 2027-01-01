---
name: inert-ui-astro
description: Use when building or editing UI with inert-ui in an Astro project (imports from "inert-ui/astro" in .astro files). Covers slots in place of element props, text props, forms answered by the server, and why there are no callbacks.
---

# inert-ui in Astro

Read the `inert-ui` skill first: the rules are the same. The components and their `in` props have the same names as in React. This file is only what is Astro's own.

An Astro component renders on the server and sends no script. inert-ui needs none, so a page built with it stays that way. The one exception is a page that prints a Dialog with `inOpen`.

## Setup

```astro
---
import { Button, Dialog, Field, Input } from "inert-ui/astro";
---
```

Nothing to add to `astro.config`. The styles come with the import.

## An element goes in a slot

A prop cannot hold an element in Astro. What React takes as `inTrigger`, Astro takes as a child with `slot="trigger"`.

```astro
<!-- Wrong: there is no JSX in a prop. -->
<Dialog inTrigger={<Button>Delete</Button>}>…</Dialog>

<!-- Right -->
<Dialog>
  <Button slot="trigger" inVariant="danger">Delete project</Button>
  <h2>Delete this project?</h2>
  <form method="dialog">
    <Button>Cancel</Button>
  </form>
</Dialog>

<Menu>
  <Button slot="trigger">Options</Button>
  <MenuLink href="/settings">Settings</MenuLink>
  <MenuItem inVariant="danger" action="/projects/42/delete">Delete</MenuItem>
</Menu>

<ConfirmDialog inTitle="Archive this project?" inConfirmLabel="Archive" action="/archive">
  <Button slot="trigger">Archive</Button>
</ConfirmDialog>
```

Every `inTrigger` is `slot="trigger"`: on a Dialog, a Drawer, a Popover, a Menu, a ConfirmDialog, a HoverCard and a NavbarMenu, whose trigger is `<NavbarToggle slot="trigger" />`. A Tooltip's own button goes there too; text is enough for a small one: `<Tooltip inTrigger="?" inTriggerLabel="About seats">…</Tooltip>`.

A Table takes its rows as your own items and its columns as headings that each make their cells. A prop holds no markup in Astro, so `cell` returns text. Astro does not work out the item's type, so **write it on the parameter**; then a wrong field is an error in `astro check`. Without it the parameter is `never`, and reading a field from it is an error too, so the check reminds you.

```astro
---
interface Plan { name: string; seats: number }
const plans: Plan[] = await getPlans();
---

<!-- Wrong: the parameter has no type. -->
<Table inBody={plans} inHead={[{ content: "Plan", cell: (plan) => plan.name }]} />

<!-- Right -->
<Table
  inBody={plans}
  inHead={[
    { content: "Plan", rowHeader: true, cell: (plan: Plan) => plan.name },
    { content: "Seats", align: "end", cell: (plan: Plan) => plan.seats },
  ]}
/>
```

For headings with markup use `slot="head"`, and for rows with markup write them as children:

```astro
<Table>
  <Fragment slot="head">
    <th scope="col" aria-sort="ascending"><a href="?dir=desc">Name</a></th>
    <th scope="col" data-align="end">Messages</th>
  </Fragment>
  {rows.map((row) => (
    <tr>
      <th scope="row">{row.name}</th>
      <td data-align="end">{row.messages}</td>
    </tr>
  ))}
</Table>
```

## Text props take text

`inLabel`, `inHint`, `inInvalid` and `inError` on Field, and the labels on ConfirmDialog, are strings. So is every other prop that holds content: `inTitle` and `inDescription` on a Dialog, a Card or a Toast, `inSummary` on Details, `inLabel` on a Checkbox or a Meter. So are `content` in a Select's `inOptions` and `summary` and `content` in an Accordion's `inItems`; for markup there, write `Option`s or `Details` as children.

```astro
<Select name="size" inOptions={["S", "M", { value: "L", content: "Large" }]} />

<Accordion inExclusive inItems={[{ summary: "Is it free?", content: "Yes.", open: true }]} />
```

```astro
<Field inLabel="Email" inHint="We only use it to sign you in." inError={errors.email}>
  <Input type="email" name="email" required />
</Field>
```

## Forms are answered by the server

There are no callbacks: no `onInValueChange`, no `onInConfirm`. A form is sent, and the page that answers shows what the server found. `inInvalid` is the browser's check, with no script; `inError` is the server's.

```astro
---
// A page rendered on demand: `export const prerender = false`, or `output: "server"`.
import { Button, Field, Input } from "inert-ui/astro";

const errors: { email?: string } = {};
let email = "";
if (Astro.request.method === "POST") {
  const form = await Astro.request.formData();
  email = String(form.get("email") ?? "");
  // `taken` is yours: whatever only the server can know.
  if (await taken(email)) errors.email = "That address is already registered.";
  else return Astro.redirect("/welcome");
}
---

<form method="post">
  <Field inLabel="Email" inInvalid="Enter a valid email address." inError={errors.email}>
    <Input type="email" name="email" required value={email} />
  </Field>
  <Button type="submit" inVariant="primary">Sign up</Button>
</form>
```

## Things that will catch you

- **`class`, not `className`.** HTML's own attribute names throughout.
- **In a Dialog's `<form method="dialog">`, every Button with `type="button"` closes it,** also one where you wrote that type yourself. Put a button that must not close the dialog outside that form.
- **A Dialog sees everything rendered inside it,** including what your own components print. Unlike React, nothing has to be written by hand for it.
- **A Select with `inMultiple` turns every option rendered inside it into a checkbox row,** `Option` and plain `<option>` alike. Tick one with `selected`. On the server, read the values with `formData.getAll(name)`.
- **Ids nobody wrote are `in-1`, `in-2`, counted per page.** Give a component your own `id` when something else has to point at it.
- **A server can open a dialog only with script.** `<Dialog inOpen>` is open when the page loads: the dialog is marked `data-open`, and that page, and no other, loads a script of a few hundred bytes that opens it. It is read once, there is no `onInOpenChange`, and without JavaScript the dialog stays closed. So after a form is turned down, `inOpen={Boolean(errors.email)}` shows it again in its dialog; if it must be reachable without script, show it in the page with its `inError` instead.
- **A message after a form is a `Toast` the answering page prints,** inside the layout's one `Toaster`. It arrives open, and its own button closes it with no script.
- **Tabs, a Segmented and a Toggle keep their state in the browser with no script.** To start on another tab, print `checked` on that `Tab`.
- **A button that copies, shows a password or steps a number is a command:** `<Button commandfor="id" command="--in-copy">`, with `import { listen } from "inert-ui/commands"; listen();` in a `<script>` of the page. The buttons of a `NumberField` are commands too.
- **If a value has to be handled in the browser, that part is not an Astro component.** It belongs in a framework component loaded as an island, which is outside this skill.
