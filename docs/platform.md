# Platform support

Facts last checked: **25–26 Nov 2026**; what a pressed row and a table of cards rest on, 18 Dec 2026; the switch row and the note on anchoring, 28 Nov 2026; what is behind `inOpen`, 7 Dec 2026; what 0.1.1 rests on, 12 Dec 2026; the layout primitives, 13 Dec 2026; Ambient and Halo, 14 Dec 2026; anchored transitions in Firefox, 15 Dec 2026; `closedby`, `popover="hint"`, typed `attr()`, `if()` and the note on anchoring, 17 Dec 2026; typed `attr()` again, and what the linter parses of it, 2 Jan 2027. Browser support moves; re-check before relying on any row, and update the date.

## The support rule

- **Supported** means Baseline in current Chrome and Safari. Firefox is optional.
- A feature that meets the rule can carry a component of its own.
- A feature that does not is an **enhancement** on an existing component, with a working fallback.
- Browser floor: Chrome 135, Safari 26.2, Firefox 147. Below it, a modal dialog cannot be opened declaratively and nothing is anchored.
- "Supported" is about current browsers and the floor is about old ones. A feature can be supported and newer than the floor: `closedby` is, from Safari 27.3. It may be used when the page still works in a browser that is above the floor and does not have it.

The rule is enforced by lint. `css/use-baseline` in `eslint.config.ts` fails a stylesheet that uses anything that is not Baseline, by the data in `@eslint/css` (which comes from web-features). An enhancement has to be named in the `enhancements` list there. On 27 Nov 2026 that list is: `interpolate-size`, `user-select`, `overscroll-behavior` and its inline form, `resize`, `forced-color-adjust`, and the selectors `::picker()`, `::picker-icon` and `::checkmark`. The linter's data and the table below can disagree; when they do, check which is out of date.

## Features

| Feature | Replaces | Chrome | Safari | Firefox | Status |
|---|---|---|---|---|---|
| `<dialog>`, `::backdrop` | Modal, focus trap, Esc | Yes | Yes | Yes | Supported |
| `popover` attribute | Top-layer panels, light dismiss | Yes | Yes | Yes | Supported |
| `command` / `commandfor` | Click handlers that open and close | 135 | 26.2 | 144 | Supported |
| CSS anchor positioning | Floating UI, Popper | 125 | 26 | 147 | Supported |
| Invoker as implicit anchor | Per-instance `anchor-name` | 133 | Yes in Playwright's WebKit 27.2; real Safari not checked | Yes | Supported |
| `<details name>` | Exclusive accordion | Yes | Yes | Yes | Supported |
| `@starting-style` entry transitions | Enter animation | Yes | Yes | Yes | Supported |
| `overlay` exit transitions | Exit animation | 117 | No | No | Enhancement |
| `field-sizing: content` | Auto-growing textarea | Yes | Yes | 152 | Supported |
| `appearance: base-select`, dropdown | Custom select | 135 | 27 | Behind a preference | Supported |
| `appearance: base-select`, listbox | Custom listbox | 145 | No | No | Enhancement |
| `<input type="checkbox" switch>` | `role="switch"` | No | 17.4 | No | Enhancement |
| `<dialog closedby>` | Click outside to close | 134 | 27.3 | 141 | Supported. Below Safari 27.3, Esc and the buttons |
| `popover="hint"` | Tooltip stacking | 151 | 27.3 | 153 | Supported, and not used: see below |
| Typed `attr()`: `attr(x type(<integer>))` | Any count in a Grid's `data-cols` | 133 | 27.3 | 155 | Supported. Below Safari 27.3, the counts `1` to `6` and `--in-grid-cols`: see below |
| `if()` | A selector for each variant | 137 | 27.3 | No | Supported, and not used: see below |
| `interestfor` | Hover and focus triggers | 142 | No | No | Enhancement |
| `focusgroup` | Roving tabindex, arrow keys | 150 | No | No | Enhancement |
| `::scroll-button`, `::scroll-marker` | Carousel arrows and dots | 135 | No | No | Enhancement |
| `interpolate-size` | Animate to `height: auto` | 129 | No | No | Enhancement |
| Scroll-driven animations | Scroll shadows, progress | Yes | 26 | Partial | Supported |
| `<menubar>`, `<menulist>`, `<menuitem>` | Real menus | Prototype | No | No | Watch |
| `appearance: base` for other controls | Checkbox, radio, range styling | Prototype | No | No | Watch |

