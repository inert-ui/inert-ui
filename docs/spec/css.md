# Spec: CSS

How the stylesheets are structured and written. Where this file and a stylesheet disagree, the stylesheet and its tests are right.

## Layers

Every CSS file begins with the same statement, so load order can never change the cascade:

```css
@layer inert.tokens, inert.base, inert.recipes, inert.components, inert.context, inert.debug;
```

| Layer | Holds |
|---|---|
| `inert.tokens` | The 40 system tokens on `:root`. |
| `inert.base` | The few rules that are not a component. |
| `inert.recipes` | Boxes shared by several components, such as the control height in `control.css`. |
| `inert.components` | A component's own rules. One block per file. |
| `inert.context` | One component adjusting another inside it: a select hiding a badge in its closed control, a field stretching its control. |
| `inert.debug` | The opt-in mistakes outliner. |

Because everything is layered, any unlayered CSS the consumer writes wins without `!important`. That is the escape hatch; protect it.

**Why recipes and context are separate layers.** Every rule has zero specificity, so inside one layer the later rule wins, and we do not control what is later. Each generated component imports its own stylesheet, so a consumer's bundler decides the order. And a stylesheet imported by two files applies at its last position: with `control.css` in the components layer, loading Button after Input put the shared recipe after Input's rules and an invalid input lost its red border. Layers make the order part of the CSS instead of part of the build. `tests/browser/order.spec.ts` loads every file separately, last first, and holds this.

## Authoring rules

1. **Zero specificity.** Wrap every selector in `:where()`: `:where(.in-button:hover)`. Pseudo-elements cannot go inside `:where()`, so write `:where(.in-select)::picker(select)`.
2. **Tokens only.** No literal colour and no literal length, except `0`, `1px` hairlines expressed through `--in-border-width`, percentages, and unitless numbers. The token test enforces this.
3. **Component tokens read with a fallback at the point of use:** `border-radius: var(--in-button-radius, var(--in-radius))`. Never declare a component token on the component itself; that would stop it inheriting from an ancestor. A variant does not set one either: a custom property is inherited, so the same component inside would be given it too. A variant sets the property itself (`gap`, `max-inline-size`), or, where a formula needs the value, a working value registered with `@property` as not inherited (`--in-grid-count`).
4. **State from the platform.** `:hover`, `:active`, `:focus-visible`, `:disabled`, `:checked`, `:indeterminate`, `:user-invalid`, `:open`, `[open]`, `:popover-open`, `:modal`, `:has()`. Never a state class.
5. **Variants from attributes.** `[data-variant="danger"]`, `[data-size="sm"]`.
6. **Logical properties.** `inline-size`, `padding-inline`, `margin-block`. The library must work right-to-left.
7. **Do not style elements the consumer did not opt in.** No bare `button {}` or `dialog {}`. Everything hangs off an `in-` class.
8. **Inherit type.** Controls use `font: inherit` and then the type tokens. The library never sets a font on the page.
9. **Do not set `color-scheme`.** Colour tokens use `light-dark()` and follow whatever the page declares.
10. **Nesting is allowed** for readability, one level deep.
11. **A component file imports recipe files only, and in the components layer it styles only its own classes.** A rule that reaches into another component goes in `@layer inert.context`. A unit test enforces both.
12. **No pseudo-class after a pseudo-element**, apart from the user-action ones. `::picker(select):popover-open` works in browsers but Lightning CSS rejects it. Key the state on the host instead: `:where(.in-select:not(:open))::picker(select)`.
14. **Reduced motion is set on the components, not only on `:root`.** `base.css` sets `--in-motion` to `0` on every `in-` element under `prefers-reduced-motion`, so a theme that sets its own motion tokens on `:root` cannot bring movement back. Every distance and every duration of something that moves is multiplied by `var(--in-motion, 1)`; a fade is not. Never write a duration that does not come from `--in-duration` or `--in-duration-slow`, and never transition `all`.
13. **Visible is the resting state.** Write the hidden or closed look as a separate rule keyed on a state selector, never as the base rule. If an engine does not know the selector, the element then shows without an animation instead of staying invisible.

## The token file

The look is plain and generic, in the way shadcn's default is, so that it is easy to make yours. The values in use are in `css/tokens.css` and described in `DESIGN.md`; the ones below are where they started.

