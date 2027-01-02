# Tests a component must have

"Works with JavaScript off" is the definition of the browser tests, not a slogan. If a check cannot be met, say so and stop. Do not weaken the check.

| Test | Where | Checks |
|---|---|---|
| CSS rules | `tests/unit/css.test.ts` (automatic for every file in `css/`) | Rules 1 to 6 of css.md, and that there are exactly 40 tokens. |
| Description | `tests/unit/descriptions.test.ts` (automatic) | Validation passes; the cheatsheet is current; a snippet exists and points only at itself; the first standard is the spec; every skill in `skills/` and every example on a component's docs page names only real components and props; the plain HTML in a skill is markup the stylesheets style. |
| Contract | `tests/unit/react.test.tsx`, `tests/solid/solid.test.tsx`, `tests/astro/astro.test.ts` with `cases/*.astro`, `tests/svelte/svelte.test.ts` with `cases/*.svelte`, `tests/vue/vue.test.ts` with `cases/*.vue` | Rendered on the server, the output appears in the fixture. Attribute order, boolean attribute quoting and layout whitespace are ignored. |
| Types | `tests/unit/react.types.tsx`, `tests/solid/solid.types.tsx`, `tests/vue/vue.types.tsx`, `astro check`, `svelte-check`, and `vue-tsc` on `tests/apps/vue/src/Types.vue`, the same tests written as a template | A wrong variant or a wrong callback type is a compile error, through `@ts-expect-error`. |
| Build | `tests/unit/build.test.ts` (automatic) | Every component brings the tokens and base rules; the compiled components render the same HTML as the generated source; none is a client component. |
| Browser | `tests/browser/<name>.spec.ts` | Behaviour with JavaScript disabled, in Chromium, WebKit and Firefox. Keyboard, focus ring, form submission, tokens restyle it. |
| Load order | `tests/browser/order.spec.ts` | Add a case if the component has a rule in `inert.context`: the look holds with every file loaded in reverse. |
| Debug | `tests/browser/debug.spec.ts` | Add the fixture to the list of pages that must show no code. |
| Apps | `tests/apps/*.spec.ts` | For wiring, callbacks and hand-written components: the packed library in a real app of each framework, served and then hydrated without a warning. |
| Kitchen sink | `tests/apps/kitchen-sink.spec.ts` | Every component is used in `examples/kitchen-sink`. |
| Site | `tests/apps/site.spec.ts` | Every component is on a docs page with an example per framework. |

## Which contract tests

- A component that only prints an element with a class: a React test is enough.
- A component with wiring, parts or a head, or one written by hand: all five frameworks.

A React contract test, from `tests/unit/react.test.tsx`:

```tsx
test("Button prints the fixture's markup", () => {
  const html = fixture("button");
  expect(html).toContain(render(<Button>Default</Button>));
  expect(html).toContain(render(<Button inVariant="primary">Primary</Button>));
  expect(html).toContain(render(<Button inSize="sm">Small</Button>));
});
```

`fixture("button")` reads `html/button.html`; `render` prints the element on the server and normalises it.

Astro, Svelte and Vue render a page from `cases/` that wraps each case in `<test-case name="…">`; the test compares each case with the fixture. Vue's output has a `;` at the end of a `style` and comments around a slot's content: `tests/vue/cases.ts` reads past both.

Render the component. Calling it as a function breaks on `useId` and once it returns other components.

For Vue, write a type test twice: in `vue.types.tsx` and in `Types.vue`. Vue's checker reads a listener and a slot apart from the props beside them, so a line that is typed in JSX may not be in a template. There a wrong line stands under `<!-- @vue-expect-error -->`.

## Browser test habits

- No retries.
- Read styles with `expect(locator).toHaveCSS()`, which waits.
- Pass consumer CSS as `?css=…` with the `withCss` helper, because `addStyleTag` hangs with scripting off.
- Read state as an attribute or with `evaluate`, not with `toHaveJSProperty`: with scripting off it never answers in Firefox.
- Focus by keyboard with the `keyboardFocus` helper, so `:focus-visible` applies.
- Assert a form's value by submitting to a GET address and reading the query string. There is no script to inspect values with.
- Skip, with a reason, what an engine lacks (`appearance: base-select`, `position-area`) and test the fallback instead.
- A closed popover's content is not in the accessibility tree, so find it by a CSS selector, not by role.
- Match a label exactly: `getByLabel("Team")` also matches "For teams".
- Test what all engines share. WebKit does not wrap arrow keys from the last radio to the first.
- A label that opens a popover then covers what the test clicks next. Assert the accessible name instead of clicking the label.

## What every component's browser tests cover

- It does its job with scripting disabled: opens, closes, toggles, submits.
- Keyboard: Tab reaches it, the platform's keys work, a visible focus ring shows.
- Disabled is inert and looks it.
- Setting a token changes it (`withCss`).
- For anything that opens: focus goes in and comes back.

## Commands

```
pnpm check          types (tsc, astro check, svelte-check), lint, formatting, unit and contract tests
pnpm test:browser   build, then every browser test on the fixtures
pnpm test:apps      pack the library into each test app, build them, test them
```

Run `pnpm check` before every push and stop if any part of it fails. CI runs all three in Chromium, WebKit and Firefox.