The base of the library (dialog, popover, commands, anchoring, details) is Baseline. That was not true a year ago and is the reason this project is viable now.

The row above and the Firefox floor of 147 are right, and so is "Firefox 162": they count different things. web-features, read on 17 Dec 2026, gives two dates for `anchor-positioning`. Most of it, with `anchor-name`, `anchor()` and `position-try`, has been Baseline since 13 Jan 2026: Chrome 125, Safari 26, Firefox 147. MDN's compat data gives the same three versions for `anchor-name` and `anchor-scope`. That is all the library uses. The feature as a whole, with its last parts, has been Baseline since 8 Dec 2026: Chrome 157, Safari 27, Firefox 162. The note that stood here from 28 Nov 2026 called it "limited availability … not Firefox", which was the whole feature before Firefox 162. The library's own tests anchor in Chromium and Firefox; WebKit is checked in CI. In a browser without anchoring, a Popover or Tooltip opens in the middle of the screen.

## What Safari 27.3 brought

Safari 27.3 shipped on 14 Dec 2026 (WebKit, "WebKit Features for Safari 27.3", which names all four). The versions are from MDN's browser-compat-data. Both were read on **17 Dec 2026**, and the data again on 2 Jan 2027 for typed `attr()` (8.1.14, the same). Nothing here was tried in Safari. On 17 Dec 2026 Playwright's WebKit in CI was 27.2, and no test of ours had run any of it in WebKit. On 2 Jan 2027 that same WebKit reads typed `attr()`: it is ahead of Safari 27.2 there, and is no stand-in for a Safari below 27.3.

Each of the four now meets the support rule. The floor is still Safari 26.2, so what matters is what a browser between the floor and 27.3 does.

| Feature | Below Safari 27.3 | So |
|---|---|---|
| `<dialog closedby>` | The attribute is ignored. Esc and the buttons close the dialog | A Dialog and a Drawer print `closedby="any"`, and a ConfirmDialog `closedby="closerequest"`, since 17 Dec 2026 |
| `popover="hint"` | The value is not known, and the popover is a manual one: Esc and a click outside do not close it. CSS cannot give a fallback. The same in Firefox below 153 | A Tooltip and a HoverCard stay `popover` (auto) until the floor is Safari 27.3 and Firefox 153 |
| Typed `attr()` | The declaration is dropped, or in a custom property is invalid when it is used | A Grid reads `data-cols` with it since 2 Jan 2027, in a custom property and with no `@supports`. `--in-grid-read` is registered as a whole number that starts at 0. A browser that cannot read the attribute has a value there that is no whole number, so it has 0, and the count is then one of the six selectors or `--in-grid-cols`, as before. Why not `@supports`: the parser of the linter still refuses `type(<integer>)` in a property and in an `@supports` condition (`@eslint/css` 2.0.1 with `@eslint/css-tree` 4.1.4, and 4.1.5, the newest: tried 2 Jan 2027). In a custom property it parses. Tried on 2 Jan 2027: the count is read in Chromium 159, Firefox 159 and Playwright's WebKit 27.2. Those are the three engines of CI, so the test for an engine that cannot read it is skipped in all three, and one more test makes the fallback happen in each. The fallback itself was seen in Playwright's WebKit 26.0 and in Firefox 141, both from Playwright 1.55: `data-cols="3"` is 3 columns, and `data-cols="8"` is 12, or what `--in-grid-cols` says. Not tried in Safari |
| `if()` | The whole declaration is dropped | Not usable without a second declaration for every one it replaces, which saves nothing. Wait for the floor |

The scout's own data, web-features, did not have Safari 27.3 on 17 Dec 2026. Until it does, a report will say of these four rows in `scripts/scout-watch.ts` that the data does not show them in both browsers. That is the data being late. Leave the rows as they are.

`sibling-count()` (Chrome 138, Safari 26.2, Firefox 154) does not replace the multi-select's counter. It counts every sibling, ticked or not, and `content` cannot print a number without a counter.

## What 0.1.1 rests on

