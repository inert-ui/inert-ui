# Architecture

Layers 1 and 2 are built, for React, Solid 2, Astro, Svelte 5 and Vue 3. Layer 3 is not. The code samples in "Layer 2: the generator" were written before the code and show the idea; the real output is in `generated/` after `pnpm generate`, and it differs in detail. "Wiring" below was rewritten on 27 Nov 2026 from what was built and tested.

## Three layers

1. **CSS plus the HTML contract.** The product. It works anywhere, including server templates with no framework.
2. **Generated components per framework.** First-class in the docs. One package, one subpath per framework: `inert-ui/astro`, `inert-ui/solid`, `inert-ui/react`, later `inert-ui/svelte` and `inert-ui/angular`.
3. **The optional script**: commands. A button with `commandfor` and a command of the page's own (`command="--in-copy"`) runs a few lines on the element it points at. `inert-ui/commands` answers the ones the library ships.

A component in layer 2 is the native element plus prefixed props. Every native attribute, event and `ref` passes through. Components hold no state, no effects and (with the one exception under "For a select" below) no context, which keeps them valid in server-only rendering. One prop has an effect behind it, `inOpen`: see "No open state".

Custom elements are not used for the core because a custom tag is not the native element: `<in-button>` has no focus, keyboard, form submit or `commandfor` without JS.

## Repository shape

An outline. `spec/tooling.md` has the full layout and the package exports.

```
css/          tokens.css, base.css, one file per component
html/         canonical markup per component: the contract and the test fixtures
components/   one description per component: the single source for layer 2
snippets/     plain HTML to copy, one file per component
generator/    one template per framework, the shared helpers, the components written by hand
generated/    react/, solid/, astro/, svelte/  (build output, not in git)
types/        typings for new HTML attributes and for data-variant, data-size
skills/       agent skills, shipped in the package
examples/     the kitchen sink and the htmx recipes
site/         inertui.dev
docs/         these documents
```

## Layer 1

```html
<link rel="stylesheet" href="https://unpkg.com/inert-ui">

<button class="in-button" data-variant="danger" commandfor="confirm" command="show-modal">Delete…</button>

<dialog class="in-dialog" id="confirm" closedby="any">
  <h2>Delete this item?</h2>
  <p>This can't be undone.</p>
  <form method="dialog"><button class="in-button">Cancel</button></form>
</dialog>
```

Inside, a component's CSS uses tokens only, has zero specificity and sits in one cascade layer, so the consumer's CSS always wins:

```css
@layer inert.components {
  :where(.in-button) {
    min-block-size: var(--in-control);
    padding-inline: calc(var(--in-space) * 3.5);
    border: var(--in-border-width) solid var(--in-border);
    border-radius: var(--in-button-radius, var(--in-radius));
    background: var(--in-surface);
    color: var(--in-fg);
    font: inherit;
    font-weight: var(--in-weight-strong);
  }
  :where(.in-button:hover) {
    background: color-mix(in oklab, var(--in-surface), var(--in-fg) var(--in-hover-mix));
  }
  :where(.in-button[data-variant="danger"]) {
    background: var(--in-danger);
    color: var(--in-accent-fg);
    border-color: transparent;
  }
}
```

State comes from native pseudo-classes (`:open`, `:popover-open`, `:checked`, `:user-invalid`, `:has()`), never from classes set by JS.

## Layer 2: the generator

One description per component:

```ts
// components/button.ts
export default component({
  name: "Button",
  kind: "native",
  element: "button",
  class: "in-button",
  variants: {
    inVariant: ["primary", "danger", "ghost"],
    inSize: ["sm", "lg"],
  },
});
```

```ts
// components/dialog.ts: an element the component takes and wires to itself
export default component({
  name: "Dialog",
  kind: "native",
  element: "dialog",
  class: "in-dialog",
  wires: {
    inTrigger: { place: "before", attrs: { commandfor: "$id", command: "show-modal" } },
  },
});
```