```css
@layer inert.tokens {
  :root {
    /* Colour */
    --in-bg:         light-dark(oklch(1 0 0),        oklch(0.16 0 0));
    --in-surface:    light-dark(oklch(1 0 0),        oklch(0.20 0 0));
    --in-fg:         light-dark(oklch(0.20 0 0),     oklch(0.96 0 0));
    --in-fg-muted:   light-dark(oklch(0.50 0 0),     oklch(0.70 0 0));
    --in-border:     light-dark(oklch(0.90 0 0),     oklch(0.30 0 0));
    --in-fill:       light-dark(oklch(0.96 0 0),     oklch(0.26 0 0));
    --in-accent:     light-dark(oklch(0.29 0.018 265), oklch(0.93 0.008 265));
    --in-accent-fg:  light-dark(oklch(0.99 0 0),     oklch(0.20 0 0));
    --in-danger:     light-dark(oklch(0.50 0.16 25), oklch(0.67 0.15 25));
    --in-success:    light-dark(oklch(0.55 0.15 150), oklch(0.70 0.15 150));
    --in-warning:    light-dark(oklch(0.75 0.15 80), oklch(0.80 0.14 80));
    --in-ring:       light-dark(oklch(0.60 0.15 255), oklch(0.70 0.15 255));
    --in-backdrop:   oklch(0 0 0 / 0.4);

    /* Type */
    --in-font:          inherit;
    --in-font-mono:     ui-monospace, "SF Mono", Menlo, Consolas, monospace;
    --in-text-sm:       0.8125rem;
    --in-text:          0.875rem;
    --in-text-lg:       1rem;
    --in-leading:       1.5;
    --in-weight-strong: 500;

    /* Size */
    --in-space:    0.25rem;
    --in-control:  2.25rem;
    --in-density:  1;
    --in-icon:     1rem;
    --in-measure:  32rem;
    --in-hit:      2.75rem;

    /* Shape */
    --in-radius:        0.5rem;
    --in-radius-lg:     0.75rem;
    --in-border-width:  1px;
    --in-ring-width:    2px;
    --in-ring-offset:   2px;

    /* Depth */
    --in-shadow-sm:  /* two soft layers */;
    --in-shadow:     /* three */;
    --in-shadow-lg:  /* three */;

    /* Motion */
    --in-duration:     150ms;
    --in-ease:         cubic-bezier(0.31, 0.94, 0.34, 1);
    --in-ease-spring:  cubic-bezier(0.42, 1.67, 0.21, 0.9);
    --in-distance:     0.5rem;

    /* State */
    --in-disabled-opacity: 0.5;
    --in-hover-mix:        8%;
  }

}
```

What each size token means:

| Token | Meaning |
|---|---|
| `--in-space` | The spacing unit. Every padding and gap is a multiple of it. |
| `--in-control` | Minimum block size of every single-line control. |
| `--in-density` | Multiplier on padding and gaps. `1` is default; below 1 is compact. |
| `--in-icon` | Size of icons and of checkbox and radio boxes. |
| `--in-measure` | Preferred width of overlays: dialogs, wide popovers. |
| `--in-hit` | Minimum touch target on coarse pointers. |

## Derived values

Write these the same way everywhere, so the look stays coherent:

| Need | Formula |
|---|---|
| Hover fill on a surface | `color-mix(in oklab, <background>, var(--in-fg) var(--in-hover-mix))` |
| Pressed fill | The same with `calc(var(--in-hover-mix) * 2)` |
| Hover on an accent or danger background | `color-mix(in oklab, <background>, var(--in-accent-fg) var(--in-hover-mix))` |
| Padding inline of a control | `calc(var(--in-space) * 3 * var(--in-density))` |
| Small control | `calc(var(--in-control) * 0.8)`, text `--in-text-sm` |
| Large control | `calc(var(--in-control) * 1.2)`, text `--in-text-lg` |
| Disabled | `opacity: var(--in-disabled-opacity)`, `cursor: not-allowed` |
| Focus ring | `outline: var(--in-ring-width) solid var(--in-ring); outline-offset: var(--in-ring-offset)` on `:focus-visible` |

## base.css

Small on purpose. No global reset.

