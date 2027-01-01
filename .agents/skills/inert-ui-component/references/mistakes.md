# Mistakes made once

Each of these cost a red build or a wrong component. Read before you repeat one.

## CSS

- **Load order.** A recipe imported by two component files applied at its last position and undid a component. Never rely on source order between files. Check with `?reverse`.
- **A component overriding a recipe must restate the states it broke.** Switch set its own track colour and lost the checked colour.
- **`cursor: pointer` only where not disabled.** A later file undid the shared disabled rule.
- **A scroll container clips focus rings.** Give it block padding for the ring.
- **A part named too generally.** `.in-options` failed the ownership test; a part carries its component's name, `.in-multiselect-options`.
- **Rules that touch another component's class** (`.in-checkbox` or `.in-popover` from the multi-select) failed in the components layer. They belong in `inert.context`.
- **A CSS counter counts only what is rendered.** The multi-select's closed list is hidden with `visibility`, not `display`.
- **A theme setting `--in-duration`** brought motion back under reduced motion.
- **`animation` with `animation-timeline` after it.** Lightning CSS folds the timeline into the shorthand, which no browser reads, so the built stylesheet lost a scroll-driven animation that the source had. Write the longhands: `animation-name`, `animation-timing-function`, `animation-fill-mode`, then `animation-timeline`. The browser tests run on the built file for this reason.
- **A hidden radio or checkbox of no size.** A tab's radio that was `inline-size: 0` could not be clicked by a test or found by a finger on a screen reader. It covers its label instead, at `opacity: 0`.
- **A percentage height inside a `<meter>`.** Chrome drew the value at half height. The track is given the meter's height again.
- **A variant that set a token.** `data-gap="xl"` on a Stack set `--in-stack-gap`, and every Stack inside inherited it. A variant sets the property, or a working value registered as not inherited.
- **A grid whose columns come from its width, in a flex row.** There it is as wide as what it holds, which is one column. The docs page showed the Grid that way. It has `inline-size: 100%`.
- **A flex row that cannot shrink, in a grid.** A Navbar's buttons made it as wide as all of them, and the grid column it sat in grew past the screen with the whole page in it. The bar has `min-inline-size: 0` and scrolls itself.
- **Two rules of an app's own stylesheet in the wrong order.** A rule that hid something on a phone came after the media query that showed it on a desk, and won. Write the narrow case inside its own media query.
- **`var()` with a fallback as a whole colour stop, beside a second image.** `css/no-invalid-properties` cannot read it. A working value registered with `@property` needs no fallback.
- **A control that gives when it is pressed, stretched over its row.** The `scale` made the checkbox what its own `::after` was measured from: between the press and the release the stretch was as small as the box, the release landed on a cell, and nothing was ticked. A stretched control has `scale: none`.
- **Raising every link over a stretched control with `z-index`.** It undid a ButtonGroup's own order. The control goes under the row's content instead, and the content lets a press through with `pointer-events: none`.
- **`position: relative` on a `<tr>`, before Safari 27.** The row was not what an absolutely positioned box in it was measured from. `css/table.css` has the query that tells, and what is done where it fails.
- **A default attribute that is a number.** `tabindex="0"` in a description was a type error in React and Svelte. `NUMERIC` in `describe.ts` names the ones a template writes as numbers.

## Generator and frameworks

- **A walk over children must keep a single child single**, or a Field inside a Dialog receives an array.
- **Do not change a shared reader for one component.** Changing what `value` hands back for the multi-select changed Input and Textarea too, and was reverted.
- **Do not count who took a context value.** In Svelte a new component mounts before the old one is destroyed, so "the first one takes it" left a swapped trigger unwired. Offer and take, with no bookkeeping.
- **Calling a component as a function in a test** breaks once it returns other components. Render it.
- **A test that lists files in `dist/`** must filter to the described components, or a helper such as `Trigger.svelte` trips it.
- **A tool that copies only the files a server imports** never saw the file Node resolves a stylesheet to. Nitro, which builds a Nuxt server, read `#css/*` as a bundler does, and every page answered 500. The Vue entry imports `no-css.js` by name.
- **A scratch app outside the workspace kept the old build.** npm installed the tarball it had cached under the same version, so a fix looked as if it had failed. There, unpack the new tarball over `node_modules/inert-ui` by hand. The apps in `tests/apps` are packed afresh by `node scripts/apps.ts`.
- **Code kept inside a template string** is not type-checked, linted or formatted. Make it a file in `generator/runtime/`.
- **Two shipped files that differ only in case** (`calendar.js` and `Calendar.js`) cannot both exist on macOS and Windows. A test fails them.
- **A file the linter cannot resolve.** A SvelteKit app's `tsconfig` exists only after its own sync, so ESLint skips that app and `svelte-check` covers it.

## Tests and engines

- **Engines differ in native behaviour.** Test what all engines share.
- **The debug stylesheet's first run found the fixtures wrong:** options with no value. Run `?debug` on every new fixture.
- **A chain of commands that does not stop** pushed a commit with a formatting failure. Gate the push on `pnpm check`.
- **A width in a variable was put in a query.** No media query and no container size query reads `var()`. The width of a phone is compared once, in `base.css`, and a component asks `@container style(--in-narrow: 1px)`. Do not write a width of your own for "a phone".
- **`@keyframes` that set a registered variable were moved above the rule that reads it,** and `css/no-invalid-properties` then put the keyframe's value in place of the `var()` and refused the line. Keep such keyframes after the rules that use them, and keep `@property` and `@keyframes` out of an `@container` block.

## Judgement

- **Adding a small script to make something nicer.** No. The markup has to work without it.
- **Adding `role="menu"`, `role="tablist"` and friends.** Only if the browser supplies the full keyboard model without script.
- **A friendly unprefixed prop name.** The naming test fails it, and it hides what is native.
- **A new token.** 40 is a budget. Ask.
- **A polyfill for what Safari lacks.** No. Make it an enhancement with a fallback and record it in `docs/platform.md`.
- **Tailwind, Sass or CSS-in-JS.** No. Plain CSS with nesting, layers and `:where()`.
- **Reopening a recorded decision in code.** Raise it in an issue instead.