```ts
// components/select.ts: fixed inner markup is part of the description
export default component({
  name: "Select",
  kind: "enhanced",
  element: "select",
  class: "in-select",
  before: "<button><selectedcontent></selectedcontent></button>",
  variants: { inSize: ["sm", "lg"] },
  callbacks: { onInValueChange: { event: "change", read: "value" } },
});
```

One template per framework turns a description into source. A template encodes only how its framework does four things:

| | React | Solid 2 | Astro |
|---|---|---|---|
| Split props | Destructure | Never destructure; `omit(props, …)` | Destructure `Astro.props` |
| Class | `className`, string | `class`, array form | `class:list` |
| Children | Arrive in the rest props | Arrive in the rest props | `<slot />` |
| File | `.tsx` | `.tsx`, JSX types from `@solidjs/web` | `.astro` |

React output:

```tsx
// generated/react/Button.tsx
import "../css/tokens.css";
import "../css/button.css";
import type { ComponentProps } from "react";

export type ButtonProps = ComponentProps<"button"> & {
  /** inert-ui: appearance. Renders data-variant. */
  inVariant?: "primary" | "danger" | "ghost";
  /** inert-ui: size. Renders data-size. */
  inSize?: "sm" | "lg";
};

export function Button({ inVariant, inSize, className, ...rest }: ButtonProps) {
  return (
    <button
      type="button"
      {...rest}
      className={className ? `in-button ${className}` : "in-button"}
      data-variant={inVariant}
      data-size={inSize}
    />
  );
}
```

Solid 2 output:

```tsx
// generated/solid/Button.tsx
import "../css/tokens.css";
import "../css/button.css";
import { omit } from "solid-js";
import type { ComponentProps } from "@solidjs/web";

export function Button(props: ButtonProps) {
  const rest = omit(props, "inVariant", "inSize", "class");
  return (
    <button
      type="button"
      {...rest}
      class={["in-button", props.class]}
      data-variant={props.inVariant}
      data-size={props.inSize}
    />
  );
}
```

Astro output:

```astro
---
// generated/astro/Button.astro
import "../css/tokens.css";
import "../css/button.css";
import type { HTMLAttributes } from "astro/types";

type Props = HTMLAttributes<"button"> & {
  inVariant?: "primary" | "danger" | "ghost";
  inSize?: "sm" | "lg";
};

const { inVariant, inSize, class: className, ...rest } = Astro.props;
---
<button type="button" {...rest} class:list={["in-button", className]} data-variant={inVariant} data-size={inSize}><slot /></button>
```

Svelte gets `.svelte` files with the same props. Angular gets attribute-selector components on the native element (`<button inButton inVariant="danger">`), the pattern Angular Material uses.

**The safety net.** Each generated component is server-rendered in its framework and must produce exactly the canonical HTML in `html/`. The HTML contract is the single truth. A new framework is one template. A new component is one description.

**Relation to Mitosis.** Same idea, far smaller problem. Mitosis compiles arbitrary components and must translate state, lifecycle and control flow between reactivity models. Our descriptions hold only an element, a class, variants, preset attributes and callbacks, so the "transformer" is a text template. The closer relative is an icon library that publishes packages for several frameworks from one icon set.

## One import

Each generated file imports its own stylesheet, so the developer writes one line. The bundler turns those imports into stylesheets at build time; nothing runs in the browser, and an app ships CSS only for the components it uses. Every CSS file starts with the same `@layer` order statement, so load order cannot change the cascade.

Each generated file imports three things: `tokens.css`, `base.css` and its own stylesheet. The first version imported only its own, and the first app that used one Button got its rules and none of the variables they read. A bundler loads a file once however many components ask for it.

Proven per toolchain by the apps in `tests/apps` and `examples/kitchen-sink`: Next.js, Astro, Solid 2 in start mode and Vite with React. None needs anything beyond the import line. For a server-rendered Vite app that took a change in the package, because Node cannot import a stylesheet: see "Node and the stylesheets" in `spec/tooling.md`. SvelteKit and the Angular CLI are still to do.

