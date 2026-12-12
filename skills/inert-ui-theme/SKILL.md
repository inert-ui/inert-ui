---
name: inert-ui-theme
description: Use when asked to style, theme or restyle inert-ui components, or to make them match a brand or a DESIGN.md. Produces one :root block of --in- variables and nothing else.
---

# Theming inert-ui

The whole look is 40 CSS variables. Hover and pressed shades, small and large sizes, paddings and gaps are derived from them. A theme is therefore **one `:root` block that sets variables and nothing else**. Do not write selectors for components.

## Steps

1. Read the package's `DESIGN.md`. It lists all 40 variables with their defaults, what each controls, and what is derived.
2. Read `themes/ledger.css` in the package: a complete worked example with a comment on every variable.
3. Read the user's `DESIGN.md` or brand notes. Map what it gives you onto the variables using the table below. Leave out any variable you have no reason to change.
4. Write the file. Give every colour a light and a dark value with `light-dark(light, dark)` unless the user wants one scheme only. Put a one-line comment above each variable saying what it controls.
5. Tell the user to load it after the library's stylesheet. No `!important` is needed.

## Mapping

| The design system says | Set |
|---|---|
| Brand or primary colour | `--in-accent`, and `--in-accent-fg` for text on it |
| Page background, card or surface background | `--in-bg`, `--in-surface` |
| Text colour, secondary text | `--in-fg`, `--in-fg-muted` |
| Border or divider colour | `--in-border` |
| Subtle background, hover background | `--in-fill` |
| Error, success, warning colours | `--in-danger`, `--in-success`, `--in-warning` |
| Focus colour | `--in-ring` |
| Font family | `--in-font` (the default inherits the page's) |
| Body, small and large text sizes | `--in-text`, `--in-text-sm`, `--in-text-lg` |
| Button and input height | `--in-control` |
| Compact or comfortable density | `--in-density` (below 1 is tighter) |
| Base spacing unit | `--in-space` |
| Corner radius | `--in-radius`, `--in-radius-lg` |
| The ground of popovers, menus, dialogs and toasts, when it differs from a card's | `--in-overlay` (optional: falls back to `--in-surface`) |
| A display face or a weight for titles | `--in-heading-font`, `--in-heading-weight` (optional) |
| An informational colour | `--in-info` (optional: falls back to `--in-accent`) |
| Border thickness | `--in-border-width` |
| Shadows or elevation | `--in-shadow-sm`, `--in-shadow`, `--in-shadow-lg` |
| Animation speed and easing | `--in-duration`, `--in-ease` |
| Bounce, or none | `--in-ease-spring` (set it to `var(--in-ease)` for none) |
| No movement at all | `--in-motion: 0` (optional: fades stay) |

## Rules

- **One block.** The only selector in the file is `:root`. To theme one region, use that region's selector instead and still set only variables.
- **Do not set derived values.** There is no hover colour to set: it is mixed from the base colours by `--in-hover-mix`.
- **Check contrast.** `--in-fg` on `--in-bg` and `--in-accent-fg` on `--in-accent` must reach 4.5:1 in both schemes.
- **One component differs?** Use its own variable, such as `--in-button-radius` or `--in-dialog-width`, in the same block.
- **Reduced motion is kept for you**, whatever motion variables you set: movement is turned off and fades stay.
- **An optional variable is not defined anywhere.** Set one only when the design system asks for it. The docs page "Styling" lists those that several components read.

## Example

```css
:root {
  /* The brand colour: primary buttons, ticked checkboxes, switches that are on. */
  --in-accent: light-dark(#0b5fff, #7aa7ff);
  /* Text and marks that sit on the accent. */
  --in-accent-fg: light-dark(#ffffff, #0a1a3a);
  /* The corners of controls. */
  --in-radius: 0.25rem;
  /* The height of every button, input and select. */
  --in-control: 2.5rem;
  /* The typeface of every component. */
  --in-font: "Inter", system-ui, sans-serif;
}
```
