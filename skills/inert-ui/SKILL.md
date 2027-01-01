---
name: inert-ui
description: Use when building or editing UI with the inert-ui library (classes starting with in-, imports from "inert-ui/react", "inert-ui/solid", "inert-ui/astro", "inert-ui/svelte" or "inert-ui/vue", or variables starting with --in-). Covers the naming rule, how components wire themselves, forms, and the mistakes to avoid.
---

# Building with inert-ui

inert-ui components are native HTML elements with a class. They hold no state: the browser opens, closes, ticks and submits. Read `CHEATSHEET.md` in the package for every component and its props; this file is the rules.

## Frameworks

The component names and the `in` props are the same everywhere. The examples here are React.

- **Solid 2:** read the `inert-ui-solid` skill as well.
- **Astro:** read the `inert-ui-astro` skill as well. An element goes in a slot, and there are no callbacks.
- **Svelte 5:** read the `inert-ui-svelte` skill as well. An element goes in a snippet, and a Dialog needs its name and its closing button's type written by hand.
- **Vue 3 and Nuxt:** read the `inert-ui-vue` skill as well. An element goes in a slot, and `v-model` is the value and the callback in one.
- **No framework:** read the `inert-ui-html` skill as well. You write the markup and its ids yourself.

## The five rules

1. **Native HTML keeps its names.** `name`, `required`, `disabled`, `commandfor`, `onChange` are written as HTML has them and pass straight through.
2. **`in` marks everything of ours.** Classes `in-button`, variables `--in-accent`, props `inVariant`, callbacks `onInValueChange`. If a name does not start with `in`, look it up on MDN, not here.
3. **Do not add state to open or close something a click opens.** No `useState`, no `open` prop, no click handler. Use `inTrigger`, `<form method="dialog">`, or the `popover` attribute. Only when something other than a click decides (a server result, a fetch, a timer) use `inOpen`: see "Opening a dialog from code".
4. **Do not write ids to connect things.** Hand the component what it needs and it wires it.
5. **Do not restyle components.** Set the `--in-` variables (see the `inert-ui-theme` skill). Never use `!important`.

## Wrong and right

```tsx
// Wrong: state the browser already keeps, and a client component for nothing.
"use client";
const [open, setOpen] = useState(false);
<Button onClick={() => setOpen(true)}>Delete</Button>
{open && <Dialog open>…</Dialog>}

// Right: a Server Component.
<Dialog inTrigger={<Button>Delete</Button>}>…</Dialog>
```

```tsx
// Wrong: ids invented and repeated.
<Button commandfor="confirm" command="show-modal">Delete</Button>
<Dialog id="confirm" aria-labelledby="confirm-title">
  <h2 id="confirm-title">Delete?</h2>
</Dialog>

// Right: the dialog prints its header, makes the ids and is named by its title.
<Dialog inTrigger={<Button>Delete</Button>} inTitle="Delete?" inDescription="This can't be undone.">
  …
</Dialog>
```

```tsx
// Wrong: the structure written out, when the component prints it.
<Choice>
  <Checkbox name="terms" required /> I accept the terms
</Choice>
<Details>
  <summary>Shipping</summary>
  <DetailsContent>Two working days.</DetailsContent>
</Details>
<Button aria-label="About seats" commandfor="seats" command="show-popover" interestfor="seats">?</Button>
<span id="seats" className="in-tooltip" popover="" role="tooltip">Everyone counts as a seat.</span>

// Right
<Checkbox name="terms" required inLabel="I accept the terms" />
<Details inSummary="Shipping">Two working days.</Details>
<Tooltip inTrigger="?" inTriggerLabel="About seats">Everyone counts as a seat.</Tooltip>
```

```tsx
// Wrong: the same markup repeated, a name made up and written on each, and a form
// with an id only so a menu item can point at it.
<Accordion>
  <Details name="faq" inSummary="Is it free?">Yes.</Details>
  <Details name="faq" inSummary="Does it need JavaScript?">No.</Details>
</Accordion>
<Select name="size">
  {sizes.map((size) => <Option key={size} value={size}>{size}</Option>)}
</Select>
<MenuItem type="submit" form="archive">Archive</MenuItem>
<form id="archive" action={archive} />

// Right: the data, and the component prints the markup.
<Accordion
  inExclusive
  inItems={[
    { summary: "Is it free?", content: "Yes." },
    { summary: "Does it need JavaScript?", content: "No." },
  ]}
/>
<Select name="size" inOptions={sizes} />
<MenuItem action={archive}>Archive</MenuItem>
```

