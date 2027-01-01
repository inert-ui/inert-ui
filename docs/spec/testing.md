# Spec: testing and the debug stylesheet

## What is tested where

| Test | Tool | Runs against | Fails when |
|---|---|---|---|
| Behaviour without JS | Playwright | `html/` fixtures + built CSS | A component does not work with scripting disabled |
| Equal height | Playwright | A fixture with Button, Input, Select in a row, at each size | Heights differ by any amount |
| Visual states | Playwright screenshots | `html/` fixtures, light and dark | Used for review, not as a pixel gate at first |
| Token test | Vitest | `css/*.css` except `tokens.css` | A literal colour or length appears |
| Layer test | Vitest | `css/*.css` | A file lacks the layer statement, or a rule sits outside a layer |
| Specificity test | Vitest | `css/*.css` | A selector is not wrapped in `:where()` |
| Naming test | Vitest | `components/*.ts` | A library prop lacks the prefix |
| Contract test | Vitest + each framework's server renderer | `generated/` | Output differs from `html/` |
| Type test | `tsc` | A fixtures file | A bad variant compiles |
| Single import | Playwright | Minimal apps per toolchain | A component arrives unstyled |

## Playwright setup

- Three projects: Chromium, WebKit, Firefox.
- The behaviour suite runs with `javaScriptEnabled: false`. This is the definition of "works without JS", so it is not optional.
- Two colour schemes per project where a test looks at appearance.
- Fixtures are served as static files. No framework, no bundler in this suite.

Chromium and WebKit are the gate. Firefox is run and reported; a Firefox failure is a failure only if the documented fallback does not work.

## What each behaviour test asserts

Keep these as the minimum.

- **Dialog:** trigger opens it as modal; Esc closes; the `method="dialog"` button closes; focus returns to the trigger.
- **Popover:** trigger toggles; Esc and outside click close; it is positioned next to its trigger.
- **Select:** opens; a choice changes the value; the form submits that value.
- **Accordion:** summary toggles; siblings sharing a `name` close each other.
- **Field:** no error before interaction; an error after an invalid value loses focus; a server error is visible on load.
- **Checkbox, Radio, Switch:** label click toggles; keyboard works.
- **Button:** `<a>` and `<button>` have the same box; disabled is inert.
- **Table:** the scroll container scrolls; a checked row is highlighted.

Form submission is asserted by submitting to a GET URL and reading the resulting query string, since there is no script to inspect values with.

## The token test

Scan each component file. Fail on:
- Any colour literal: hex, `rgb()`, `hsl()`, `oklch()`, named colours other than `transparent` and `currentColor`.
- Any length literal with a unit, other than inside `calc()` multiplied against a token.

Allow: `0`, percentages, unitless numbers, `1fr`, time values, keywords.

`tokens.css` is the only file allowed to contain literals.

## The debug stylesheet

`css/debug.css`, opt-in, in the `inert.debug` layer. It outlines mistakes in the page so that a person sees them and an agent can be told to look for them. Each rule has a code, shown through a pseudo-element or documented against the outline colour.

Starting rules:

| Code | Catches | Selector idea |
|---|---|---|
| `IN001` | Button with no `type` | `button.in-button:not([type])` |
| `IN002` | Dialog with no accessible name | `.in-dialog:not([aria-label], [aria-labelledby])` |
| `IN003` | Unknown button variant | `.in-button[data-variant]:not([data-variant="primary"], [data-variant="secondary"], [data-variant="outline"], [data-variant="danger"], [data-variant="ghost"], [data-variant="link"])` |
| `IN004` | Unknown size | `[class*="in-"][data-size]:not([data-size="sm"], [data-size="lg"])` |
| `IN005` | Option with no `value` | `.in-select option:not([value])` |
| `IN006` | Radio outside a fieldset | `.in-radio:not(fieldset .in-radio)` |
| `IN007` | Input with no label association | `.in-input:not([id], [aria-label], [aria-labelledby])`, as a hint only |
| `IN008` | `commandfor` on something that is not a button | `[commandfor]:not(button)` |
| `IN009` | `in-` class on the wrong element | `.in-dialog:not(dialog)`, `.in-select:not(select)`, `.in-details:not(details)` |
| `IN010` | Popover class without the attribute | `.in-popover:not([popover])` |
| `IN011` | A Button in a dialog's closing form that still has `type="button"`, so it closes nothing. Layer 2 fixes this itself in React, Solid, Astro and Vue; Svelte and plain HTML cannot | `form[method="dialog"] .in-button[type="button"]` |

The variant lists in `IN003` and `IN004` are generated from the descriptions once the generator exists, so they cannot drift.

As built (27 Nov 2026): each mistake gets a dashed outline in `--in-danger`, and a panel fixed to the bottom corner of the page lists the codes present with one line each. The panel is the root element's `::after`, so it needs no markup, and an agent can read it with `getComputedStyle(document.documentElement, "::after").content`. A closed dialog or popover that is wrong is shown, so that its outline can be seen. `html/mistakes.html` has one of each; `tests/browser/debug.spec.ts` checks that page lists all ten and that every other fixture lists none. Load it in the dev server with `?debug`.

The first run found real mistakes in our own fixtures: options with no `value`.

CSS cannot check that an id referenced by `commandfor` exists. That belongs to a command-line markup checker, which does not exist yet (`ROADMAP.md`).

## Review by a person

Tests do not judge the look. For every component, the pull request attaches screenshots of the fixture in light and dark, at each size, and in forced colours. The maintainer approves the look.