Read on MDN's Baseline banners on **12 Dec 2026**. "Baseline" there counts Chrome, Edge, Firefox and Safari.

| Feature | Used for | MDN says | Without it |
|---|---|---|---|
| Anchor positioning: `anchor-name`, `anchor()`, `anchor-scope`, `position-try-fallbacks` | The gliding line of Tabs and thumb of Segmented | Baseline since January 2026 | Each option draws its own line or thumb, and they slide from one to the next |
| `linear()` easing | `--in-ease-spring`, until 18 Dec 2026. It is a `cubic-bezier()` since | Baseline since December 2023 | n/a |
| Scroll-driven animation: `animation-timeline` | The fading edges of a ScrollArea | Baseline since October 2026 | Sharp edges |
| `@property` | The two lengths that animation moves | Baseline since July 2024 | The edges do not fade |
| `scrollbar-color`, `scrollbar-width` | A ScrollArea's scrollbar | Baseline since December 2025 | The browser's own scrollbar |
| `@starting-style`, and `display` in a transition | A Toast and a TabPanel arriving | Baseline since August 2024 | They appear at once |
| `<meter>` | Meter | Baseline since 2017 | n/a |
| `command` and `commandfor`, with a command that starts with `--` | The optional script | In the floor: Chrome 135, Safari 26.2, Firefox 144 | The buttons do nothing |
| `overlay`, `interpolate-size`, `::scroll-button`, `::scroll-marker`, `corner-shape` | Not relied on | Limited availability | |
| Cross-document view transitions (`@view-transition`) | Not used yet | Baseline since December 2026 | |

`css/use-baseline` did not know `animation-range` as Baseline on this date, so it is named in `eslint.config.ts` as an enhancement, with what happens without it.

Tried on 12 Dec 2026 in Chrome for Testing 158, on the fixtures. WebKit and Firefox run the same tests in CI and had not when this was written.

