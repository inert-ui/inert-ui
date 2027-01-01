---
name: inert-ui-svelte
description: Use when building or editing UI with inert-ui in a Svelte 5 or SvelteKit app (imports from "inert-ui/svelte"). Covers what differs from the React form of the library, how a trigger and a Field's control are wired with snippets, and the two things a Svelte Dialog cannot do for you.
---

# inert-ui in Svelte 5

Read the `inert-ui` skill first: the rules are the same. The components and their `in` props have the same names as in React. This file is only what is Svelte's own.

## Setup

```svelte
<script lang="ts">
  import { Button, Dialog, Field, Input } from "inert-ui/svelte";
</script>
```

One line. It brings the styles of what you import. Nothing goes in `vite.config`. Svelte 5.20 or later.

## The same components, with Svelte's names

| Wrong (React habit) | Right (Svelte 5) |
| --- | --- |
| `className="mine"` | `class="mine"` |
| `onChange`, `onInput` | `onchange`, `oninput`: Svelte's own lower-case names |
| `inTrigger={<Button>Open</Button>}` | a snippet named `inTrigger` (below) |
| `inTrigger={<Button>?</Button>}` on a Tooltip | a snippet named `inTrigger`, or `inTrigger="?"` with `inTriggerLabel` |
| `cell: (s) => s.name` on a Table column | `cell: name`, a snippet that takes the row, with its type written: `{#snippet name(s: Subscriber)}{s.name}{/snippet}` (below) |
| `content: <p>Yes.</p>` in an Accordion's `inItems` or a Select's `inOptions` | `content: "Yes."`, or a snippet: `content: yes` with `{#snippet yes()}<p>Yes.</p>{/snippet}` |
| `inLabel={<b>Email</b>}` | `inLabel="Email"`: the text props take text |
| `<Textarea>text</Textarea>` | `<Textarea value="text" />` |
| `let open = $state(false)` to show a Dialog a click opens | `inTrigger`, and no state at all |
| `inOpen={saved} onInOpenChange={setSaved}` | `inOpen={saved} onInOpenChange={(open) => (saved = open)}`, or `{#if saved}` around a Dialog with `inOpen` |

A callback hands back the value: `onInValueChange={(value) => (plan = value)}`.

## A trigger is a snippet

```svelte
<Dialog aria-labelledby="delete-title">
  {#snippet inTrigger()}
    <Button inVariant="danger">Delete project</Button>
  {/snippet}
  <h2 id="delete-title">Delete this project?</h2>
  <form method="dialog">
    <Button type="submit">Cancel</Button>
  </form>
</Dialog>
```

Our Button in the snippet is pointed at the dialog for you. The same goes for `Drawer`, `Popover`, `Menu`, `ConfirmDialog`, `HoverCard` and `NavbarMenu`, whose trigger is a `NavbarToggle`. A plain element is handed the attributes instead:

```svelte
<Popover>
  {#snippet inTrigger(attrs)}
    <button {...attrs} class="in-button" type="button">Info</button>
  {/snippet}
  Hello
</Popover>
```

## A Table column's cells are a snippet

A column makes its cells with `cell`: a snippet that takes the row. Pass your items as `inBody`. **Write the row's type on the snippet's parameter.** svelte-check then checks it against the items, and a snippet for another type is an error. Left out, the parameter is `any` (an error under strict TypeScript).

```svelte
<script lang="ts">
  import { Badge, Table } from "inert-ui/svelte";
  interface Subscriber { name: string; messages: number; active: boolean }
  let { subscribers }: { subscribers: Subscriber[] } = $props();
</script>

{#snippet name(s: Subscriber)}{s.name}{/snippet}
{#snippet messages(s: Subscriber)}{s.messages}{/snippet}
{#snippet status(s: Subscriber)}<Badge>{s.active ? "Active" : "Paused"}</Badge>{/snippet}

<Table
  inBody={subscribers}
  inHead={[
    { content: "Name", rowHeader: true, cell: name },
    { content: "Messages", align: "end", cell: messages },
    { content: "Status", cell: status },
  ]}
/>
```

## A Svelte Dialog cannot see inside itself

In React, Solid and Astro a Dialog turns the Button in its closing form into a submit button and takes its name from its heading. Svelte gives a component no way to look at what it holds. So in Svelte:

- **`type="submit"` on a Button that closes the dialog.** Without it the Button does nothing. Nothing is logged either: load `inert-ui/debug.css` while developing and it is outlined, as `IN011`.
- **A name for the dialog:** give it `inTitle`, which prints the heading and names the dialog with it. A heading written inside does not name it; for that, write `aria-labelledby` pointing at the heading's `id`.

`ConfirmDialog` does both itself.

## A Field writes its control's id

```svelte
<Field inLabel="Email" inHint="We only use it to sign you in." inError={errors.email}>
  <Input type="email" name="email" required />
</Field>
```

Our control inside is tied to the label, the hint and the error. Do not give it an `id`: the Field writes one, and replaces yours. A plain control is handed the attributes:

```svelte
<Field inLabel="Code">
  {#snippet children(control)}
    <input {...control} class="in-input" name="code" />
  {/snippet}
</Field>
```

## Things that will catch you

- **One control in a Field.** Two of ours in one Field get the same id.
- **A Button inside a Dialog is not its trigger.** Only what is in the `inTrigger` snippet is.
- **In a Select with `inMultiple`, write `Option`, not `<option>`.** It works from inside your own components and inside `{#each}`. Tick one with `selected`.
- **Do not add `$state` or an effect to open, close or tick something.** The browser keeps that state.
- **To open a dialog when no click does,** pass `inOpen`, as the `inert-ui` skill shows. It is the one prop that needs JavaScript.
- **A prop that holds content takes text:** `inTitle="Saved"` on a Dialog, a Card or a Toast, `inSummary` on Details. For a title with markup, write the heading inside, and name a Dialog with `aria-labelledby`.
- **Tabs and a Segmented hand back the picked value:** `onInValueChange={(value) => (tab = value)}` on the `Tabs`. They are radios, so no state is needed to show the right panel.
