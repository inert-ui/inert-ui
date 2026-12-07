# Roadmap

What is not built yet, roughly in the order it is likely to come. Nothing here is promised. A new component still has to pass the questions in [CONTRIBUTING.md](CONTRIBUTING.md), and the [scout](docs/scout.md) can move anything up when a browser ships what it needs.

## Next

- **`onInOpenChange`** on Popover and Details, from the `toggle` event. Dialog, Drawer and ConfirmDialog have it.
- **`inOpen`** on Popover, through `showPopover()`. Dialog, Drawer and ConfirmDialog have it. Details needs none: its native `open` already works.
- **Dev mode in the app tests.** They run production builds today.
- **A snippet for a consumer's own `AGENTS.md`.**
- **A command-line markup checker,** for what the debug stylesheet cannot see, such as a `commandfor` that points at no id.
- **Real Safari.** The tests run Playwright's WebKit. Nobody has run the library in the real browser yet.

## Components

Each one needs an issue first. The levels are in [docs/components.md](docs/components.md).

- **Native:** Button group, Input group, File input, Meter, Toggletip, Navbar, Skip link, Description list, Carousel.
- **Enhancements:** `focusgroup` for arrow keys in menus, carousel arrows and dots, `popover="hint"` for tooltips.
- **Composed:** Tabs, Segmented control, Toggle chips, Rating, Tree view, Flash message, Theme switch, Stepper, expandable rows.

## Optional JS

Nothing in the library needs script. This layer is for what the platform cannot do yet, as enhancers on markup that already works without them.

- How an enhancer attaches is undecided. The proposal is a custom element wrapped around working markup.
- A filtering combobox with server search. Without the script it is a native input.
- A validation enhancer: wording per kind of error, an error summary, cross-field and async checks.

## Frameworks

- **Vue 3.** Not started. It needs what each framework here has: a template in `generator/`, the composed components written by hand, type tests, a test app and a skill.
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
- **Reduced motion** removes the fades as well as the movement.
- **Text at 16px in fields on touch screens,** so that iOS does not zoom in.
- **Icons.** There is no icon set. Chevrons and check marks are drawn in CSS.
- **Scroll lock.** `base.css` stops the page scrolling behind a modal dialog. A dialog opened inside a shadow root does not.
