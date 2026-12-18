# Styling

## The promise

The library ships with its own default design system. A team matches theirs by overriding about 40 CSS variables, not by restyling components one by one.

What makes that true: a component never holds a raw colour or size. Every value is a token or computed from tokens. A build test fails if a component CSS file contains a literal colour or length.

The default look is deliberately generic, in the way shadcn's is. It is a starting point to be restyled, not a brand.

## The 40 system tokens

All are written `--in-<name>`.

| Group | Tokens | Count |
|---|---|---|
| Colour | bg, surface, fg, fg-muted, border, fill, accent, accent-fg, danger, success, warning, ring, backdrop | 13 |
| Type | font, font-mono, text-sm, text, text-lg, leading, weight-strong | 7 |
| Size | space, control, density, icon, measure, hit | 6 |
| Shape | radius, radius-lg, border-width, ring-width, ring-offset | 5 |
| Depth | shadow-sm, shadow, shadow-lg | 3 |
| Motion | duration, ease, ease-spring, distance | 4 |
| State | disabled-opacity, hover-mix | 2 |

Derived, not tokens: hover and pressed shades (`color-mix()`), small and large control sizes (from `control`), all paddings and gaps (`space` × `density`). Each colour token holds both schemes through `light-dark()`, so the 40 cover dark mode. Components follow the page's `color-scheme`; the library does not set it.

40 is a budget. Adding a token means arguing that it earns its place.

## Three levels of effort

1. **The 40 tokens.** Usually aliases to what a team already has: `--in-accent: var(--brand-600)`.
2. **Optional tokens**, read with a fallback where they are used and declared nowhere. They cost nothing until someone sets one.
   - A **role token** is read by several components: `--in-overlay` is the ground of everything that floats and falls back to `--in-surface`; `--in-info` falls back to `--in-accent`; `--in-heading-font` to `--in-font`.
   - A **component token** belongs to one: `border-radius: var(--in-button-radius, var(--in-radius))`. This covers "pill buttons, square inputs".
3. **Plain CSS** for structural differences, such as underline-only inputs. It always wins, because the library sits in a cascade layer with zero-specificity selectors. The docs say to prefer a variable where one fits: a value derived from the tokens changes with them, and a rule of your own stays as written.

Structure is not a variable. The docs must say so plainly.

`docs/tokens.md` lists every optional token, with its fallback and the stylesheets that read it. `pnpm tokens` writes it from the CSS, and a test fails when the two disagree or when one token has two fallbacks.

Nothing is worked out ahead on `:root`: a fallback is resolved on the element that reads it. So any element can restyle what is inside it by setting tokens, and `color-scheme` on an element flips its `light-dark()` values.

A variant never sets one of these tokens. `inGap="xl"` on a Stack sets the gap itself, and a Grid keeps what it was told in working values that are registered as not inherited. Otherwise a Stack inside that Stack, or a Grid inside that Grid, would be given the same.

`--in-gap` is the gap of every Grid and Stack. In React and Solid the library's variables are typed in `style`, so `style={{ "--in-gap": "1.5rem" }}` needs no cast.

## Motion

Two kinds of change, two speeds, one dial. The kinds and the numbers are Material 3 Expressive's, as its motion spec writes them for the web.

- An effect is a change of colour or opacity. It runs on `--in-ease`, which is fast at the start, lands softly and never passes its mark.
- Movement is a change of place, size or shape. It runs on `--in-ease-spring`, which passes its mark by about 9% and comes back. A dialog, a drawer and a sheet are the exception: a large surface that passed the edge of the screen would show a gap, so they ease.
- A state arrives in `--in-duration` and leaves in `--in-duration-slow`, 2.5 times as long by default. The short time is written on the state's rule and the long one on the resting rule.
- A popover opens in `--in-duration`, a dialog in 1.5 times it, a drawer in the slow time. Each leaves faster than it came.
- A transition names its properties, and gives each its curve: `translate`, `scale`, `rotate` and `border-radius` the spring, colours and `opacity` the ease.
- `--in-motion` multiplies every distance and every moving duration. Reduced motion sets it to `0` on each component: movement is off, fades stay.

## One height for controls

Buttons, inputs, selects and combobox triggers share one height.

- `--in-control` sets the minimum block size of every single-line control. It is a minimum, so wrapped content can still grow.
- Padding derives from the spacing token. The border sits inside the box.
- `inSize` / `data-size` values `xs`, `sm`, `lg` and `xl` scale the same token. On a touch screen none is shorter than `--in-hit`.
- Font size is its own token.
- A test renders the controls side by side in each engine and fails if their heights differ.

## Theming for agents

The styling must be easy for an agent to consume from one file.

- The package ships its own `DESIGN.md` describing the default design system: the tokens and the reasoning behind them.
- A `theme` skill tells an agent how to turn any DESIGN.md into the token overrides, with the mapping table.
- The developer drops a DESIGN.md into the project, says "theme inert-ui from this", and gets about 40 lines of CSS.

The human path is the same variables, edited by hand.

Note on formats: Google Labs' DESIGN.md spec (alpha as of Nov 2026) has token groups for colours, typography, rounded and spacing, and none for shadows, motion, borders or density. A DESIGN.md in that shape fills roughly 25 of the 40 tokens; the rest keep the defaults. The `theme` skill should not depend on one schema, since many DESIGN.md files are prose.

## On the overview page

The full variable list is the third visible strength, after "works with no JavaScript" and "one typed import".

## The proof

`themes/ledger.css` is one `:root` block that sets 29 of the 40 tokens and nothing else: no selectors, no component rules. Each token in it has a comment saying what it controls, so the file can be read and copied without the docs open; a test requires that of every theme. Loaded after the library it turns the neutral default into a dense, square, paper-and-ink look in a monospace face. A unit test holds the file to `:root` and known tokens only, and browser tests check that controls still share one height under it. See it with `pnpm dev` and `?theme=ledger` on any fixture, or the link in the page header.