```tsx
// Wrong: a close handler.
<Button onClick={() => dialogRef.current.close()}>Cancel</Button>

// Right: a form that closes the dialog. The Button becomes a submit button by itself.
<form method="dialog">
  <Button>Cancel</Button>
</form>
```

```tsx
// Wrong: label, ids and aria written by hand.
<label htmlFor="email">Email</label>
<Input id="email" aria-describedby="email-hint" />
<p id="email-hint">We only use it to sign you in.</p>

// Right
<Field inLabel="Email" inHint="We only use it to sign you in.">
  <Input type="email" name="email" required />
</Field>
```

```tsx
// Wrong: a variant that does not exist, and a class to fake one.
<Button inVariant="secondary" className="bg-blue-500">Save</Button>

// Right: the variants are primary, secondary, outline, danger, ghost and link. Colour comes from --in-accent.
<Button inVariant="primary">Save</Button>
```

## Opening a dialog from code

When a click opens the dialog, use `inTrigger`: no state and no script. `inOpen` is for when something else decides: a result came back, a timer ran out, the page should start with the dialog open.

```tsx
// Rendered only while it is wanted: in the page means open. The callback
// takes it out again when the person closes it.
{saved ? (
  <Dialog inOpen onInOpenChange={setSaved} inTitle="Saved">
    <p>Your changes are saved.</p>
  </Dialog>
) : null}

// Or always in the page, opened and closed by your state.
<Dialog inOpen={saved} onInOpenChange={setSaved} inTitle="Saved">
  <p>Your changes are saved.</p>
</Dialog>
```

- **It needs JavaScript.** It is the one prop that does. Without script the dialog stays closed, so never put what a person must see only there.
- **It is a request, not the state.** The person can still close the dialog with Esc or its buttons. `onInOpenChange` then calls you with `false`; keep your state in step with it.
- **Close it before you take it out of the page.** Set `inOpen` to `false`, or let the person close it and remove it in `onInOpenChange`. Removing an open dialog skips the browser's own close, and focus is not handed back.
- **In React it needs a client component,** as a callback does. Passed from a Server Component it is an error that says so.
- **Do not write `open`.** Native `open` gives a dialog that is not modal: no backdrop, and the page behind stays within reach.
- `Drawer`, `ConfirmDialog`, `Popover` and `Menu` take both props too. `Details` and `Toast` take the native `open` and have `onInOpenChange`. In Astro only `inOpen`, read once: see the `inert-ui-astro` skill.

## Things that will catch you

