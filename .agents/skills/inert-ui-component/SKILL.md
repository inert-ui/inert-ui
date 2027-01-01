---
name: inert-ui-component
description: Use when adding a component to inert-ui or changing an existing one. Walks the whole path, plain HTML and CSS first, then the description that generates React, Solid, Astro, Svelte and Vue, then tests, snippet and docs. Covers generated and hand-written components.
metadata:
  internal: true
---

# Adding or changing a component

For work on the library itself. To build an app with inert-ui, read `skills/inert-ui` instead.

A component is plain HTML with a class and a stylesheet. The framework versions only print that HTML. So the order is always the same: make it work in HTML and CSS with scripting off, then describe it, then let the generator print it for every framework.

## The files of a component

| File | Job |
|---|---|
| `html/<name>.html` | The canonical markup, written by hand. It is the contract: browser tests open it, and every framework's output is compared against it. Small components may share one fixture (`display.html`, `controls.html`). |
| `css/<name>.css` | The look. For plain HTML this is the whole component. |
| `snippets/<name>.html` | Plain HTML to copy, one file per component. Printed in the cheatsheet and on the docs page. |
| `components/<name>.ts` | A description: data saying what the component is. Every framework version, the cheatsheet and the docs page come from it. |

```
components/dialog.ts ──► generator/<framework>.ts ──────────► generated/<framework>/Dialog.*
generator/composed/<framework>/Select.* ──── copied as is ──► generated/<framework>/Select.*
generator/runtime/*.ts ───────────────────── copied ────────► generated/<framework>/   (helpers)
                                                                     │  pnpm build
                                                                     ▼
                                                              dist/<framework>/        (what npm ships)
```

- Five targets: `react`, `solid`, `astro`, `svelte`, `vue` (`TARGETS` in `generator/index.ts`).
- `generated/` and `dist/` are build output and are not in git.
- Plain HTML is not generated. The user writes `<dialog class="in-dialog">` and links the stylesheet.

## Before you start: should it exist?

1. **Can current Chrome and Safari do it with no script?** If not, it is not a component. It is an optional enhancement with a working fallback, or it is not built. No polyfills. Check support that day and write it in `docs/platform.md` with the date.
2. **Pick its level.** It goes in the description as `kind` and is shown in the docs.
   - `native`: one standard element, styled.
   - `enhanced`: native, plus something newer where the browser has it. The native control is the fallback.
   - `composed`: built from standard parts in a way HTML does not name. Always marked, and the docs state the trade-off.
3. **Is there a native element?** Use it. Do not rebuild one from divs.
4. **Design the props** with the `inert-ui-dx` skill. Native attributes keep their names. Add an `in` prop only for what HTML cannot say.

A new component, a new `in` prop and a new token are decisions. Open an issue first if you are not the maintainer, and record the outcome in `docs/decisions.md`.

## Generated or written by hand

**Generated** is the default: the description holds one element with one class and the template prints it. A component built on another's element is still generated: Drawer is a Dialog with `builds` and one more class, Menu is a Popover the same way.

**Written by hand** only when the markup depends on a prop or on data, so one element cannot describe it. Today: ConfirmDialog, Select, Option, MenuItem, Table, Accordion, Tooltip, Breadcrumb, Calendar. The source is written once per framework in `generator/composed/<framework>/` and is held to its fixture like the rest.

## The steps

Do them in order. Each has a check; do not go on while one fails.

1. **Markup.** Write `html/<name>.html`: a fragment, no `<script>`, realistic content, ids on what the tests need. Rules in [references/markup.md](references/markup.md).
2. **CSS.** Write `css/<name>.css` to the rules in [references/css.md](references/css.md). Add the file to `css/index.css` and to `css/shadow.css`; a test keeps the two lists in step.
3. **Browser tests.** `tests/browser/<name>.spec.ts`. They run with JavaScript disabled, in Chromium, WebKit and Firefox. See [references/tests.md](references/tests.md).
4. **Look at it.** `pnpm dev`, then `http://127.0.0.1:4173/<name>`, with `?theme=ledger`, `?reverse` and dark mode. `pnpm shots <name>` writes light and dark screenshots to `out/shots/`; add a state to `scripts/shots.ts` if a still page cannot show it (open, hovered, invalid).
5. **Debug stylesheet.** Open `/<name>?debug`. It must list nothing. Add the fixture to the list in `tests/browser/debug.spec.ts`.
6. **Snippet.** `snippets/<name>.html`. It must carry the component's class, and every id it points at must be in the same file.
7. **Description.** `components/<name>.ts`, added to `components/index.ts`, with `standards` from `components/standards.ts`. Fields and what validation refuses: [references/description.md](references/description.md).
8. **Hand-written only:** the five source files, one for each framework. See [references/frameworks.md](references/frameworks.md).
9. **Contract tests.** Render on the server, and require the output to appear in the fixture. Which frameworks: [references/tests.md](references/tests.md).
10. **Generate and check.** `pnpm generate` (also rewrites `CHEATSHEET.md`; commit it), then `pnpm check` and `pnpm test:browser`. Run `pnpm test:apps` too if the component has wiring, a callback, or is written by hand.
11. **Docs page.** Add the page to `site/src/generate/pages.ts` and write `site/src/written/components/<name>.mdx`: an opening line, Basic example, Examples, Keyboard, Accessibility. The API tables are made from the description. Plain developer documentation, no slogans.
12. **Kitchen sink.** Use the component in `examples/kitchen-sink/app/page.tsx`. A test fails while one is missing.

