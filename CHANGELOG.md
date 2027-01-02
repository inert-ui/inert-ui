# Changelog

Until 1.0, a minor version may break. Each breaking change is marked.

## Unreleased

- **Grid: `inCols` takes any whole number, 1 or more.** `inCols="8"`, or `data-cols="8"` in plain HTML, is eight columns at most, where a count was one of `1` to `6`. A count above six is read from the attribute as a number, and that needs Chrome 133, Safari 27.3 or Firefox 155. An older browser takes the count from `--in-grid-cols`, so set that to the same number where the count has to hold there too. The prop's type is a whole number written as text: `"2.5"` and `{3}` are errors.

## 0.2.0

Published under `latest`: `npm i inert-ui`. Vue is the fifth framework, as `inert-ui/vue`. None of these changes break.

- **Vue: `inert-ui/vue`.** Every component, for Vue 3.5 and later, as render functions compiled to plain JavaScript: nothing goes in `vite.config` or `nuxt.config`, and one import brings the styles. An element comes in a slot, `<template #inTrigger>`, and a content prop such as `inTitle` is text or a slot of the same name. A Dialog is named by its heading and a Button in its closing form closes it, as in React. `v-model` is the value and the callback in one: on a control, on a Select, on Tabs and Segmented, and as `v-model:inOpen` on what opens. The server prints what it holds. A Table column's `cell` is a function, or the name of a slot that is given the row. A Nuxt 4 app was built and run with it by hand.
- **For agents: a skill for plain HTML, and the others brought up to date.** `inert-ui-html` is new: the markup written by hand, the ids that tie two elements together, what the server prints for state, and what each code of the debug stylesheet means. The forms skill writes a choice with `inLabel`, names every newer control and keeps a dialog that holds a form open on a click outside. The theme skill maps the variables added since 0.1.0. The htmx skill prints a message as a Toast in the page's Toaster. The plain HTML in every skill is now tested against the stylesheets, and the examples on the docs pages against the descriptions.
- **Radio:** the dot is in the middle and the ring reads as a circle. The dot was 6.4px wide and was drawn a pixel nearer one side; it is sized by its border now, 8px in a radio of 16. A ring one pixel thin was drawn with flat sides on an ordinary screen: it has half a pixel more inside it, in the colour of the edge.
- **Checkbox:** the tick is smaller, so it has air on every side of it inside the box. It filled the box from edge to edge. It is also the same size on every page: a reset that sets `box-sizing: border-box` on `::before`, as Starlight's does, made it smaller.
- **Dialog, ConfirmDialog, Drawer and Toast:** a word longer than the box is wide is broken and stays inside. It ran out of the box.
- **Field:** a control with a width of its own, such as a Slider, is no wider than its field. In a field narrower than it, as on a small phone, it ran out of the field.
- **Dialog:** text reads from the start when the dialog is written inside a cell that sets its text at the end, such as a table's actions. A ConfirmDialog in a row had its question against the end side.

## 0.1.3

Published under `latest`: `npm i inert-ui`. Three of these changes break, and each is marked: a BottomNav and a Navbar float, and a click outside closes a Dialog and a Drawer.

