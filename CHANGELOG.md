# Changelog

Until 1.0, a minor version may break. Each breaking change is marked.

## Unreleased

- **Breaking: a click outside closes a Dialog and a Drawer.** Both print the native `closedby="any"`. A stray click now closes a dialog that holds a half-filled form, and what was typed is lost. For such a dialog write `<Dialog closedby="closerequest">`: it stays open until Esc or a button. A ConfirmDialog prints that itself. Safari has `closedby` from 27.3; in an older one nothing changes.
- **Fixed:** the thumb of a Segmented and the line of Tabs jumped in Firefox when another option was picked. They glide there too.

## 0.1.2

Published under `latest`: `npm i inert-ui`.

- **Ambient and Halo:** light, drawn by CSS. An Ambient is a surface lit from one corner by the colours of a picture, handed to it as `--in-ambient-image`, or by one colour. It has four shapes (`inShape`), goes to any corner (`inTo`), and drifts slowly unless `inMotion="still"` or reduced motion holds it. A Halo is a ring of light around what it wraps, in that thing's own colours: it reads the pixels, so nothing is passed in. Both are composed, and neither is drawn in forced colours. The ring of a Halo has been checked in Chromium only.

## 0.1.1

Published under `latest`: `npm i inert-ui`. It holds what is listed here and everything in 0.1.1-alpha.0 below, so coming from 0.1.0, read both.

- **Layout, four primitives:** Grid, Stack, Container and AspectRatio. A Grid has no breakpoints: a column is never narrower than `--in-grid-min` and drops to the next row when it would be, and `inCols` is the most columns there may be. `data-span="full"` lays one thing across them all. `--in-gap` is one variable for the gap of every Grid and Stack, and `inGap` is a share of it.
- **Sixteen more components:** Stat, DescriptionList, Timeline, Steps, Prose, Carousel and Chat; SkipLink, Navbar, Sidebar, Tree and BottomNav; FileInput, NumberField, OtpField and Rating. Each works with JavaScript disabled. A Rating is a range input drawn as stars, an OtpField is one input drawn as cells, and a Steps marks only the current step and draws the ones before it as done.
- **NumberField** prints a button to either side of a number input. The buttons are commands, so they need `inert-ui/commands`; where scripting is off they are not shown and the input keeps the browser's own arrows.
- **The library's variables are typed in `style`** in React: `style={{ "--in-grid-min": "18rem" }}` needs no cast. Solid already allowed it.
- **51 more optional variables,** one or more for nearly every new component. `docs/tokens.md` lists all 113.
- **StatIcon:** an icon for a Stat, on a tinted tile before the label and the number. `inVariant` makes the tile `solid`, `outline` or `plain`, and `inPosition` puts the icon at the `end` or on `top`. `--in-stat-icon-tone`, `--in-stat-icon-size` and `--in-stat-icon-radius` set its colour, size and corners.
- **A select gives when pressed,** as a button does. `--in-press` sets how far, for both.
- **`--in-interest-delay`** sets how long a Tooltip and a HoverCard wait before they open on hover. Until it is set, the wait is the browser's, half a second in Chrome.
- **Fixed:** the line of a step in a Steps was drawn through its words where the list was narrow. A Steps is now as wide as its place.
- **For whoever works on the library:** a description's default attributes may be numbers (`maxlength`, `tabindex`), and the React template spells `maxLength`, `inputMode`, `autoComplete` and `tabIndex`.
- **Dialog and Drawer, changed:** below 48rem (768 px) both are a sheet against the bottom edge of the screen, as wide as the screen, whatever side a Drawer has. A sheet is at most three quarters of the screen tall: its content scrolls and its footer stays in view. `--in-sheet-height` sets the height, and a Drawer at the bottom follows it on a wide screen too.
- **Sheets:** the buttons in the footer of a sheet are stacked, each as wide as the sheet, with the last one in the markup on top.
- **Fields on a touch screen:** the text of an Input, a Textarea and a Select is never smaller than `--in-text-lg`, 16 px by default, so iOS does not zoom the page when one takes focus.