## Types

- **Components:** `inVariant` and `inSize` are union types per component. Every prefixed prop carries a doc comment that shows in editor hover.
- **Raw markup in JSX, Astro and Svelte files:** a types entry declares `data-variant` and `data-size` on native elements. The type cannot depend on the class, so it is the union of all variants.
- **That gap** is covered by the opt-in debug stylesheet, which outlines a variant the component does not have, a missing `type` on a button, a missing accessible name on a dialog, and similar mistakes.
- **New HTML attributes** (`commandfor`, `command`, `closedby`, `interestfor`): typings are added where a framework's own lag.

## No open state

The browser owns it. A button with `commandfor`, the Esc key, or a `<form method="dialog">` changes the dialog itself. There is nothing for a signal or `useState` to mirror.

- To react: `onInOpenChange`, the native `onToggle` / `onClose`, or read `dialog.open`.
- To open or close from code: `inOpen`.

### `inOpen`, the one prop that needs script

HTML has no attribute that opens a modal dialog. `open` gives one that is not modal: no backdrop, no top layer, and the page behind stays within reach. A modal is opened by a button with `command="show-modal"`, which needs a click, or by `showModal()`, which needs script. So when no click decides (a server result, a fetch, a timer), something has to call the method. That is `inOpen`, on Dialog, Drawer and ConfirmDialog.

```tsx
<Dialog inOpen={saved} onInOpenChange={setSaved} inTitle="Saved">…</Dialog>
{saved ? <Dialog inOpen onInOpenChange={setSaved} inTitle="Saved">…</Dialog> : null}
```

What it is and is not:

- **A request.** `true` calls `showModal()` and `false` calls `close()`, unless the dialog is already as asked. The component keeps no copy of the state. A person can close what the prop opened, and the prop is not applied again until it changes; `onInOpenChange` is how the app hears.
- **Not printed.** The server sends the dialog closed, with an id to find it by. Without script it stays closed. Nothing is drawn to imitate a modal.
- **Not `open`.** The native attribute passes through and keeps its meaning.

The code is one function, `setOpen` in `generator/runtime/open.ts`. Each framework reaches it from one place, and only when the prop is passed:

| | Where the effect is | Notes |
|---|---|---|
| React | `Opener.ts`, rendered by the Dialog when `inOpen` or `onInOpenChange` is passed | Imported as `#opener`. Under the `react-server` condition that name gives `Opener.server.ts`, which throws with the reason: in a Server Component `inOpen` is an error, as a callback is. No file has `"use client"`. |
| Solid | `follow.ts`, called when `"inOpen" in props` | `createEffect` does nothing on the server. |
| Svelte | a `$effect` in the Dialog | A rune has to be in a component. |
| Vue | `vue-opener.ts`, a component the Dialog renders when `inOpen` is passed | `onMounted` and a `watch`. Neither runs on a server. `onInOpenChange` is a listener for the element's own `toggle`. |
| Astro | none: the dialog is marked `data-open`, and `open-on-load.ts` opens what is marked | Read once, when the page loads. Only a page that prints such a dialog gets the script. |

Why React goes through `#opener`. The first version made the Opener a client component inside the library, so that a Server Component could pass `inOpen`. Next.js 16 sends the browser every client file a Server Component imports, whether or not it is rendered, so every page with a Dialog got 0.6 kB of the library, and "client JS: 0 kB" stopped being true for the kitchen sink. With the conditional import a page a server renders gets none, and the price is that `inOpen` needs a client component there.

Why React's `onInOpenChange` is a listener of the Opener's and not `onToggle`. React 19.3 listens for `toggle` on a dialog it creates and not on one it takes over from the server, so on a hydrated page the handler is never called. Solid and Svelte use the element's own event.

Conditional rendering alone cannot open a dialog: an element that arrives in the page is closed. With `inOpen` on it, it opens as it arrives. Taking an open dialog out of the page skips the browser's close, so focus is not handed back; close it first.

## Wiring: hand over the element

