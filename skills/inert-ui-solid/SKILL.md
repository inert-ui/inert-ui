---
name: inert-ui-solid
description: Use when building or editing UI with inert-ui in a Solid 2 app (imports from "inert-ui/solid", solid-js 2.x, @solidjs/web). Covers what differs from the React form of the library, how values reach signals, and what the wiring cannot see on the server.
---

# inert-ui in Solid 2

Read the `inert-ui` skill first: the rules are the same. The components and their `in` props have the same names as in React. This file is only what is Solid's own.

Solid 2 is not Solid 1 and not React. For Solid itself, read `node_modules/solid-js/skills/solid-2.0/SKILL.md` and `node_modules/solid-js/CHEATSHEET.md`, which ship with it.

## Setup

```tsx
import { Button, Dialog, Field, Input } from "inert-ui/solid";
```

- `inert-ui` has to be in the app's own `package.json`. Solid's Vite plugin compiles a library only if the app lists it.
- Nothing else. The styles come with the import.

## The same components, with Solid's names

| Wrong (React habit)                          | Right (Solid 2)                                         |
| -------------------------------------------- | ------------------------------------------------------- |
| `className="mine"`                           | `class="mine"`, or `class={["mine", { active: on() }]}` |
| `htmlFor`, `tabIndex`                        | `for`, `tabindex`: HTML's own lower-case names          |
| `onChange` on an Input to follow typing      | `onInValueChange`, or the native `onInput`              |
| `function Row({ plan }) {}`                  | `function Row(props) {}` and read `props.plan`          |
| `<Field inError={error}>` (the accessor)     | `<Field inError={error()}>` (the value)                 |
| `const [open, setOpen] = createSignal(false)` to show a Dialog | `inTrigger`, and no signal at all          |

In Solid `onChange` is the browser's `change` event. On a text field it fires when the field loses focus, not on every key. `onInValueChange` follows what is typed.

## Values and signals

A callback hands back the value, so a setter fits it as it is.

```tsx
const [plan, setPlan] = createSignal("free");
const [alerts, setAlerts] = createSignal(false);

<Select name="plan" onInValueChange={setPlan}>
  <Option value="free">Free</Option>
  <Option value="pro">Pro</Option>
</Select>

<Switch name="alerts" onInCheckedChange={setAlerts} />
```

```tsx
// Wrong: the field shows a committed value, so anything that re-runs it erases what was typed.
<Input value={name()} onChange={(event) => save(event.currentTarget.value)} />

// Right: keep what is being typed in a signal of its own, and commit it when you choose.
<Input value={draft()} onInValueChange={setDraft} />

// Right, and simpler, when nothing has to react to it: let the form carry the value.
<Input name="name" defaultValue={initial} />
```

An error that comes and goes is a signal read in the prop. Field adds and removes `aria-invalid` and the link to the message as it changes.

```tsx
<Field inLabel="Email" inError={errors().email}>
  <Input type="email" name="email" required />
</Field>
```

## An element as a prop

Written as in React. The component reads what was rendered and writes the ids there.

```tsx
<Dialog inTrigger={<Button inVariant="danger">Delete project</Button>}>
  <h2>Delete this project?</h2>
  <form method="dialog">
    <Button>Cancel</Button>
  </form>
</Dialog>

<ConfirmDialog
  inTrigger={<Button>Archive</Button>}
  inTitle="Archive this project?"
  inConfirmLabel="Archive"
  onInConfirm={() => setArchived(true)}
/>
```

Unlike React, a Dialog here sees everything rendered inside it, including what your own components create.

## Things that will catch you

- **Content that arrives later from the server is not wired.** A Dialog or a Field reads what is there when it renders. Inside a `<Loading>`, what streams in afterwards was not: write `type="submit"` on such a Button and the ids on such a control by hand. What appears later in the browser, under a `<Show>` for example, is wired when it appears.
- **In a Dialog's `<form method="dialog">`, every Button with `type="button"` closes it,** also one where you wrote that type yourself. Put a button that must not close the dialog outside that form.
- **Do not add a signal, an effect or a context to open, close or tick something.** The browser keeps that state. To open a dialog when no click does, pass `inOpen`, as the `inert-ui` skill shows: `inOpen={saved()}` with `onInOpenChange={setSaved}`, or a Dialog with `inOpen` under a `<Show>`.
- **In a Select with `inMultiple`, write `Option`, not `<option>`.** The `Option` finds out where it is and prints a checkbox row; a plain `<option>` cannot. It works from inside your own components and inside `<For>`. Tick one with `selected`, which may be a signal's value.
- **Tabs and a Segmented hand back the picked value:** `onInValueChange={setTab}` on the `Tabs`. They are radios, so no signal is needed to show the right panel.
- **The library's variables are typed in `style`:** `style={{ "--in-grid-min": "18rem" }}` needs no cast.
- **A component of ours never needs `ref` to work.** A `ref` still gives you the real element, for anything of your own.