## 0.1.1-alpha.0

A pre-release, published under the `next` tag: `npm i inert-ui@next`. It is the base 1.0 will be built on, so its parts may still change.

- **Eight components:** Tabs, Segmented, Toggle, Toast, Meter, ButtonGroup, InputGroup, ScrollArea. Tabs and Segmented are radios, Toggle is a checkbox, and a Toast is a dialog the server prints open and its own button closes. Each works with JavaScript disabled.
- **Motion:** one curve and two speeds. A state arrives in `--in-duration` and leaves in two and a half times it. A dialog rises into place and leaves faster than it came, a switch and a tick land on a spring, and the line under a tab glides to the next one. A pressed control gives a little.
- **Reduced motion** now turns movement off and keeps the fades. `--in-motion` is the one dial for it.
- **Optional variables**, on top of the 40: `--in-overlay`, `--in-info`, `--in-heading-font` and others are read with a fallback and cost nothing until one is set. Every component has more variables of its own. `docs/tokens.md` lists them all, written from the CSS.
- **Dialog:** a footer on its own ground, under a line, and a larger title. **Alert:** each tone draws a small mark and tints the box; `info` is new.
- **State, the same everywhere:** `inOpen` and `onInOpenChange` on Popover and Menu; `onInOpenChange` on Details and Toast; `onInValueChange` on Tabs and Segmented; `onInCheckedChange` on Toggle.
- **`inert-ui/commands`**, the optional script: `command="--in-copy"`, `--in-reveal`, `--in-step-up`, `--in-step-down`, `--in-clear` and `--in-show` on a button, for what HTML cannot do yet. A command of your own is one function.
- **Changed, and may need a look:** `--in-ease` is a new curve. `--in-backdrop-blur` is no longer one of the 40 and still works when set; `--in-ease-spring` is in its place. An Alert's title is no longer in its tone's colour. A closing form written straight into a Dialog is drawn as its footer. The tick of a Checkbox and the dot of a Radio are always drawn and are shown when ticked, so they can land: CSS of your own that tested for them by `content` has to test `opacity`.

## 0.1.0

The first release.

- **33 components** as plain HTML and CSS: Accordion, Alert, Avatar, Badge, Breadcrumb, Button, Calendar, Card, Checkbox, ConfirmDialog, DatePicker, Dialog, Drawer, Empty, Field, HoverCard, Input, Item, Kbd, Menu, the multi-select, Pagination, Popover, Progress, Radio, Select, Skeleton, Slider, Spinner, Switch, Table, Textarea, Tooltip. Each works with JavaScript disabled.
- **Typed components for React 19, Solid 2, Astro 7 and Svelte 5**, generated from one description each. One import brings the component and its styles. No component holds state or is a client component.
- **Opt-in callbacks**: `onInValueChange`, `onInCheckedChange`, `onInOpenChange`, `onInConfirm`, `onInCancel`. A handler is attached only when one is passed.
- **`inOpen`** on Dialog, Drawer and ConfirmDialog opens and closes the dialog from code, as a modal, for when no click decides. It is the one prop that needs JavaScript. In React it needs a client component; in Astro it is read once, when the page loads.
- **40 CSS variables** set the whole look. `themes/ledger.css` is a second theme in one `:root` block. `DESIGN.md` describes the default.
- **`inert-ui/shadow`** gives a web component's shadow root the stylesheet.
- **Plain HTML to copy** for every component, a cheatsheet, and a debug stylesheet that outlines wrong markup.
- **For agents:** eight skills, installed with `npx -y skills add inert-ui/inert-ui`.
- **Twelve recipes for htmx**, in an example app with typed `hx-` attributes and forms, and a kitchen sink in Next.js with no client component.