A framework component should remove boilerplate where it can. The clearest case is two elements that must point at each other.

```tsx
// Not this: an id invented by the developer, repeated in two places
<Button commandfor="delete-project" command="show-modal">Delete project</Button>
<Dialog id="delete-project">…</Dialog>

// This
<Dialog inTrigger={<Button>Delete project</Button>}>…</Dialog>
```

Both print the same HTML. In the second the component makes the id and writes `commandfor` and `command` on the trigger. It is still a Server Component: an id is not state.

What each framework allows, which is the "only if possible" part:

| Framework | Form | How | State |
|---|---|---|---|
| React | `inTrigger={<Button>…</Button>}` | `useId()` for the id, `cloneElement` to add the attributes. Both work in Server Components. | Built. |
| Solid 2 | `inTrigger={<Button>…</Button>}`, the same | The component reads what was rendered and writes the attributes there. See below. | Built. |
| Astro | `<Button slot="trigger">…</Button>` | The slot is rendered to text and the attributes are written into its first tag. | Built. |
| Svelte 5 | `{#snippet inTrigger(wire)}<Button {...wire}>…</Button>{/snippet}` | A created element cannot be changed, so the component hands the attributes to a function. | Planned. May not be needed: see Solid. |
| Vue 3 | `<template #inTrigger><Button>…</Button></template>` | A slot hands over vnodes, which can be read and cloned with more props, as React's elements can. | Built. |
| Angular | `<button inButton [inTriggerFor]="dialog">` with `<in-dialog #dialog>` | A template reference in place of an id string. | Planned. |
| HTML | `id` and `commandfor`, by hand | There is nothing to generate. | n/a |

Rules:
- The trigger must be an element that passes unknown attributes to a real `<button>`. Ours do, and so does a plain `<button>`.
- Passing `id` yourself still works, and so does writing `commandfor` by hand, for a trigger that lives elsewhere on the page.

**Solid and Astro: wiring what was rendered.** Neither can hand a created element new props. The plan for Solid was a function, `inTrigger={(wire) => <Button {...wire}>…</Button>}`. It was not needed. By the time a component holds its children, they have been rendered: to text on the server, to nodes in the browser. So the component reads that and writes the attributes there.

- On the server an element is text. In Astro a slot arrives as a string. In Solid a rendered node is an object whose `t` is its markup. The same helpers (`generator/runtime/markup.ts`, written into both targets) find the first tag, or the first heading, or the Buttons inside a closing form, and write the attributes in.
- In the browser, Solid hands over real nodes, and the attributes are set on them. This runs inside the expression that renders the children, so it runs again when they change: a closing form that appears later is wired when it appears, and an error that goes away takes `aria-invalid` with it. No signal and no effect is created.
- The consumer writes exactly what they would write in React. That is the point of it.

This is the creative kind of solution principle 10 allows, and it is marked as one in the generated source. Its limits:

| Limit | Where |
|---|---|
| In Solid, content that arrives later in the server's stream, inside a `<Loading>`, was not there to read. It is not wired on the server. Pinned by `tests/solid/late.test.tsx`. | Solid |
| The server side reads the `t` of a rendered node. That is how Solid's compiler and its server runtime talk to each other, not a documented API. The contract tests will fail if it changes. | Solid |
| Markup cannot tell a default `type="button"` from one written by hand. Inside a Dialog's closing form both become `submit`. | Astro, and Solid on the server |
| A component placed in a named slot is handed the `slot` attribute and prints it. The wiring takes it off the trigger. | Astro |
| Ids nobody wrote are counted per request: `in-1`, `in-2`. They are the same on every build of a page. | Astro |

Unlike React, Solid and Astro see everything that was rendered, including what a consumer's own component created. React's limit, below, does not apply to them.

### The rule is general

This applies to every component that can be composed this way. A component does the wiring for whatever it holds. Three forms so far, each declared in the component's description:

