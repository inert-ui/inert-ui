# The five frameworks

Most components need nothing here: the description is enough and the templates in `generator/react.ts`, `solid.ts`, `astro.ts`, `svelte.ts` and `vue.ts` print them. Read this when a component has wiring, when you write one by hand, or when you change a template.

## What ships

| Target | Shipped as |
|---|---|
| React 19 | Compiled JavaScript with type declarations. |
| Solid 2 | JSX with types removed, under the `solid` export condition. |
| Astro 7 | `.astro` source. |
| Svelte 5 | `.svelte` source, helpers compiled. |
| Vue 3.5 | Compiled JavaScript with type declarations: render functions, and no `.vue` file. |

Each component imports the tokens, the base rules and its own stylesheet, so one import line is enough for the consumer.

## Fixed behaviour of every generated component

- Order of attributes: defaults, then the consumer's, then the class, then the `data-*`. The consumer can override a default and can never remove the class.
- The consumer's `className` or `class` is appended after ours.
- In Vue only the `in` props are declared. Every native attribute arrives in `attrs` and is spread on the element.
- A handler is attached only when its callback is passed. Server-only use ships no handler.
- HTML that a framework's typings do not know (`commandfor`, `command`, `interestfor`, `<selectedcontent>` in React) is declared in `types/`, in lower case.

## Wiring: a component wires what it holds

Where two elements must point at each other, the component takes the element and writes the ids and attributes itself, and only where the consumer wrote none. Passing an `id` or writing the attributes by hand still works.

| Form | In the description | Example |
|---|---|---|
| An element handed over as a prop | `wires` | `inTrigger`: the component makes an id and writes `commandfor` and `command` on the trigger. |
| One control wrapped in parts | `parts` | Field writes `id`, the label's `for`, `aria-describedby`, `aria-invalid`. |
| Defaults for what sits inside | `adopts`, `namedBy` | A Button with no `type` in a Dialog's closing form becomes `type="submit"`; the first heading names the dialog. |

How each framework does it:

| | What the consumer writes | How | Helper in `generator/runtime/` |
|---|---|---|---|
| React | `inTrigger={<Button>…</Button>}` | `useId` and `cloneElement`, and a walk over the children. All of it runs in a Server Component. | `elements.ts` |
| Solid 2 | the same | Reads what was rendered and writes the attributes there: into the markup on the server, onto the nodes in the browser. No signal and no effect is created. | `wire.ts`, and `markup.ts` on the server |
| Astro | `<Button slot="trigger">…</Button>` | The slot is rendered to text and the attributes are written into its first tag. Ids are counted per request. | `markup.ts` |
| Svelte 5 | `{#snippet inTrigger()}<Button>…</Button>{/snippet}` | A snippet is opaque, so nothing is walked or rewritten. The holder offers the attributes through context and our component inside takes them. A plain element gets them as the snippet's argument. | `context.ts`, `Trigger.svelte` |
| Vue 3.5 | `<template #inTrigger><Button>…</Button></template>` | `useId`, and a walk over the vnodes a slot returns: the first element of the slot is cloned with the attributes. The walk enters elements, fragments and our own components, and not a component of the consumer's. | `vnodes.ts` |

Limits, each accepted and written in the docs and the consumer skills:

- **React** cannot see an element that another component of the consumer's creates in its own render. There the attribute is written by hand.
- **Solid** does not wire content that arrives later in the server's stream. It reads the `t` of a rendered node, which is not a documented API; the contract tests fail if it changes.
- **Astro, and Solid on the server,** cannot tell a default `type="button"` from one written by hand: inside a closing form both become `submit`.
- **Vue** cannot see an element that a component of the consumer's renders, as React cannot. A Select is the exception: it tells its Options through `provide` and `inject`, so an Option is found anywhere.
- **Svelte** generates no `adopts` and no `namedBy`. The consumer writes `type="submit"` on a Button that closes a dialog and gives the dialog a name; ConfirmDialog does both itself. Debug rule `IN011` outlines a closing form's Button that still has `type="button"`. A Field writes its control's id and replaces one the consumer wrote. `inLabel`, `inHint`, `inInvalid` and `inError` take text, as in Astro.
- **Svelte's rule is by element:** a component that prints a `<button>` takes a trigger's attributes; one that prints an `<input>`, a `<select>` or a `<textarea>` takes a Field's.

## `inOpen`: the one effect

`inOpen` opens and closes a dialog from code, and `onInOpenChange` reports it. What they run is `setOpen` in `generator/runtime/open.ts`; each framework reaches it from one file, which ESLint and `tests/unit/build.test.ts` name as the only place an effect may be.

