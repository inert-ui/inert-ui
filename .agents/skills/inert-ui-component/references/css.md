# Rules for a component's CSS

`tests/unit/css.test.ts` enforces the first six on every file in `css/`. ESLint enforces the support rule: a stylesheet may use only what is Baseline, and anything narrower must be named in `eslint.config.ts` with what happens without it.

## The rules

1. The file starts with the layer statement:
   `@layer inert.tokens, inert.base, inert.recipes, inert.components, inert.context, inert.debug;`
2. Every rule sits in an inert layer. A component's own rules go in `inert.components`.
3. Every selector has zero specificity: wrap it in `:where(…)`. A pseudo-element may follow, as in `:where(.in-x)::before`.
4. No literal colour or length. Read a token, or derive from one with `calc()` and `color-mix()`. Units relative to the text (`em`, `lh`) are allowed. `tokens.css` is the only file with literals.
5. A file imports recipe files only (`control.css`, `mark.css`), never another component. This holds for a component built on another: `drawer.css` does not import `dialog.css`.
6. In `inert.components` a file styles only its own class and its parts (`in-dialog` owns `in-dialog-body`). A rule that reaches into another component goes in `@layer inert.context`.
7. A component token is read with a fallback at the point of use and never declared: `var(--in-button-radius, var(--in-radius))`.
8. Visible is the resting state. Write the closed or hidden look as a separate rule keyed on a state (`:not([open])`, `:not(:popover-open)`), so an engine that lacks the selector shows the element without animation.
9. No pseudo-class after a pseudo-element. Key the state on the host: `:where(.in-select:not(:open))::picker(select)`.
10. Every duration comes from `--in-duration`. Reduced motion is enforced on each `in-` element in `base.css`, so a theme cannot undo it.
11. Never set `display` on an element the browser hides when closed (a popover, a dialog) except under its open state.
12. In forced colours, anything drawn with a background needs system colours and `forced-color-adjust: none`.
13. Single-line controls take their box from the `control.css` recipe so they share one height. Ticked controls take theirs from `mark.css`.
14. A CSS counter counts only what is rendered. Where CSS must count hidden things (the multi-select's ticked options), hide the list with `visibility: hidden`, not `display: none`.
15. Direction: use logical properties, and `:dir(rtl)` where a side has to flip (the Drawer).
16. A variant never sets a token that is read with a fallback: a custom property is inherited, and the same component inside would be given it. Set the property itself, or a working value registered with `@property` and `inherits: false`, as `grid.css` does.
17. A font size comes from a token, also worked out with `calc()`. The lint refuses `em` and `%` for `font-size`.

18. What is pressed is as large as what it stands for. A control that stands for a whole row or card is pressed over all of it: the stretch is in `stretch.css` and `table.css`, and a new holder is added there, not given a click handler. Under a finger (`@media (pointer: coarse)`) nothing that is pressed answers over less than `--in-hit`: where it should not be drawn larger, a pseudo-element of the control takes the press around it.
19. Nothing that is stretched, or has such a pseudo-element, may be transformed while it is pressed. A `scale` makes the control the place its own pseudo-element is measured from.

## Tokens

There are exactly 40 system tokens (`--in-*` in `css/tokens.css`), and a test counts them. They are the whole theming surface, so 40 is a budget.

- Need a value that is not there? Derive it from a token.
- Cannot derive it? That is a question for the maintainer, not a new literal and not a 41st token.
- A hook for one component, such as `--in-drawer-width`, is a component token: read with a fallback, never declared, and not one of the 40.
- `DESIGN.md` lists every token; a test keeps it in step.

## A minimal file

`css/badge.css`, whole:

```css
@layer inert.tokens, inert.base, inert.recipes, inert.components, inert.context, inert.debug;

@layer inert.components {
  :where(.in-badge) {
    display: inline-flex;
    align-items: center;
    padding-inline: calc(var(--in-space) * 1.5);
    border: var(--in-border-width) solid var(--in-border);
    border-radius: var(--in-radius-lg);
    background-color: var(--in-fill);
    color: var(--in-fg);
    font-family: var(--in-font);
    font-size: var(--in-text-sm);
    font-weight: var(--in-weight-strong);
    line-height: var(--in-leading);
    white-space: nowrap;
  }
}
```

A variant and its hover state, from `css/button.css`. The hover colour is derived, not a second token:

```css
:where(.in-button[data-variant="danger"]) {
  border-color: transparent;
  background-color: var(--in-danger);
  color: var(--in-accent-fg);
}

:where(.in-button[data-variant="danger"]:hover:not(:disabled, [aria-disabled="true"])) {
  background-color: color-mix(in oklab, var(--in-danger), var(--in-fg) calc(var(--in-hover-mix) * 1.5));
}
```

## Mistakes this file's rules come from

- **Load order.** A recipe imported by two component files applied at its last position and undid a component. The `recipes` and `context` layers fix that. Never rely on source order between files; `?reverse` on a fixture page loads every file last first.
- **A component that overrides a recipe must restate the states it broke.** Switch set its own track colour and lost the checked colour.
- **`cursor: pointer` only where not disabled.** With zero specificity a later file undid the shared disabled rule.
- **A scroll container clips focus rings.** Give it block padding for the ring.
- **Lightning CSS** rejects a pseudo-class after `::picker(select)` and folds away the layer statement; the build writes the statement back.
- **A theme that sets `--in-duration`** must not bring motion back under reduced motion. That is why it is enforced per element.