- **`Button` prints `type="button"`.** In your own form, the submit button needs `type="submit"`.
- **In React, a Dialog only sees what is written between its tags.** If a Button or the heading is created inside another component of yours, write `type="submit"` on that Button and give the Dialog `aria-label`.
- **A panel from the edge of the screen is a `Drawer`:** a Dialog with `inSide`, wired the same way. Do not position a Dialog yourself.
- **A click outside closes a Dialog and a Drawer.** One that holds a form someone fills in takes `closedby="closerequest"`, so a stray click does not lose what was typed.
- **For one question and two buttons, use `ConfirmDialog`.** Give it `action` to send a form, or `onInConfirm` to be called. For any other layout, compose a `Dialog`.
- **A Field wraps exactly one control.**
- **Options are `Option`s, and every one needs a `value`.** They may contain markup (`<small>`, a `Badge`); write them so the text alone still reads correctly.
- **For several values, add `inMultiple` and `inLabel` to the `Select`.** The options stay as they are. It becomes a button, a popover and checkboxes, so there is no `required`, and the closed control shows a count, not the chosen names. Do not build this yourself from a Popover.
- **A Menu is links and buttons.** Do not add `role="menu"` or arrow-key handling.
- **Tabs are a `Tab`, then its `TabPanel`, then the next `Tab`,** all with the same `name`. The tabs are radios: no state, no `role="tablist"`. `onInValueChange` on `Tabs` gives the value that was picked.
- **One choice of a few is a `Segmented` of `Segment`s. A button that stays pressed is a `Toggle`,** and several join in a `ButtonGroup`. Radios and a checkbox: a form sends them.
- **A message after an action is a `Toast` in a `Toaster`,** printed by the server when there is something to say. Its own button closes it. Do not build one from a positioned element and a timer.
- **Lay a page out with `Container`, `Stack` and `Grid`, not with flex and grid of your own.** A `Grid` has no breakpoints: `inCols="3"` is the most columns there may be, and a column drops to the next row when it would be narrower than `--in-grid-min`. `data-span="full"` goes on the child itself. The gap is `inGap`, a share of `--in-gap`.
- **A table of data is a `Table` in a `TableScroll`,** with the columns in `inHead` and your rows in `inBody`. Put a `Checkbox` in the first cell of each row and a press anywhere on the row ticks it: do not add a click handler to a row. The buttons of a row go in a last column with `actions: true`, which stays in view while the table scrolls sideways. `inMobile="cards"` makes every row a card on a phone: a screen narrower than `--in-mobile`, which is 48rem until you set it on the root. A Dialog and a Drawer are a sheet at the same width.
- **To make a whole `Card`, `Item` or row of a `Table` pressable, add `data-stretch` to the link, the button or the switch inside it.** Do not wrap the card in a link and do not add a click handler. Other links and buttons inside keep their own press, and `data-stretch="off"` on an element takes it out.
- **Set a variable on one element to fit a component to its place:** `style={{ "--in-grid-min": "18rem" }}`. Every component page lists its variables.
- **A top bar is a `Navbar`, the app's pages are a `Sidebar` of `SidebarGroup`s, and on a phone a `BottomNav`.** Mark the current link with `aria-current="page"`. Both bars float; `inVariant="docked"` lays one against the edge. A `BottomNav` is compact; `inSize="sm"` is shorter and `inSize="lg"` is tall. For links that fold behind a menu button on a narrow bar, write them in `<NavbarMenu inTrigger={<NavbarToggle />}>`. Do not build the menu button or its open state yourself: the menu is a popover and the browser opens it. Links in a plain `<nav>` stay in the bar and scroll.
- **An icon is an `Icon`, or an `<svg>` of your own.** `<Icon inName="search" />` draws one of the shipped Material Symbols, in the colour of the text. Write an icon straight inside a `Button`, a `Badge`, an `Alert`, a `Toast`, an `Empty`, a link of a `Sidebar` or a place of a `BottomNav`, and the component sizes and places it. An Icon is hidden from screen readers, so a button that holds only an icon needs `aria-label`. In plain HTML, link `inert-ui/dist/css/icon.css` beside the library.
- **A status is a `Badge` with a tone and a dot:** `<Badge inVariant="success" inDot="solid">Active</Badge>`. The words still have to say the status.
- **Name a `Meter` or a `Progress` with `inLabel`,** which prints its words over the bar in a `<label>`. Use `aria-label` only where no words are shown.
- **A score is a `Rating`, a code is one `OtpField`, and a number with buttons is a `NumberField` around an `Input`.** They are a range input, a text input and a number input: a form sends each. A NumberField's buttons are commands.
- **Steps mark only the current one:** `aria-current="step"` on that `Step`. The ones before it are drawn as done.
- **Long text from Markdown goes in `Prose`.** Do not style its headings and lists yourself.
- **To copy, show a password, step a number or clear a field, use a command:** `<Button commandfor="id" command="--in-copy">`, with `listen()` from `inert-ui/commands` called once in the browser.
- **Callbacks need the browser, and so does `inOpen`.** `onInValueChange`, `onInCheckedChange` and `onInOpenChange` give you the value, not the event. In React pass them only from a client component; without them the component stays on the server.

## Plain HTML

The same components without a framework are the markup in the "Prints" column of the cheatsheet. A variant is `data-variant`, a size is `data-size`, and the ids and `commandfor` are written by hand. The `inert-ui-html` skill has the rest: what the server prints for state, and what each debug code means.

```html
<button class="in-button" type="button" commandfor="confirm" command="show-modal">Delete</button>
<dialog class="in-dialog" id="confirm" aria-labelledby="confirm-title" closedby="any">
  <h2 id="confirm-title">Delete?</h2>
  <form method="dialog"><button class="in-button" type="submit">Cancel</button></form>
</dialog>
```

## Checking your work

Load `inert-ui/debug.css` while developing. It outlines markup mistakes and lists their codes (`IN001` to `IN011`) in a corner of the page. A correct page shows nothing.