```css
@layer inert.base {
  :where([class^="in-"], [class*=" in-"]) { box-sizing: border-box; }

  /* A page behind a modal dialog should not scroll. */
  :where(:root:has(.in-dialog:modal)) { overflow: hidden; }

  /* Where the page scrolls, the room of its scrollbar is kept, so the page does not jump sideways. */
  @supports (animation-timeline: scroll()) {
    :where(:root:has(.in-dialog:modal)) {
      animation-name: in-page-scrolls;
      animation-timeline: scroll(root block);
    }
    @keyframes in-page-scrolls { from, to { scrollbar-gutter: stable; } }
  }

  @media (forced-colors: active) {
    /* Components must keep a visible border and focus ring. Verify per component. */
  }
}
```

The scroll lock is a side effect on the page. It is standard for modals, but record it in the Dialog docs.

Hiding what overflows takes the page's scrollbar away, and a page would jump sideways by its width. So `scrollbar-gutter: stable` is set while a dialog is open, by an animation on a scroll timeline of the root. Such a timeline has no progress on a page with nothing to scroll, so the animation does nothing there, and a page that had no scrollbar is not given an empty strip. `docs/platform.md` has what was tried.

## Recipes

### One height for controls

```css
:where(.in-button, .in-input, .in-select) {
  min-block-size: var(--in-control);
  padding-block: 0;
  padding-inline: calc(var(--in-space) * 3 * var(--in-density));
  border: var(--in-border-width) solid var(--in-border);
  font: inherit;
  font-size: var(--in-text);
  line-height: var(--in-leading);
}
```

Share the declarations; do not let each component restate them differently. Textareas grow and are exempt from the equal-height test, but share border, padding and type.

### Entering and leaving the top layer

Applies to `.in-dialog` and `.in-popover`.

```css
:where(.in-dialog) {
  opacity: 0;
  translate: 0 var(--in-distance);
  transition:
    opacity var(--in-duration) var(--in-ease),
    translate var(--in-duration) var(--in-ease),
    display var(--in-duration) allow-discrete;
}
:where(.in-dialog[open]) {
  opacity: 1;
  translate: 0 0;
  @starting-style { opacity: 0; translate: 0 var(--in-distance); }
}
@supports (overlay: auto) {
  :where(.in-dialog) { transition-property: opacity, translate, display, overlay; }
}
@supports not (overlay: auto) {
  /* Without overlay the element leaves the top layer at once. Close instantly rather than glitch. */
  :where(.in-dialog:not([open])) { transition-duration: 0s; }
}
```

Entry works in every engine. Exit animates only where `overlay` exists (Chromium). WebKit and Firefox close at once.

For a popover use `:popover-open` in place of `[open]`. The backdrop is styled the same way through `::backdrop`.

### Anchoring a popover to its trigger

```css
:where(.in-popover) {
  position: fixed;
  inset: auto;
  margin: 0;
  position-area: block-end span-inline-end;
  position-try-fallbacks: flip-block, flip-inline;
  margin-block: var(--in-space);
}
```

This relies on the invoking button becoming the popover's implicit anchor. Place the popover directly after its trigger in the DOM: where the implicit anchor is missing, `position-area` has no effect and the popover falls back to its static position, which is then next to the trigger. It holds in Playwright's WebKit; real Safari has not been checked.

### Animating details

```css
:where(.in-details) { interpolate-size: allow-keywords; }
:where(.in-details)::details-content {
  block-size: 0;
  overflow: clip;
  opacity: 0;
  transition:
    block-size var(--in-duration) var(--in-ease),
    opacity var(--in-duration) var(--in-ease),
    content-visibility var(--in-duration) allow-discrete;
}
:where(.in-details[open])::details-content { block-size: auto; opacity: 1; }
```

Where `interpolate-size` is missing the height jumps and only the fade runs. Where `::details-content` is missing the rule is ignored and the element behaves natively.

### The customizable select

```css
@supports (appearance: base-select) {
  :where(.in-select),
  :where(.in-select)::picker(select) { appearance: base-select; }
}
```

Everything that styles the picker, options, `::checkmark` and `::picker-icon` goes inside that `@supports` block. Outside it, style only the closed control, so Firefox and older browsers get a tidy native select.

## What must be true of every component file

- Starts with the `@layer` order statement.
- One `@layer inert.components { … }` block, and an `@layer inert.context { … }` block if it adjusts another component.
- Imports nothing but recipe files.
- Passes the token test.
- Has a matching `html/<name>.html` fixture that shows every variant and state that can be shown statically.
- Has focus, disabled, hover and forced-colors handled, or says why not.
