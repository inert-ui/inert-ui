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
| Depth | shadow-sm, shadow, shadow-lg, backdrop-blur | 4 |
| Motion | duration, ease, distance | 3 |
| State | disabled-opacity, hover-mix | 2 |

Derived, not tokens: hover and pressed shades (`color-mix()`), small and large control sizes (from `control`), all paddings and gaps (`space` × `density`). Each colour token holds both schemes through `light-dark()`, so the 40 cover dark mode. Components follow the page's `color-scheme`; the library does not set it.

40 is a budget. Adding a token means arguing that it earns its place.

## Three levels of effort

1. **The 40 tokens.** Usually aliases to what a team already has: `--in-accent: var(--brand-600)`.
2. **Optional component tokens**, read with a fallback where they are used: `border-radius: var(--in-button-radius, var(--in-radius))`. They cost nothing until someone sets one. This covers "pill buttons, square inputs".
3. **Plain CSS** for structural differences, such as underline-only inputs. It always wins, because the library sits in a cascade layer with zero-specificity selectors.

Structure is not a variable. The docs must say so plainly.

## One height for controls

Buttons, inputs, selects and combobox triggers share one height.

- `--in-control` sets the minimum block size of every single-line control. It is a minimum, so wrapped content can still grow.
- Padding derives from the spacing token. The border sits inside the box.
- `inSize` / `data-size` values `sm` and `lg` scale the same token.
- Font size is its own token.
- A test renders the controls side by side in each engine and fails if their heights differ.

## Theming for agents

The styling must be as easy for an agent to consume as a DESIGN.md from getdesign.md is.

- The package ships its own `DESIGN.md` describing the default design system: the tokens and the reasoning behind them.
- A `theme` skill tells an agent how to turn any DESIGN.md into the token overrides, with the mapping table.
- The developer drops a DESIGN.md into the project, says "theme inert-ui from this", and gets about 40 lines of CSS.

The human path is the same variables, edited by hand.

Note on formats: Google Labs' DESIGN.md spec (alpha as of Nov 2026) has token groups for colours, typography, rounded and spacing, and none for shadows, motion, borders or density. A DESIGN.md in that shape fills roughly 25 of the 40 tokens; the rest keep the defaults. The `theme` skill should not depend on one schema, since many DESIGN.md files are prose.

## On the overview page

The full variable list is the third visible strength, after "works with no JavaScript" and "one typed import".

## The proof

`themes/ledger.css` is one `:root` block that sets 29 of the 40 tokens and nothing else: no selectors, no component rules. Each token in it has a comment saying what it controls, so the file can be read and copied without the docs open; a test requires that of every theme. Loaded after the library it turns the neutral default into a dense, square, paper-and-ink look in a monospace face. A unit test holds the file to `:root` and known tokens only, and browser tests check that controls still share one height under it. See it with `pnpm dev` and `?theme=ledger` on any fixture, or the link in the page header.