| Form | In the description | Example |
|---|---|---|
| An element handed over as a prop | `wires` | `inTrigger` on Dialog |
| One control wrapped in parts | `parts` | Field: `inLabel`, `inHint`, `inInvalid`, `inError` around its child |
| Defaults for what sits inside | `adopts`, `namedBy` | A Button in a Dialog's closing form submits it; the first heading names the dialog |

```tsx
<Field inLabel="Email" inHint="We only use it to sign you in." inError={errors.email}>
  <Input type="email" name="email" required />
</Field>
```

Field makes an id, puts it on the Input, points the label's `for` at it, and adds the hint and the error to `aria-describedby`. With an error it also sets `aria-invalid`. The Input stays an ordinary Input.

**Button and its type.** `Button` prints `type="button"`, so it never submits a form by accident. In `<form method="dialog">` inside a Dialog that would make a Cancel button do nothing, so Dialog gives such a Button `type="submit"` unless a type was written.

**How it is done in Vue, and its limits.** A slot hands a component a tree of vnodes, so the walk is React's: `mapVNodes` in `generator/runtime/vnodes.ts` reads what is written between the component's tags and clones what it changes. A slot of an element's children is read at once. A component of ours in the tree is entered: its default slot is called there and then, and handed on as it was mapped, which is how a Button in a DialogFooter is reached. A component of the consumer's is not entered, because its slot may take arguments only it knows. So a Dialog does not see what such a component renders, the limit React has. Vue calls a slot that a render function reads with its fast paths off, so a vnode in it may be replaced.

Two things are Vue's own. `v-model` is the state contract in Vue's spelling: the template declares `modelValue` and its listener wherever a description has a callback for a value or a tick, a group ticks the radio whose value it holds (`pick`), and what opens takes `v-model:inOpen`. And a Select says what it is through `provide`, which an Option reads with `inject`: the one use of context, as rule 7 has it for Solid and Svelte. That finds an Option inside a component of the consumer's, and it is how `v-model` on a Select marks the chosen option on the server, where a `<select>` has no value to set.

**How it is done in Svelte, and its limits.** A Svelte component cannot read or change what it holds, on the server or in the browser: a snippet is opaque. So nothing is rewritten. The holder offers the attributes through context (`offer` and `take` in `generator/runtime/context.ts`), and our component inside takes them: a Button in an `inTrigger` snippet, a control in a Field. A plain element gets the same attributes as the snippet's argument.

```svelte
<Dialog aria-labelledby="t">
  {#snippet inTrigger()}<Button>Delete</Button>{/snippet}
  <h2 id="t">Delete this?</h2>
  <form method="dialog"><Button type="submit">Cancel</Button></form>
</Dialog>
```

Three limits follow. A Dialog cannot turn the Button in its closing form into a submit button, and cannot take its name from its heading: the consumer writes both. And the Field writes the control's id, replacing one the consumer wrote, because the label is printed before the control exists.

**How it is done in React, and its limit.** There is no context in a Server Component, so Dialog walks the elements it was given (`mapElements` in `generator/runtime/elements.ts`, copied to `generated/react/`) and clones the ones a rule matches. It sees everything written between `<Dialog>` and `</Dialog>`, at any depth, including what is passed to another component as children. It cannot see into a component of the consumer's that creates elements in its own render; there the attribute is written by hand. That is accepted, and is covered by a callout in the docs, the cheatsheet and the skills, not by a debug rule. Solid and Astro do it differently, as described above.

## Callbacks and the server (principle 7)

The same component serves both. For a fixed-layout dialog:

```tsx
<ConfirmDialog id="confirm" inTitle="Delete this item?" inConfirmLabel="Delete" action="/items/42/delete" />
<ConfirmDialog id="confirm" inTitle="Delete this item?" inConfirmLabel="Delete" onInConfirm={remove} />
```

For a select:

```tsx
<Select name="plan" onInValueChange={setPlan}>…</Select>
<Select name="tags" inMultiple inLabel="Tags" onInValueChange={setTags}>…</Select>
```

