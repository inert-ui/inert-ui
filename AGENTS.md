# Instructions for agents

You are working on inert-ui, a UI library whose components are native HTML elements with a class and a look. The browser provides the behaviour, JavaScript is optional, and it is built for people and for agents equally.

This file is for work *on* the library. To build an app *with* it, read `skills/inert-ui/SKILL.md` and `CHEATSHEET.md`.

## What it is, in one paragraph

`commandfor` opens a dialog, `<form method="dialog">` closes it, `popover` gives light dismiss, `appearance: base-select` makes a select stylable. There is no component state, so a component renders the same on a server and in a browser. On top of the CSS sits a set of generated, typed components for React, Solid, Astro, Svelte and Vue that only print that HTML. JavaScript is optional and comes last.

## The mental model

Hold these five ideas and most decisions follow.

1. **The HTML is the contract.** `html/<component>.html` is the truth. The CSS styles it. Every framework component prints exactly it. If you change markup, you change the contract.
2. **The browser owns state.** Open, closed, checked, selected, invalid: all of it lives in the DOM and is read with pseudo-classes. Never add a class or attribute from script to represent state.
3. **Tokens own the look.** A component holds no colour or size of its own. If you need a new value, derive it from a token; if you cannot, ask. 40 tokens is a budget.
4. **`in` marks what is ours.** Anything that is not plain HTML carries the prefix. Anything without it is native and means what MDN says.
5. **Limitation is the strength.** If the platform cannot do it in current Chrome and Safari, the answer is "we don't build it", or "it is an enhancement with a fallback". Do not polyfill.

## Rules

1. **The no-JS path always works.** Every component is usable with scripting disabled. JavaScript may enhance, never be required.
2. **Native element first.** If the platform has the element, style it. Do not rebuild it from divs.
3. **The HTML is the contract.** `html/<component>.html` is the truth; CSS styles it and every framework component prints exactly it.
4. **Supported means Baseline in current Chrome and Safari.** Firefox is optional. Anything narrower is an enhancement with a working fallback. No polyfills.
5. **Anything that isn't plain HTML is prefixed.** Classes `in-`, variables `--in-`, component props `in…`, callbacks `onIn…`. Native attributes pass through untouched and keep their native meaning.
6. **No raw values in component CSS.** Every colour and size is a token or computed from tokens.
7. **No state in components.** No `useState`, no signals, no effects, no refs, no `"use client"`. State lives in the DOM and is read with pseudo-classes. Context is allowed where a framework gives no other way to pass attributes down, and only for that: in Solid, Svelte and Vue a Select with `inMultiple` tells its `Option`s that they are rows, in Vue a Select with `v-model` tells them which is chosen, and in Svelte a Dialog, a Popover, a Menu and a Field offer their wiring to our components inside. None of it holds state.

   One prop needs an effect, and it is the only one: `inOpen` on Dialog, Drawer, ConfirmDialog, Popover and Menu, because HTML has no attribute that opens a modal or a popover. The effect is in one file per framework, is created only when the prop is passed, and holds no state: it calls `showModal()` and `close()`, or `showPopover()` and `hidePopover()`, and the browser still owns whether the element is open. Still no `"use client"`: in React a Server Component never gets that file, and `inOpen` there is an error that says to use a client component, as a callback is. A second such prop is a decision for the maintainer.
8. **Label creative solutions.** A component that isn't a plain native element is marked *composed* in its description and its docs.
9. **Don't claim an ARIA role the markup can't fully honour without script.**
10. **Browser facts go stale.** When you state what a browser supports, check it and write the date in `docs/platform.md`. Playwright's WebKit is not Safari: do not write "works in Safari" for what only ran there.
11. **Simplicity for the developer beats simplicity for the maintainer.**

## Skills for this repository

They are in `.agents/skills/`, where most tools look. Read the one for your task before you start; if your tool does not load skills, open the `SKILL.md` as a file.

There is one copy of everything. `CLAUDE.md` is a link to this file and `.claude/skills` is a link to `.agents/skills/`, for the tools that read only those names. Edit this file and `.agents/skills/`, never the links.

| Task | Skill |
|---|---|
| Add a component or change one, from plain HTML to every framework | `inert-ui-component` |
| Design a component's props | `inert-ui-dx` |
| Triage an issue, review a pull request, propose a change | `inert-ui-review` |
| Run the platform scout | `inert-ui-scout` |
| Write text that a person or an agent must not misread: a review, a pull request, an error message | `asd-ste100` |

The skills in `skills/` are a different thing: they ship in the package, for agents that build with the library. Their examples are tested against the descriptions, so a change to a component's API has to fix them too.

## Read before you change anything

1. `docs/principles.md`. It governs. If another doc disagrees with it, the principles win.
2. `docs/decisions.md`. Do not reopen a recorded decision; raise it in an issue instead.
3. `docs/conventions.md`. Naming is not a matter of taste here.
4. For how something works: `docs/architecture.md`, then `docs/spec/`. Where a doc and the code disagree about how something works today, the code and its tests are right; say so and fix the doc.