A full pass on a small component, file by file: [references/example.md](references/example.md).

## What a framework component does, and never does

It does four things:

1. Prints the element with its class and default attributes.
2. Maps prefixed props to `data-` attributes (`inVariant` to `data-variant`).
3. Attaches a handler only when a callback is passed, and calls the consumer's native handler first.
4. Wires what it holds (ids, `commandfor`, `aria-describedby`), and only where the consumer wrote none.

It never holds state, runs an effect, uses a ref or carries `"use client"`. An id is not state: `useId` in React and in Vue, `createUniqueId` and `$props.id()` are allowed, for wiring only. Context is allowed in one case: where a framework gives no other way to pass attributes down (Solid, Svelte and Vue, as rule 7 of `AGENTS.md` lists). If a component seems to need more, stop and raise it.

There is one effect in the library, and it is not a pattern to copy: `inOpen` on the dialogs, because HTML has no attribute that opens a modal. It is described once (`opens`), lives in one file per framework, and is created only when the prop is passed. A second prop like it is the maintainer's decision. See [references/frameworks.md](references/frameworks.md).

No code is kept in a string. A template prints props, attributes and calls. The logic those calls run is in ordinary files in `generator/runtime/`, copied beside the components, so it is type-checked and linted where it is written.

## Naming

- Native HTML keeps its names and passes straight through.
- Everything of ours starts with `in`: classes `in-button`, parts `in-dialog-body`, variables `--in-accent`, props `inVariant`, callbacks `onInValueChange`. In plain HTML a variant is `data-variant`.
- A callback gives the value, not the event: `onInValueChange(value: string)`, `onInCheckedChange(checked: boolean)`.
- The `in` list stays short. If HTML already has an attribute for it, use that one and add no prop.
- No shortcut component for one line of HTML.

The full table is `docs/conventions.md`.

## Changing an existing component

- **Markup changes are contract changes.** Edit `html/` first, then the CSS, the snippet, the description or hand-written sources, then the tests. Every framework's output moves with it.
- **A change to the API** (a prop, a variant value, a callback) goes through the description. The skills in `skills/` and the examples on the docs pages are tested against the descriptions; fix them in the same change.
- **A class, a `data-` value or a command that changes name** fails the plain HTML in `skills/`, which is tested against the stylesheets. Fix `skills/inert-ui-html` and the snippet together.
- **A change to a shared helper** in `generator/runtime/` touches every component that imports it. Do not change a shared reader for one component.
- Run `pnpm generate` and commit `CHEATSHEET.md` whenever a description changes.

## Done means

- It works with JavaScript disabled in Chromium and WebKit, and falls back sensibly in Firefox.
- It is usable by keyboard and has a visible focus ring.
- It respects `prefers-reduced-motion` and `forced-colors`, and looks right in light and dark.
- `pnpm check`, `pnpm test:browser` and, where it applies, `pnpm test:apps` pass. No check was weakened to get there.
- Its docs say what level it is and what its trade-offs are.
- The pull request has screenshots in light and dark for anything with a look.

## More

- Mistakes already made once: [references/mistakes.md](references/mistakes.md).
- Commands: `pnpm dev`, `pnpm generate`, `pnpm build`, `pnpm check`, `pnpm test:browser`, `pnpm test:apps`, `pnpm shots <name>`, `pnpm links`.
- Why wiring works as it does: "Wiring" in `docs/architecture.md`. The rules for every agent: `AGENTS.md`.