- **Motion follows Material 3 Expressive.** A change of colour or opacity eases, and a change of place, size or shape lands on a spring. `--in-ease` and `--in-ease-spring` are Material's fast effects and fast spatial springs, as its motion spec writes them for the web, and `--in-duration` was its fast time already. A spring passes its mark by about 9%, where it was 5%. A dialog, a drawer and a sheet still ease. For Material's Standard scheme, which hardly bounces, set `--in-ease-spring: cubic-bezier(0.27, 1.06, 0.18, 1)`.
- **Icon:** `<Icon inName="search" />` draws one of 60 Material Symbols in the colour of the text, as a `<span>` painted through an SVG in the stylesheet: no font, no request for each icon, no script. The icons are in a stylesheet of their own, `inert-ui/css/icon.css`, 8 kB compressed: a framework component imports it, and plain HTML links it beside the library. `class="in-icon"` on an `<svg>` of any other set gives it the same box. The icons are Google's, under the Apache License 2.0, which ships in `icons/`.
- **A place for an icon:** an `<svg>`, an `<img>` or an Icon written straight inside an Alert or a Toast takes the place of its drawn mark, and in an Empty it goes over the title. A Button, a Badge, an Item, a link of a Sidebar and of a Navbar, and a place of a BottomNav each size the icon written in them.
- **Breaking: BottomNav floats.** It is a rounded bar a little above the bottom edge, no wider than `--in-bottom-nav-width`, where it was a bar from side to side: `inVariant="docked"` is that one. A place is an icon over a word, a link or a `<button>`, and the place you are in has a pill behind its icon, which grows when the page arrives. A Badge in a place is a count on its icon. The bar is compact, about 54 px tall: `inSize="sm"` is a shorter one and `inSize="lg"` a tall one with larger icons. A place is pressed over the whole height of the bar, which under a finger is never less than `--in-hit`.
- **Breaking: Navbar floats too,** with room around it: `inVariant="docked"` is the bar against the top edge. It has a title, a search (a `<search>` or a form holding an icon and an Input) and a menu button. Links written in a `NavbarMenu` are in the bar while the bar is wide and in a panel under it when it is narrower than 40rem, opened by a `NavbarToggle` whose three lines fold into a cross. The menu is a `<nav popover>`, so it needs no script. Links in a plain `<nav>` stay in the bar and scroll, as before.
- **Badge:** five tones (`inVariant`: `accent`, `info`, `success`, `warning`, `danger`), two more sizes (`inSize`: `sm`, `lg`), and a dot before the words in the badge's tone (`inDot`: `solid`, or `pulse` for something live).
- **Button, Input and Select: `xs` and `xl`.** Five sizes, and a row of the three lines up at each. A pressed Button's corners tighten as it shrinks, by `--in-press-shape`.
- **Meter and Progress: `inLabel`,** the words over the bar. The bar is printed in a `<label>`, so the words name it, and a `<span>` among them goes to the end of the line, for the amount.
- **Pagination, redrawn:** each link is a square as tall as a Button, a link with `rel="prev"` or `rel="next"` draws its arrow, and `inSize` is `sm` or `lg`.
- **Sidebar:** a link, or the summary of a group, may start with an icon and end with a Badge.
- **Chat:** the three dots of a typing bubble move in a wave, each a beat after the one before, in a loop of under a second.
- **A row of a Table is pressed as its checkbox.** A press anywhere on a row ticks the checkbox, or picks the radio, in its first cell: the mark is laid under the row and the browser does the rest, with no script. A link, a button, a field and a column of actions keep their own press. `data-stretch="off"` on an element or a cell takes it out, and gives its words back to the pointer to select; on the table it leaves every row alone. Before Safari 27 the press is the mark's own cell.
- **`data-stretch`:** on a link, a button, a checkbox, a radio or a switch in a Card, an Item or a row of a Table, it is pressed over all of what holds it. What holds it answers the pointer and takes the focus ring.
- **Table: a column of actions.** `actions: true` on a column, or the class `in-table-actions` on its cells: as narrow as its buttons, and on a screen wider than a phone it stays at the end of the TableScroll while the table scrolls sideways. `sticky: false`, or `data-sticky="off"`, leaves it in its place. While part of the table is under it, it is painted in `--in-table-bg`, which is `--in-bg` until it is set, with a line down its side: set it for a table that scrolls sideways on another colour, such as a Card's.
- **Table: cards on a phone.** `inMobile="cards"`: on a phone every row is a card, with the row's heading as its title and each cell after the name of its column. The Table prints that name as `data-label`; rows written by hand carry it themselves.
- **`--in-mobile`, the width of a phone:** 48rem (768px) until it is set on the root. It is the one width that goes by the screen. Below it a Dialog and a Drawer are a sheet, as they were below 48rem, a Table that asks to be cards is, and its column of actions is left in its place. The stylesheet keeps the answer in `--in-narrow`, `1px` or `0px`, for a style query to read: `@container style(--in-narrow: 1px)` turns a layout of your own at the same width.
- **Dialog and Drawer, changed:** they read that answer with a style query where they had a media query. In a browser with no style queries, such as Firefox before 151, and in a shadow root on a page that does not load inert-ui, they are no longer a sheet on a phone.
- **Under a finger:** a checkbox, a radio or a switch that stands alone, the cross of a Dialog and of a Toast and a page of a Breadcrumb answer a press over `--in-hit`, and are drawn no larger. A Button is never narrower than `--in-hit` there, so one that holds a single icon is a square. A heading of a Table that is a link is pressed over its whole cell, on every screen.
- **Changed, and may need a look:** a Table is the root of the order of what is inside it (`isolation: isolate`), and its sticky head is painted in `--in-table-bg`, which is `--in-bg` until it is set. A press on a row that has a checkbox in its first cell now ticks it: `data-stretch="off"` on the Table is how it was.
- **Changed, and may need a look:** the summary of a Details, an Accordion, a Sidebar's group and a Tree's branch cannot be selected (`user-select: none`), so a quick second press marks no words. What it opens still can. An Ambient's light is stronger: `--in-ambient-strength` is `0.5`, from `0.28`, and `--in-ambient-saturate` `1.5`, from `1.25`. `--in-navbar-bg` set to a colour is that colour, with nothing showing through.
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
