# DESIGN.md: the default design system

The source of truth is `css/tokens.css`; a test fails if this list and that file disagree on the names.

This file describes how inert-ui looks out of the box, in a form a person or an agent can read and rewrite. To restyle the library, change these 40 values and nothing else.

## The idea

Calm, with one colour. An indigo accent on neutrals that carry a trace of the same hue, a small radius and almost no shadow. It should look finished out of the box and take one line to make yours.

- **One accent, and it is indigo.** Primary buttons, ticked boxes, switches that are on and the focus ring share it. The secondary, outline and link buttons are worked out from it. Set `--in-accent` to a brand colour and all of them follow.
- **One height.** Buttons, inputs and selects share `--in-control`. They line up in a row at every size without anyone trying.
- **Derived, not listed.** Hover, pressed and disabled looks are computed from the base colours with `color-mix()` and two state tokens. There is no `--in-accent-hover` to keep in step.
- **Light and dark together.** Every colour holds both values through `light-dark()` and follows the page's `color-scheme`.

## How to restyle

```css
:root {
  --in-accent: light-dark(oklch(0.55 0.2 265), oklch(0.72 0.16 265));
  --in-radius: 0.125rem;
  --in-control: 2.5rem;
  --in-font: "Inter", system-ui, sans-serif;
}
```

Put it anywhere after the library's stylesheet, with any selector. The library's rules have zero specificity and sit in cascade layers, so yours win without `!important`.

## Colour (13)

| Token | Light | Dark | Why |
|---|---|---|---|
| `--in-bg` | `oklch(0.995 0.003 275)` | `oklch(0.17 0.012 275)` | The page. Almost white, and a dark that is not black so shadows still read. Both lean a little towards the accent. |
| `--in-surface` | `oklch(1 0 0)` | `oklch(0.21 0.014 275)` | Controls, pickers, dialogs. White in light; one step up from the page in dark, where lift is shown by lightness. |
| `--in-fg` | `oklch(0.22 0.02 275)` | `oklch(0.96 0.005 275)` | Text. Slightly off the extremes to soften contrast without losing it. |
| `--in-fg-muted` | `oklch(0.5 0.02 275)` | `oklch(0.72 0.015 275)` | Hints, placeholders, secondary text. Stays above 4.5:1 on the page. |
| `--in-border` | `oklch(0.91 0.008 275)` | `oklch(0.31 0.015 275)` | Every hairline. Light enough to recede. |
| `--in-fill` | `oklch(0.965 0.006 275)` | `oklch(0.26 0.015 275)` | Hovered rows, badges, quiet backgrounds. |
| `--in-accent` | `oklch(0.52 0.2 275)` | `oklch(0.74 0.14 275)` | Filled controls, checked states, and the text of secondary, outline and link buttons. An indigo. |
| `--in-accent-fg` | `oklch(0.99 0 0)` | `oklch(0.19 0.012 275)` | Text on the accent and on danger. |
| `--in-danger` | `oklch(0.55 0.2 25)` | `oklch(0.7 0.17 25)` | Errors and destructive actions. A clear red, readable as text on the page. |
| `--in-success` | `oklch(0.55 0.15 155)` | `oklch(0.72 0.16 155)` | Confirmation. |
| `--in-warning` | `oklch(0.78 0.16 75)` | `oklch(0.82 0.15 80)` | Caution. |
| `--in-ring` | `oklch(0.6 0.19 275)` | `oklch(0.76 0.13 275)` | Keyboard focus. The accent's hue, a step lighter. |
| `--in-backdrop` | `oklch(0.2 0.03 275 / 0.45)` | same | The dark veil behind a modal dialog. |

## Type (7)

| Token | Value | Why |
|---|---|---|
| `--in-font` | `inherit` | The library uses the page's typeface. It never loads or names a font. |
| `--in-font-mono` | `ui-monospace, "SF Mono", Menlo, Consolas, monospace` | Code and keys. System faces only. |
| `--in-text-sm` | `0.8125rem` | Small controls, hints, badges. |
| `--in-text` | `0.875rem` | Controls and body text inside components. |
| `--in-text-lg` | `1rem` | Large controls and titles. |
| `--in-leading` | `1.5` | Line height for anything that wraps. |
| `--in-weight-strong` | `500` | Buttons, labels, the chosen option. Medium, not bold. |

## Size (6)

| Token | Value | Why |
|---|---|---|
| `--in-space` | `0.25rem` | The unit. All padding and gaps are multiples of it. |
| `--in-control` | `2.25rem` | The height of a button, input or select. Small is 0.8 of it, large 1.2. |
| `--in-density` | `1` | Multiplies inline padding. Below 1 for dense tools, above for roomy pages. |
| `--in-icon` | `1rem` | Icons and marks inside controls. |
| `--in-measure` | `32rem` | Default width of a dialog and the longest comfortable line. |
| `--in-hit` | `2.75rem` | Smallest touch target. Controls grow to it on coarse pointers. |

## Shape (5)

| Token | Value | Why |
|---|---|---|
| `--in-radius` | `0.5rem` | Controls. Inner parts subtract from it so nested corners stay concentric. |
| `--in-radius-lg` | `0.75rem` | Dialogs, cards, pickers. |
| `--in-border-width` | `1px` | Every border. |
| `--in-ring-width` | `2px` | Focus ring. |
| `--in-ring-offset` | `2px` | Gap between a control and its ring, so the ring reads on any fill. |