## How it is set up

- pnpm, in a workspace: the library is the root package, and `tests/apps/*`, `examples/*` and `site` are the others. They get the library as a packed tarball, never as a link.
- Strict TypeScript, run directly by Node. Lightning CSS. ESLint for code and stylesheets. Prettier. Vitest. Playwright Test. Vite builds the apps and runs the tests; it does not bundle the library.
- A description in `components/` goes through a template in `generator/` and comes out as source in `generated/`, which `pnpm build` compiles into `dist/`. Neither folder is in git.
- `CHEATSHEET.md` is generated. Run `pnpm generate` after changing a description and commit it.
- The site is in `site/`; see `site/README.md`. Docs pages are plain developer documentation.

```
pnpm dev            the fixtures, at http://127.0.0.1:4173 (?theme=ledger, ?debug, ?reverse)
pnpm generate       descriptions to generated/, and CHEATSHEET.md
pnpm check          types, lint, formatting, unit and contract tests
pnpm test:browser   builds, then the browser tests, with scripting disabled
pnpm test:apps      packs the library into each app, builds them, tests them
pnpm shots <name>   light and dark screenshots into out/shots/
pnpm tokens         docs/tokens.md, the optional tokens, from the stylesheets
```

## Working agreement

- Work on a branch and open a pull request. Never push to `main`.
- A pull request says what it does, what you verified and how, and what you assumed. If an agent wrote it, it says which.
- Run `pnpm check` before every push, and stop if any part of it fails.
- If a check cannot be met, say so and stop. Do not weaken the check: no skipped test, no retry, no looser rule.
- The look is judged by a person. Attach screenshots in light and dark for anything visual.
- A new component, a new `in` prop or callback, and a new token are decisions for the maintainer. Open an issue first. Record the outcome in `docs/decisions.md`.
- The top of `README.md`, down to "At its core", is the author's own text. Do not rewrite it.
- Docs are in plain English, in short sentences.
- No code is kept in a string. What can be an ordinary file is one, checked and linted where it is written.

## What will tempt you, and the answer

| Temptation | Answer |
|---|---|
| Add a small script to make something nicer | No. The markup has to work without it. |
| Use `useState`, a signal or context in a component | No. A passed callback is the only script. Context only as rule 7 allows. |
| Add an effect, because `inOpen` has one | No. `inOpen` is the one exception in rule 7. Ask before adding a second. |
| Add `role="menu"`, `role="tablist"` and friends | Only if the browser supplies the full keyboard model without script. |
| Hard-code a colour, radius or pixel size | No. Token or derived from a token. The token test will fail you. |
| Add a prop with a friendly unprefixed name | No. The naming test will fail you. |
| Add a new token | Ask. 40 is a budget. An optional token, read with a fallback, is not one of the 40: add it, run `pnpm tokens`, and say what a role token sets in `scripts/tokens.ts`. |
| Write `transition: all`, or a duration of your own | No. Name the properties. A state arrives in `--in-duration` and leaves in `--in-duration-slow`; what moves is multiplied by `--in-motion`. |
| Polyfill a feature Safari lacks | No. Make it an enhancement with a fallback and record it. |
| Reach for Tailwind, Sass or a CSS-in-JS tool | No. Plain CSS with nesting, layers and `:where()`. |
| Build a component because it is easy | Not until it is agreed in an issue. |
| Improve a decision as you go | Raise it. Do not reopen a decision in code. |

## What "done" means

- It works with JavaScript disabled in Chromium and WebKit, and falls back sensibly in Firefox.
- It is keyboard-usable and has a visible focus ring.
- It respects `prefers-reduced-motion` and `forced-colors`.
- It looks right in light and dark.
- Its tests exist and pass.
- Its docs say what level it is and what its trade-offs are.

## What does not exist yet

Angular. A filtering combobox and a validation enhancer in the optional script. See `ROADMAP.md`.

## Glossary

| Term | Meaning |
|---|---|
| Layer 1 | The CSS and the HTML contract. |
| Layer 2 | Generated framework components that print layer 1 markup. |
| Layer 3 | The optional script: commands, in `inert-ui/commands`. |
| Native / enhanced / composed | The three component levels. See `docs/components.md`. |
| Description | The single source file for a layer 2 component, in `components/`. |
| Template | The per-framework file that turns a description into source. |
| Contract test | Renders a component on the server and compares it with `html/`. |
| System token | One of the 40 `--in-*` variables. |
| Optional token | Read with a fallback and declared nowhere. `docs/tokens.md` lists them, written by `pnpm tokens`. |
| Role token | An optional token read by several components, such as `--in-overlay`. |
| Component token | An optional `--in-<component>-<property>`. |
| State contract | One way to ask and one to hear, by kind of state: `inOpen` and `onInOpenChange`, `checked` and `onInCheckedChange`, `value` and `onInValueChange`. |
| Command | A button's `command="--in-…"`, answered by the optional script. |
| Supported | Baseline in current Chrome and Safari. |