- A `<dialog open>` the server printed is shown without script, is not modal, and does not take focus. A button in a `<form method="dialog">` inside it closes it, with scripting disabled.
- An element anchored to the picked option moves when another is picked, and its `inset` properties are transitioned on the way: read half way, they are between the two. Firefox does not do this: on 15 Dec 2026 Firefox 162 placed the element and started no transition (Mozilla's bug 1924226, open). `@supports` cannot tell, so Tabs and Segmented leave Firefox out by `-moz-appearance`, and there each option slides a line or a thumb of its own.
- A mask whose stops are two registered custom properties, moved by two animations on `scroll(self block)`, fades the top edge after the first stretch of scrolling and the bottom edge until the last. A box with nothing to scroll starts neither.
- A `display` written in a keyframe with `forwards` takes a toast out of the layout when its clock ends, and `animation-play-state: paused` on `:hover` and `:focus-within` stops the clock.
- A button with `commandfor` and `command="--in-…"` fires a `command` event on the element it points at, with `event.command` and `event.source`. The event does not bubble: one listener on the document hears it on the way down.
- With scripting on, `showPopover()` and `hidePopover()` called after hydration open and close a popover from React 19, Solid 2, Svelte 5 and Vue 3.5 (1 Jan 2027, in Chromium, Playwright's WebKit and Firefox), and its `toggle` event reports each change.
- Chrome draws a `<meter>`'s value at half height when its track is `block-size: 100%`. The track is given the meter's height again.

## What the layout primitives and the components of 13 Dec rest on

Checked on **13 Dec 2026**.

| Feature | Used for | Checked how | Without it |
|---|---|---|---|
| `@media (scripting)` | A NumberField does not show its step buttons where scripting is off | MDN: Baseline since December 2023 | The buttons are shown, and do nothing without the script |
| `@property`, not inherited | What a Grid is told is not handed down to a Grid inside it. The working lengths of an OtpField | Baseline since July 2024 (above) | A Grid inside a Grid with `data-cols`, `data-min` or `data-gap` takes the outer one's |
| Subgrid, `:has()`, `aspect-ratio`, scroll snap, the `lh` unit, `backdrop-filter`, `::file-selector-button`, `mask-image`, `text-wrap: balance`, `fit-content()` | DescriptionList, Steps, AspectRatio, Carousel, Timeline, Navbar, FileInput, Rating, Prose | `css/use-baseline`, set to "newly available", accepts each | |
| `::scroll-button()`, `::scroll-marker` | Not used. A Carousel has no buttons or dots | Limited availability (above) | |

Tried on 13 Dec 2026 in Chrome for Testing 158, on the fixtures. WebKit and Firefox run the same tests in CI.

- With scripting disabled, `(scripting: none)` matches and a NumberField's buttons are not shown.
- A scroll container with mandatory scroll snap that has focus moves one slide for one press of an arrow key.
- A range input whose track has a mask is still drawn by its thumb: the thumb's border image paints the filled colour to its left and the empty one to its right, through the mask.
- `text-align: center` does not centre what is inside a file input, so a dropzone's button is at the start.
- `1ch` in a registered length is the element's own, so an OtpField's cells follow its font.
- `interest-delay-start` is supported, and `normal` is half a second: a Tooltip opens that long after the pointer arrives. Chromium only, as `interestfor` is.
- A select with `appearance: base-select` opens as a press begins, not as it ends. It matches `:active` while the button is held, and does not while an option is pressed.

## What a pressed row, sticky actions and a table of cards rest on

Checked on **18 Dec 2026**.

| Feature | Used for | Checked how | Without it |
|---|---|---|---|
| A table row as the place an absolutely positioned box is measured from (`position: relative` on a `<tr>`) | A row pressed as its checkbox, and as a link marked `data-stretch` | Chrome 91 and Firefox 30 have it. Safari has it from 27.0, released 14 September 2026: its release notes say "Fixed `position: relative` on table rows", and WebKit's bug 240961 was closed on 11 April 2026 by commit 310995@main | The floor is Safari 26.2, so this is handled: there a mark is pressed over its own cell. See below |
| `pointer-events`, `isolation`, `position: sticky` on a table cell, `float: inline-start`, `clip-path` | The same, the column of actions, and the cards | `css/use-baseline`, set to "newly available", accepts each | n/a |
| Scroll-driven animation: `animation-timeline: scroll(nearest inline)`, moving a number registered with `@property` | Sticky actions know that part of the table is under them, and are painted and given a line only then | Baseline since October 2026 (above) | The column is not sticky: the rules are inside `@supports` |
| A style query on a custom property (`@container style(--in-narrow: 1px)`), reading a length registered with `@property` | The width of a phone, `--in-mobile`: a Dialog and a Drawer as a sheet, a table of cards, and where a column of actions is left in its place | Chrome 111, Safari 18 and Firefox 151, by Chrome's own page on style queries (developer.chrome.com/docs/css-ui/style-queries); Mozilla's intent to ship names Firefox 151 (dev-platform, "Intent to implement & ship: CSS container style queries"). Baseline, newly available, since 19 May 2026. `css/use-baseline` accepts it. The tests of the width passed on 18 Dec 2026 in Chrome 158 here, and in CI in Playwright's Chromium 159, WebKit 27.2 and Firefox 159 | Neither answer is read: a dialog is no sheet, the table stays a table and the column is in its place |
| A table's roles when CSS changes its `display` | A table of cards is still read as a table | Adrian Roselli's tests, "Tables, CSS Display Properties, and ARIA", updated 7 October 2023: Chromium, Gecko and WebKit keep them, WebKit from Safari 17 | Nothing here has been tried with a screen reader |

No query asks whether a row is somewhere to measure from. The stylesheet asks for something the same browsers have: `@supports (appearance: base-select) or (-moz-appearance: none)`. The styled select came with Safari 27 and is in Chrome since 135, which is the floor, and Firefox has no styled select and never had the bug. When the floor is Safari 27, the query and the rule under `@supports not` go.

The query stands for the fix and does not ask about it, so it can be wrong two ways. No browser released by 18 Dec 2026 is either, and neither case was run: this is what the rules of positioning say. With the styled select and without the fix, a mark's `::after` would be measured from a box outside its row, so a press on one row could tick the mark of another. With the fix and without the styled select, a mark would be pressed over its own cell only, as in Safari 26.

Tried on 18 Dec 2026 in Chrome for Testing 158, on the fixtures. WebKit and Firefox run the same tests in CI.

- A checkbox whose `::after` is absolutely positioned in its row, under the row's cells (`z-index: -1`, with the row a stacking context), takes a press on any cell whose `pointer-events` is `none`. The row's `:hover` still matches.
- A `scale` on that checkbox, as it has while it is pressed, makes the checkbox what its `::after` is measured from. The stretch shrinks to the checkbox, the release lands on the cell, and no click reaches the checkbox. So a stretched control has `scale: none`.
- With the query turned round by hand, so that Chrome took the branch written for Safari 26, a mark was pressed over its own cell, the other cells did nothing and their words could be selected.
- A cell with `position: sticky` and `inset-inline-end: 0` stays at the end of a box with `overflow: auto` around its table, in a row that is `position: relative`.
- An animation on `scroll(nearest inline)` does not run while the box has nothing to scroll: a registered number it sets to 1 reads 0 there, and a `color-mix()` by that number is see-through.
- A row that is `display: grid` and a table that is `display: block` lay out as cards. A `<thead>` that is `position: absolute` and clipped takes no room.
- As cards, Chrome's accessibility tree (`Accessibility.queryAXTree`) has the same table, rows, column headers, row headers and cells as on a desk. The name of a cell there holds the label drawn before it: "Role Owner". Not read in WebKit's or Firefox's tree.
- A container size query does not read a variable: `@container (width < var(--bp))` never matched, with the variable set or with a fallback. A media query cannot either. A style query on a custom property did match.
- A length registered with `@property` and set on the root to `clamp(0px, (var(--in-mobile, 48rem) - 100vw) * 9999, 1px)` reads 1px at 767 pixels and 0px at 768, and changes as the window is resized. `rem` there is the root's own text size, where a media query takes the browser's.
- An `@property` rule in a stylesheet adopted by a shadow root registers nothing. In a shadow root on a page without the library's stylesheet the length is not registered, neither style query matches, a dialog is no sheet and the table stays a table.
- A `<dialog>` in the top layer answers a style query from the element it is written in, and a `@starting-style` inside the query still gives the sheet where it slides from. Tried on 19 Dec 2026 in Chrome 158 here; the same tests run in CI in Playwright's WebKit and Firefox.

## What the bars, the icons and the motion of 18 Dec rest on

Checked on **18 Dec 2026**.

| Feature | Used for | Checked how | Without it |
|---|---|---|---|
| The `popover` attribute, on a `<nav>` | A NavbarMenu on a narrow bar | Baseline since April 2024 (the Popover component rests on it too) | The links cannot be opened |
| `:has(:popover-open)` | A NavbarToggle draws a cross while its menu is open | `:has()` is accepted by `css/use-baseline` (above) | Three lines, open or not |
| Container size queries: `container-type`, `@container` | A Navbar folds its links by its own width | `css/use-baseline`, set to "newly available", accepts each | n/a |
| Anchor positioning, with `anchor-scope` | A NavbarMenu's panel hangs from its own bar, as wide as the bar | Baseline since January 2026 (above). The rules are inside `@supports (anchor-scope: all)` | The panel opens in the middle of the screen, where a browser places a popover |
| `@starting-style` on a pseudo-element | The pill of a BottomNav grows when the page arrives | Baseline since August 2024 (above) | The pill is there at once |
| The `<search>` element | The search of a Navbar. A `<form role="search">` is drawn the same | MDN: Baseline since October 2023 | n/a |
| `mask-image` with an SVG in a data URL | An Icon | Accepted by `css/use-baseline`. A Rating's star is drawn the same way | n/a |
| `@property`, animated by keyframes | The three dots of a typing ChatBubble, each on its own number | Baseline since July 2024 (above) | The dots stand still |
| `cubic-bezier()` with a second or fourth number over 1 | `--in-ease-spring` | In CSS Easing since its first level | n/a |
| `user-select: none` | A summary's words are not marked by a second press | Named as an enhancement in `eslint.config.ts`, as for a Button | A quick second press marks the words |

Tried on 18 Dec 2026 in Chrome for Testing 158, on the fixtures, with scripting disabled. WebKit and Firefox run the same tests in CI.

- A `<nav popover>` opened by a button with `commandfor` and `command="toggle-popover"` opens, closes on Esc, and `:has(> :popover-open)` on its parent matches while it is open.
- A closed popover that is given `display: flex` by a rule of the page is laid out in place, as an element without the attribute is.
- An element in the top layer still answers the container query of an ancestor: an open NavbarMenu is styled by its bar's width.
- A popover anchored to a named ancestor takes `anchor(start)`, `anchor(end)` and `anchor(end)` on the other axis from it, and `anchor-scope` on that ancestor keeps a second bar on the page from being taken for it.
- Declarations in `@starting-style` nested in a rule whose selector ends in `::before` apply to the pseudo-element: its transition runs when the page loads.
- A mask from a data URL paints a `<span>`'s `background-color`, which is `currentColor`, in the shape of the SVG.
- Three animations on one pseudo-element, each moving one registered number with its own delay, are read by `background-position`, `background-size` and a `color-mix()` in a gradient.
- Where a page's stylesheets arrive one after another, as the fixtures' do from `css/index.css`, Chrome runs the transitions of what is inside a size container once when the page loads: a Button in a Navbar with a NavbarMenu fades in from the browser's own look. With the built stylesheet, which is one file, it does not.

## What Ambient and Halo rest on

Checked on **14 Dec 2026**, and `backdrop-filter` on 13 Dec.

| Feature | Used for | Checked how | Without it |
|---|---|---|---|
| `backdrop-filter` | The ring of a Halo | web-features: Baseline since September 2024 (Chrome 76, Firefox 103, Safari 18) | No ring |
| Masks: `mask-image`, `mask-clip`, `mask-origin`, `mask-size`, `mask-composite` | The shape of an Ambient's light. The hole in a Halo's ring, and its soft outer edge | MDN and web-features: Baseline since December 2023 | An Ambient's light fills its surface. A Halo blurs what it holds |
| Relative colour syntax: `oklch(from …)` | The second colour of an Ambient that is given one colour | web-features: Baseline since September 2024 | No light, where a colour is given and no picture |
| `@property`, not inherited, also with the syntax `"*"` | The working values of both. An Ambient inside an Ambient starts again | Baseline since July 2024 (above) | |
| `conic-gradient()`, `filter`, `scale` as a property, `overflow: clip`, `:dir()`, `:has()`, `color-mix()` | The cone, the blur and the drift of an Ambient, its sides from right to left, and the box of a Halo around something with a size of its own | `css/use-baseline`, set to "newly available", accepts each | |
| The backdrop root | A Halo is one, so its ring reads only what the Halo holds | MDN describes it under `backdrop-filter`. WebKit's bug 261717, "Implement the 'backdrop root' concept", is marked fixed; which Safari has the fix was not found | The ring blurs the page around the Halo too |

Tried on 14 Dec 2026 in Chrome for Testing 158, on the fixtures. CI runs the same tests in Playwright's WebKit 27.2 and Firefox 159, both on Linux. Neither is Safari, and nothing here was tried in Safari.

- A mask is laid on after a filter. A picture that is blurred and then masked keeps a sharp edge where the mask has one, so every shape of an Ambient is soft by its own stops, and the point of its cone is outside the surface.
- `mask-clip: content-box` follows `border-radius`: the content box of a box with a radius and padding is rounded by the radius less the padding. That is what makes the hole in a Halo's ring the shape of what it holds.
- A custom property can hold the direction of a gradient as words, `to bottom right`. A linear gradient written with them meets the corners of a box of any shape, which an angle does not.
- An element with `filter: opacity(1)` is a backdrop root. A `backdrop-filter` inside it leaves the page behind it sharp, and what it draws is laid over the page.
- `isolation: isolate` is not a backdrop root.
- A screenshot clipped to a small area does not draw a `backdrop-filter`: what the blur would read is outside the clip. The browser tests read pixels from a screenshot of the whole viewport.
- An Ambient's light, scaled from the corner it leaves to both ends of its drift, still covers the surface in each of the four directions.
- Playwright's WebKit cuts what a `filter` reads to the box a `mask` on the same element is painted in, and masks the result as well. Chrome and Firefox blur the whole element and mask it after. With masks the size of its surface, an Ambient's light was a quarter as strong there at the corner it leaves: the blur had no colour to read past the edges. A mask on a parent does not cut what a child's filter reads, and neither does `clip-path` on the element itself.
- So an Ambient's masks are painted over all of its blurred box: each is drawn nine times the size of the surface, around its centre, and its stops are written on that scale. The Ambient tests, which read the light as pixels, then pass in all three engines, and Chrome draws what it drew before, to within three levels of 255 on the fixture.
- A screenshot does not show a `backdrop-filter` in Firefox, which Mozilla tracks as bug 1657997, or in Playwright's WebKit. A red page under a sheet with `backdrop-filter: invert(1)` comes out red in both. So the ring of a Halo is read from pixels in Chromium only. In the other two the tests check how the ring is set up, and its look there has not been seen.

## Select

**Single select, fully styled.** Supported, with the native select as automatic fallback.

```html
<select class="in-select" name="plan">
  <button><selectedcontent></selectedcontent></button>
  <option value="pro"><svg aria-hidden="true">…</svg> Pro <small>For teams</small></option>
  <option value="free">Free</option>
</select>
```

```css
.in-select, .in-select::picker(select) { appearance: base-select; }
```

To design around:
- Both the select and its picker must opt in.
- Opting in gives up the OS mobile picker, confines the picker to the viewport, and stops the select sizing itself to its longest option.
- Safari ships different base styles from Chrome, so the library has to even them out.
- Every option needs a text label, because browsers without support show plain text only.
- Rich markup inside `<select>` can trip HTML parsers and SSR hydration in some frameworks. A test item for every framework target.

**Multi-select, inline listbox.** `<select multiple>` is styled in Chrome 145+ only. Elsewhere it is the native listbox, which works but needs Ctrl/Cmd-click on desktop.

**Multi-select dropdown.** Not available natively anywhere; `base-select` does not yet cover `<select multiple size="1">`. The composed version is a button, a popover and a checkbox for each option. Built on 28 Nov 2026 as `Select` with `inMultiple`; the fixture is `html/multi-select.html`:

```html
<div class="in-multiselect">
  <button class="in-button" type="button" id="tags" commandfor="tags-options" command="toggle-popover">Tags</button>
  <fieldset class="in-popover in-multiselect-options" id="tags-options" popover aria-labelledby="tags">
    <label class="in-choice"><input class="in-checkbox" type="checkbox" name="tags" value="css"> CSS</label>
    <label class="in-choice"><input class="in-checkbox" type="checkbox" name="tags" value="html" checked> HTML</label>
  </fieldset>
  <span class="in-multiselect-count" aria-hidden="true"></span>
</div>
```

It submits real form values and is keyboard-usable with Tab and Space. Its semantics are honest: a disclosure plus a checkbox group, not a listbox. Without JS the trigger cannot mirror the chosen labels live. It shows how many are ticked: a CSS counter, which counts only what is rendered, so the closed list stays rendered and is hidden with `visibility`.

**Combobox.** Without JS, `<input list>` with `<datalist>` works everywhere, but its popup cannot be styled. The filtering combobox is the first optional JS enhancer. A filterable customizable select is under discussion at Open UI.

## Where no-JS stops

Chrome's own agent-facing guide for menus shows the line: opening, light dismiss, arrow keys and placement work without script, while focus-on-open, one-level Escape, `aria-expanded` sync and submenu hover still need it.

Needing JS, and so candidates for the optional layer: filtering combobox, validation with custom messages, full ARIA menu and menubar, client-side table sort and filter, toasts fired from client events, copy to clipboard, password reveal, OTP auto-advance, date range picker, command palette, drag and drop.

## Verified on real pages

27 Nov 2026, JavaScript disabled, on throwaway test pages: Chrome for Testing 153 locally, Playwright's WebKit 27.2 and Firefox 159 in CI. **Real Safari has not been checked.** Playwright's WebKit is a Linux build of the same engine, not the browser. Unless a line names an engine, it held in all three.

- A popover anchors to its invoker with no `anchor-name`, for `commandfor` and for `popovertarget`. Both attributes on one button toggle once, so emitting both is safe.
- A dialog honours `closedby="any"` and fires `toggle`. It animates out only in Chromium; WebKit and Firefox have no `overlay` and close at once.
- `::details-content` animates in Chromium and WebKit, height included. Firefox opens at once.
- `<selectedcontent>` follows the selection, and CSS can hide parts of it in the closed control, in Chromium and WebKit. Firefox has no base-select and shows the native select.
- Button, link, Input and Select reach exactly one height from one recipe at all three sizes.
- A CSS counter can show a live count on the trigger of a closed popover, if the closed popover stays rendered but hidden.
- `:user-invalid` matches after the field loses focus or after a blocked submit, not while typing.
- Arrow keys move between radios in all three. Past the last enabled radio, Chromium and Firefox wrap to the first and WebKit stays put (found by the browser tests).
- `interestfor` is present only in Chromium. `focusgroup` was not detected anywhere.

7 Dec 2026, Chrome for Testing 158, with scripting on, in the apps of `tests/apps` and the Next.js kitchen sink. This is what `inOpen` rests on. WebKit and Firefox run the same tests in CI, and had not yet when this was written.

- HTML has no attribute that opens a modal dialog. `<dialog open>` is a dialog that is not modal. A modal takes a button with `command="show-modal"` or a call to `showModal()`.
- `showModal()` called after hydration opens the dialog as a modal (`:modal` matches), from React 19.3, Solid 2.0, Svelte 5 and Vue 3.5 (1 Jan 2027, in Chromium, Playwright's WebKit and Firefox), and from a script on an Astro 7.4 page.
- React 19.3.1 listens for `toggle` on a `<dialog>` it creates in the browser, and not on one it takes over from the server. There `onToggle` is never called; `close` and `cancel` are heard on both.
- Next.js 16.4 with Turbopack sends the browser every client file that a Server Component imports, whether or not it is rendered, also when the import is `lazy` with `import()`. It honours the `react-server` condition in a package's `imports`.
- Astro 7.4 prints a `<script>` written inside a condition only on a page where the condition holds. With `sideEffects` set as ours is, it drops a script that only imports a file, so the script has to call something.
- Taking an open modal dialog out of the page leaves focus on `<body>`. Closing it first hands focus back to where it was.

27 Nov 2026, Chrome for Testing 153, with scripting on:

- The parser fills `<selectedcontent>` with a copy of the chosen option, before any script runs. A framework that hydrates must not expect it to be empty.
- `<button><selectedcontent></button>`, with the closing tag missing, parses to the same tree. Astro's compiler prints it that way.

19 Dec 2026, read from the pages named, and run in no browser here:

- Cross-document view transitions (`@view-transition { navigation: auto }`) are in Chrome 126, Edge 126 and Safari 18.2, and not in Firefox, which follows the link with no animation. Source: [Cross-document view transitions for multi-page applications](https://developer.chrome.com/docs/web-platform/view-transitions/cross-document), which gives those versions.
- Declarative partial updates (`<template for>` with `<?marker>` processing instructions) are a Chrome proposal. Its out-of-order streaming part has an intent to ship, and Firefox and Safari have given no signal. Sources: [Declarative partial updates](https://developer.chrome.com/docs/web-platform/declarative-partial-updates), last updated 8 Sep 2026, and the blink-dev thread [Intent to Ship: Out of order streaming](https://groups.google.com/a/chromium.org/g/blink-dev/c/eAUPFR-sloc), May 2026.
- The unprefixed `line-clamp` property is not Baseline: MDN marks it as limited availability. A clamp to a number of lines relies on `display: -webkit-box`, `-webkit-box-orient: vertical` and `-webkit-line-clamp`, which Chrome, Safari and Firefox all have. Source: [line-clamp on MDN](https://developer.mozilla.org/docs/Web/CSS/line-clamp). The examples and the site write both, and it is the prefixed one that does the work.

1 Jan 2027, Chrome for Testing 159, on the fixtures with scripting off. Not looked at in Safari or Firefox.

- A border one pixel wide with `border-radius: 50%` on a box of 16px is drawn with flat sides on a screen of one pixel to a CSS pixel. An inset `box-shadow` half a pixel wide is antialiased, where a border is drawn a whole number of pixels wide. This is what the Radio's ring rests on.
- A pseudo-element 6.4px wide, centred by a grid in a space of 14px, is drawn a pixel nearer the top. One with no width and a border of 4px is drawn in the middle. In a space of an odd number of pixels the same dot is a pixel nearer one side, at one and at two pixels to a CSS pixel.