## Depth (3)

Each shadow is a few soft layers: one close and sharp, the rest wide and faint. The values are in `css/tokens.css`.

| Token | Value | Why |
|---|---|---|
| `--in-shadow-sm` | two layers, 1 to 3px | Buttons and cards. Barely there. |
| `--in-shadow` | three layers, up to 28px | Pickers, popovers and toasts. |
| `--in-shadow-lg` | three layers, up to 72px | Dialogs. |

## Motion (4)

Two kinds of change. An effect, a change of colour or opacity, eases: it arrives in `--in-duration` and leaves in two and a half times it, so a hover is quick to answer and slow to let go. Movement, a change of place, size or shape, lands on a spring. Small surfaces open in `--in-duration`, a dialog a little slower, a drawer in the slow time, and each leaves faster than it came. Only named properties move, never `all`. The numbers are Material 3 Expressive's, as its motion spec writes them for the web.

| Token | Value | Why |
|---|---|---|
| `--in-duration` | `150ms` | How long a state takes to arrive: a hover, a press, a popover opening. |
| `--in-ease` | `cubic-bezier(0.31, 0.94, 0.34, 1)` | Fast at the start, a soft landing, never past its mark. Every fade and every surface. Material's fast effects spring. |
| `--in-ease-spring` | `cubic-bezier(0.42, 1.67, 0.21, 0.9)` | Passes its mark by about 9% and comes back. For what moves: the switch thumb, the tick, the line under a tab, a toast, a pill, a pressed button. Material's fast spatial spring. Set it to `var(--in-ease)` for no bounce. |
| `--in-distance` | `0.5rem` | How far a surface travels as it appears. |

## State (2)

| Token | Value | Why |
|---|---|---|
| `--in-disabled-opacity` | `0.5` | Disabled controls. |
| `--in-hover-mix` | `8%` | How much text colour is mixed into a surface on hover. Pressed is twice this. |

## Derived styles

Everything not in the tables above is worked out from them in CSS. Nothing here is a variable you set; change the tokens and these follow.

| What you see | Worked out from |
|---|---|
| Hover on a button, a menu row, a table row | The surface with `--in-fg` mixed in by `--in-hover-mix` |
| Pressed | The same mix, twice as strong |
| Hover and pressed on a primary or danger button | `--in-accent` or `--in-danger` with the text colour mixed in |
| A secondary button | `--in-accent` mixed into the surface, with the accent as its text |
| An outline button, a link button | The accent as border and text, or as underlined text alone |
| The blurred backdrop | `--in-bg` at half strength over the page, blurred by twice `--in-space` (or `--in-backdrop-blur`) |
| The slow time | `--in-duration` times 2.5 (or `--in-duration-slow`) |
| A pressed control | Shrinks by 3% (or `--in-press`) and comes back in the slow time |
| The tone of an Alert or a Toast | Its status colour, as a soft disc with a drawn mark, a faint tint and a border a shade toward it |
| The ground of a Dialog's footer | `--in-fill` mixed half into the surface (or `--in-dialog-footer-bg`) |
| The five sizes of a control | `--in-control` times 0.65, 0.8, 1, 1.2 and 1.45, with text worked out from `--in-text-sm` and `--in-text-lg` |
| Padding inside controls, gaps between parts | Multiples of `--in-space`, scaled by `--in-density` |
| The size of a checkbox, a radio and a switch | `--in-icon` |
| The tick, the radio dot, the chevrons, the sort arrows | Drawn in CSS from borders in the current text colour |
| Corners of inner parts, such as a menu row | `--in-radius` less the padding around them, so nested corners stay concentric |
| The border of a checkbox or radio | `--in-border` with `--in-fg` mixed in, to stand out more than a hairline |
| A selected table row | `--in-accent` mixed into transparent |
| Disabled | `--in-disabled-opacity` |
| Focus ring | `--in-ring`, `--in-ring-width`, `--in-ring-offset`, on keyboard focus only |
| Dark mode | The second value of every colour token, following the page's `color-scheme` |
| Reduced motion | Movement is turned off and fades are kept: `--in-motion` is `0` on every component, whatever a theme sets |

## Optional tokens

On top of the 40, a component may read a token that is not defined anywhere, with its fallback written where it is read: `var(--in-overlay, var(--in-surface))`. Set one and it is used. Leave it and the fallback is. So the 40 stay the whole list you have to know, and there is a finer one for when a design system needs it.

There are two kinds:

- **Role tokens** are read by several components. `--in-overlay` is the ground of everything that floats (popover, menu, dialog, toast) and falls back to `--in-surface`. `--in-input-border` falls back to `--in-border`, `--in-info` to `--in-accent`, `--in-heading-font` to `--in-font`. `--in-duration-slow`, `--in-press`, `--in-press-shape`, `--in-motion` and `--in-backdrop-blur` tune motion and depth.
- **Component tokens** belong to one component: `--in-button-radius`, `--in-dialog-footer-bg`, `--in-tabs-indicator`.

`docs/tokens.md` lists every one with what it falls back to and which stylesheet reads it. It is written from the CSS by `pnpm tokens`, and a test fails when the two disagree.