The options are `Option`s in both, so nothing else changes. The first is the browser's select. The second is composed, because HTML has no dropdown that takes several values: a button, a popover and a checkbox for each option. The form gets one value per ticked box under the same `name`, and the callback gets an array. The closed control shows `inLabel` and a count of what is ticked, done with a CSS counter; without script it cannot list them.

How each framework turns an Option into a row: React's Select walks the options it was given and prints rows in their place, so it sees what you wrote and not what a component of yours creates. Astro's Select rewrites the `<option>`s in what was rendered. Solid cannot do either, since it would have to change an element the consumer's code already created, so its `Option` asks, through context, whether it is in such a Select. That is the library's one use of context.

`Dialog` itself forces no layout and has no callback for a button; the developer puts `onClick` on their own. Its one callback, `onInOpenChange`, reports the browser's state.

## Rich options

No formatter API. Options are markup, so a badge or second line is content, and in JSX it is children:

```html
<option value="812">
  Anna Kowalska <small>(+48 600 100 200)</small>
  <span class="in-badge">VIP</span>
</option>
```

- The closed control shows a clone of the selected option. CSS can hide parts there without affecting the open list.
- Browsers without the styled select keep only the text, so the text must read well alone.
- Only non-interactive content is allowed inside an option. Always set `value`.
- Thousands of rows is not a select. That is the combobox enhancer with server search.

## Validation (principle 9)

One Field, one look, two sources of truth.

1. Native constraints stay on (`required`, `type`, `pattern`, `min`/`max`), with the browser's own message on submit.
2. CSS reveals a pre-written message through `:user-invalid` and `:has()` once the user has touched the field. It is visual only: `:user-invalid` does not set `aria-invalid`, and a hidden message linked through `aria-describedby` is still exposed, so the CSS message stays unlinked.
3. A server error is passed in with `inError` (or the equivalent markup with `aria-invalid="true"` and a linked message). It renders in the same slot with the same look.
4. The optional validation enhancer adds custom wording per error type, `aria-invalid` sync, an error summary, and cross-field and async checks.

## Motion

Speed, easing and travel are tokens. Entry transitions work in every engine. Exit transitions need the `overlay` property, which is Chromium-only as of Nov 2026, so elsewhere a dialog closes instantly. Exit motion is an enhancement.

## State

The browser holds the state, and there are three kinds of it. Each has one way to be asked and one way to be heard, the same on every component and in every framework.

| State | Ask | Hear | Native mechanism |
|---|---|---|---|
| Open | `inOpen` | `onInOpenChange(open)` | `showModal()` and `close()` on a dialog, `showPopover()` and `hidePopover()` on a popover; the `toggle` event, or `close` on a Toast |
| Checked | native `checked` | `onInCheckedChange(checked)` | the `change` event |
| Value | native `value` | `onInValueChange(value)` | `input` for what is typed, `change` for what is chosen |

`inOpen` exists because HTML has no attribute that opens a modal dialog or a popover. Details and Toast take the native `open`. A callback is attached only when it is passed. A group of controls, such as Tabs, hears its controls as their event bubbles and reads the one that changed (`from: "target"` in a description).

The effect behind `inOpen` is `generator/runtime/open.ts`: `isOpen` asks the element and `setOpen` calls its method. It holds no state.

## Optional JS

`generator/runtime/commands.js` is shipped as `inert-ui/commands`. It is one listener for the `command` event, heard on its way down because the event does not bubble, and a table of functions by command name. A command starts with `--in-`. Each is a few lines over a native method, and a control it changes fires `input` and `change` as typing would. Without the script the markup still loads and reads; only those buttons do nothing.

It is not a custom element and wraps nothing: the markup is the same HTML in every framework. A command of the page's own is one more function in the table, or a `command` listener with no module at all.

## Testing

- Playwright in Chromium, WebKit and Firefox with JavaScript disabled, against `html/`.
- The equal-height test: single-line controls rendered side by side must have the same height at every size.
- The token test: no literal colour or length in a component CSS file.
- The contract test: every generated component renders the canonical HTML.
- The naming test: every non-native prop is prefixed.