| | File | What to know |
|---|---|---|
| React | `Opener.ts`, and `Opener.server.ts` | The Dialog imports `./Opener.ts`; the build renames that to `#opener`, which `package.json` resolves to `Opener.server.js` for a Server Component. That file throws, saying `inOpen` needs a client component. No `"use client"` anywhere: Next.js would send a client file to every page that imports a Dialog. `onInOpenChange` is a listener the Opener adds, not `onToggle`, which React does not call on a dialog it hydrated. |
| Solid | `follow.ts` | Called only when `"inOpen" in props`. The callback is the element's `onToggle`. |
| Svelte | `$effect` in the generated component | A rune cannot live in a plain `.ts` helper that is compiled ahead. The callback is `ontoggle`. |
| Vue | `vue-opener.ts` | An `Opener` component, rendered only when `inOpen` is passed: `onMounted` and one `watch`. `v-model:inOpen` is the listener `onUpdate:inOpen`, called beside `onInOpenChange`. |
| Astro | `open-on-load.ts` | No effect: `data-open` on the dialog, and a `<script>` printed with it. The script calls `openOnLoad()` by name, because the package's `sideEffects` would let a bundler drop a bare import. No callback. |

The server always sends the dialog closed. Do not print `open`, and do not add a fallback that looks like a modal.

## Writing a component by hand

Do this only when the markup depends on a prop or on data. Then:

1. Describe it with `composed` and `prints` (see description.md).
2. Write five files: `generator/composed/react/<Name>.tsx`, `solid/<Name>.tsx`, `astro/<Name>.astro`, `svelte/<Name>.svelte`, `vue/<Name>.ts`. Write the imports as they will resolve from `generated/<framework>/`: `./elements.ts` for a helper, `../../css/<file>.css` for a stylesheet.
3. Import every stylesheet it needs: tokens and base first, then one per class it prints.
4. Start each file with a comment saying it is written by hand, why it is not generated, and which fixture holds it. Start it with `// Part of inert-ui.`
5. Hold it to the same rules as a generated one: no state, no effect, no ref. ConfirmDialog gets `inOpen` by handing it to the Dialog it renders. ESLint skips `generator/composed/` and lints the copies in `generated/`, each with its framework.
6. Give data props the shape the `inert-ui-dx` skill describes: `content` for what a cell shows, settings in plain words, native attributes under their native names. A data prop and children are exclusive, and the types say so.
7. Contract tests in all five frameworks, and app tests for anything that needs hydration or a callback.

Shared logic goes in `generator/runtime/`, never repeated in five files and never kept in a string. A runtime file starts with the two comment lines the generator replaces when it copies it. No two shipped files may differ only in case (`month.ts`, not `calendar.ts` beside `Calendar.js`).

## What each template had to learn

**React.** A component that receives a function prop must be rendered from a client component; with no callback it stays a Server Component. React cannot hydrate a select that holds `<selectedcontent>`, because the browser fills it before React runs: the fixed markup inside a select is printed as HTML with `suppressHydrationWarning`. Node cannot import a stylesheet, so the build imports `#css/*`, which resolves to nothing for Node alone.

**Solid 2.** Never destructure props; use `omit`. `onChange` is the native event, which fires when a text field loses focus, so a text control's callback is described by its real event, `input`. A consumer's handler may be a function or a pair; `call` in `wire.ts` handles both. Whether to attach a handler is decided by `"onInValueChange" in props`, which reads nothing reactive. A prop that holds an element creates it each time it is read: read it once, through `children()`.

**Astro.** A written attribute and a spread one are printed side by side, so merge everything into one object and spread that. A line break between a tag and its slot is a text node: the template is printed exactly, on one line, and only the script above it goes through Prettier. The compiler drops the closing tag of `<selectedcontent>`, so fixed markup goes through `set:html`. A component in a named slot is handed `slot` as a prop; the wiring takes it off. No callbacks. A prop cannot hold markup, so content props take text.

**Svelte 5.** An interface cannot extend `SvelteHTMLElements["button"]`; name it `type Native = …` first. Nothing may be rendered inside a `<textarea>`; its text is `value`. Ids come from `$props.id()`, which needs Svelte 5.20. The template is printed exactly, as Astro's is, with attributes on lines of their own inside the tag. Types are checked by `svelte-check`, not `tsc`.

**Vue 3.5.** A component is `defineComponent` around a setup function that returns a render function, with the slots named in the options: from the setup function's own parameter they are not inferred. A prop written with no value, `<Dialog inOpen>`, arrives as an empty string, and `flag` reads it. Vue prints a comment for `undefined` among an element's children, so `list` and `together` drop what is absent. `v-model` is a `modelValue` prop and an `onUpdate:modelValue` listener beside the callback, and holds no state: a Select marks the chosen Option `selected`, because a server prints nothing from a select's `value`. Types are checked by `tsc` with the rest, and by `vue-tsc` in the test app. The rest is in "Vue 3: what the template had to learn" in `docs/spec/generator.md`.

## Adding a framework

A new target is a template in `generator/`, a hand-written copy of each composed component, a contract-test project, type tests, and an app in `tests/apps/` that installs the packed library. It is a decision for the maintainer; open an issue first. Angular is the known next candidate and would be directives on native elements, not components.
