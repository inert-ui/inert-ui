# Roadmap

What is not built yet, roughly in the order it is likely to come. Nothing here is promised. A new component still has to pass the questions in [CONTRIBUTING.md](CONTRIBUTING.md), and the [scout](docs/scout.md) can move anything up when a browser ships what it needs.

## Next

- **1.0.** 0.1.1 is the base it is built on: the state contract, the optional tokens, the motion and the commands. What is left is to hold them steady and fill in what is missing below.
- **`inOpen` and `onInOpenChange` on Tooltip and HoverCard.** Popover, Menu and the dialogs have them.
- **Dev mode in the app tests.** They run production builds today.
- **A snippet for a consumer's own `AGENTS.md`.**
- **A command-line markup checker,** for what the debug stylesheet cannot see, such as a `commandfor` that points at no id.
- **Real Safari.** The tests run Playwright's WebKit. Nobody has run the library in the real browser yet.

## With the platform

What browsers are taking over from script, and where the library follows.

- **Page transitions with no script.** [Cross-document view transitions](https://developer.mozilla.org/docs/Web/API/View_Transition_API) animate an ordinary link with one CSS rule. Chrome and Safari have them, so they meet the support rule. They come to the examples and the recipes first.
- **Partial updates in HTML.** [Declarative partial updates](https://developer.chrome.com/docs/web-platform/declarative-partial-updates) let a page fill in parts of itself as the server streams them. Only Chrome is building it, so it is watched, not built on.

## Components

Each one needs an issue first. The levels are in [docs/components.md](docs/components.md).

- **Enhancements:** `focusgroup` for arrow keys in menus, carousel arrows and dots, `popover="hint"` for tooltips, tabs written as links whose line glides from page to page with a view transition, a span of two or three columns in a Grid once CSS can tell how many there are.
- **Composed:** Theme switch, Stepper, expandable rows.
- **As data:** `inItems` on Timeline, Steps, Tree, DescriptionList and Sidebar, as Breadcrumb and Accordion have.

## Optional JS

Nothing in the library needs script. This layer is for what the platform cannot do yet. It is commands: a button with `commandfor` and `command="--in-…"`, answered by `inert-ui/commands`. Six exist.

- More commands, as they are asked for: select every row of a table, an OTP field that moves on.
- A filtering combobox with server search. Without the script it is a native input.
- A validation enhancer: wording per kind of error, an error summary, cross-field and async checks.

## Frameworks

- **Vue: Vapor mode.** The Vue components are render functions, and they read what a slot hands over. A component compiled in Vapor mode hands over no vnodes, so wiring written there is not verified.
- **Vue: Nuxt in the tests.** A Nuxt 4 app was built and run by hand with the package. The apps in the tests are Vite's.
- **Angular,** as directives on native elements (`<button inButton>`), not as components. It needs its own build, its own callbacks (`(inValueChange)`) and one stylesheet line from the user, so it is a milestone of its own.
- **Astro 5 and 6.** The peer range is `>=7` because that is what is tested.
- **A precompiled Solid build,** for tools that do not know the `solid` export condition.

## Open questions

Each has a working answer in the code today.

- **Rich content in an Astro or Svelte Field.** `inLabel`, `inHint`, `inInvalid` and `inError` take text there.
- **A radio group given as data,** as Select takes `inOptions`.
- **A multi-select that must have a value.** HTML has no "at least one" for checkboxes, so the server checks.
- **A Button with a command inside a Dialog's closing form** becomes a submit button and does not run its command.
- **The label of a Dialog's close button** is "Close", in English.
- **`aria-disabled` without script** is styled as disabled and still works when pressed.
- **Text at 16px in fields on touch screens,** so that iOS does not zoom in.
- **Icons.** `Icon` ships 60 Material Symbols. Any other icon is an `<svg>` of your own: the set is not meant to grow into a whole library of icons. A shipped icon is a background behind a mask, so it is not printed on paper.
- **A NavbarMenu's panel** hangs from its bar only where the browser has anchor positioning with `anchor-scope`. Elsewhere it opens in the middle of the screen.
- **The amount of a Meter or a Progress** (`<span>` in `inLabel`) can be written in React and Solid. In Astro and Svelte `inLabel` is text.
- **Scroll lock.** `base.css` stops the page scrolling behind a modal dialog. A dialog opened inside a shadow root does not.
