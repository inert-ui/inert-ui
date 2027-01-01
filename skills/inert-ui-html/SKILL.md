---
name: inert-ui-html
description: Use when inert-ui is written as plain HTML, with no framework components (a server template in Rails, Django, Laravel, Go, PHP or Jinja, a static page, an htmx fragment, any markup with class="in-…" written by hand). Covers the stylesheet, classes and data- attributes, the ids a component would have written, what the server prints for state, and the debug stylesheet.
---

# inert-ui in plain HTML

Read the `inert-ui` skill first: the rules are the same. A component is an HTML element with a class. Here no framework component prints it, so you write all of it: the element, its class, and the ids that tie two elements together.

This file is how to write that markup. The whole markup of every component, to copy, is in `CHEATSHEET.md` under "Plain HTML": in the package, and at https://inertui.dev/docs/cheatsheet/.

## Setup

```html
<link rel="stylesheet" href="https://unpkg.com/inert-ui">
```

- That is all a page needs. No script, no build step. From the package the same file is `node_modules/inert-ui/dist/inert-ui.css`, and a bundler takes `@import "inert-ui";`.
- **The icons are a stylesheet of their own.** Link `https://unpkg.com/inert-ui/dist/css/icon.css` beside the library if the page uses `class="in-icon"` with `data-name`.
- **While developing, load the debug stylesheet:** `https://unpkg.com/inert-ui/dist/css/debug.css`. See "Checking your work".

## Three rules

1. **The element is the component.** `<button class="in-button">`, `<dialog class="in-dialog">`, `<input class="in-input">`, `<select class="in-select">`. Use the element the cheatsheet prints. A `<div class="in-dialog">` is not a dialog: nothing opens it.
2. **A variant is a `data-` attribute, never a second class.** `data-variant="primary"`, `data-size="sm"`, `data-side="start"`. There is no `in-button-primary`.
3. **State is an attribute the browser knows.** `checked`, `open`, `disabled`, `selected`, `aria-current="page"`, `aria-invalid="true"`. The server prints it, or the browser sets it. Never add a class such as `is-open`, and never a script that toggles one.

```html
<!-- Wrong: a div for a button, a class for a variant, a class for state. -->
<div class="in-button primary is-disabled">Save</div>

<!-- Right -->
<button class="in-button" type="submit" data-variant="primary" disabled>Save</button>
```

## The ids are yours to write

A framework component makes up the ids and writes both ends. In plain HTML you write both. Each pair has to match, and an id is used once in a page.

| To do this | On the button or label | On what it points at |
|---|---|---|
| Open a dialog or a drawer | `commandfor="edit" command="show-modal"` | `id="edit"` on the `<dialog>` |
| Close it with a cross | `commandfor="edit" command="close"` | the same `id` |
| Open a popover or a menu | `commandfor="more" command="toggle-popover"` | `id="more"` and the `popover` attribute |
| Show a tooltip | `commandfor="tip" command="show-popover" interestfor="tip"` | `id="tip"`, `popover` and `role="tooltip"` |
| Name a dialog | `aria-labelledby="edit-title"` on the `<dialog>` | `id="edit-title"` on its heading |
| Label a control | `<label class="in-label" for="email">` | `id="email"` on the control |
| Tie a hint or an error to a control | `aria-describedby="email-hint"` on the control | `id="email-hint"` on the `<p>` |

`commandfor` goes on a `<button>` and nowhere else.

In a loop, build the id from the record: `id="edit-{{ row.id }}"` and `commandfor="edit-{{ row.id }}"`. Two rows with `id="edit"` open the first dialog from both.

## A dialog

```html
<button class="in-button" type="button" commandfor="edit" command="show-modal">Edit profile</button>

<dialog class="in-dialog" id="edit" aria-labelledby="edit-title" closedby="closerequest">
  <header class="in-dialog-header">
    <h2 id="edit-title">Edit profile</h2>
  </header>
  <div class="in-dialog-body">
    <form id="edit-form" action="/profile" method="post">
      <div class="in-field">
        <label class="in-label" for="display-name">Display name</label>
        <input class="in-input" id="display-name" name="name" required>
      </div>
    </form>
  </div>
  <footer class="in-dialog-footer">
    <form method="dialog"><button class="in-button" type="submit">Cancel</button></form>
    <button class="in-button" type="submit" data-variant="primary" form="edit-form">Save</button>
  </footer>
  <button class="in-dialog-close" type="button" commandfor="edit" command="close" aria-label="Close"></button>
</dialog>
```

- **The button that closes is `type="submit"` in a `<form method="dialog">`.** With `type="button"` it closes nothing.
- **Forms cannot be nested.** Keep the closing form and the real form apart, and point the Save button at the real one with `form="…"`.
- **`closedby="any"` lets a click outside close the dialog.** Write `closedby="closerequest"` on one that holds a form, as here, so a stray click does not lose what was typed.
- **Never write `open` on a dialog to show it.** That dialog is not modal: no backdrop, and the page behind stays within reach. A button with `command="show-modal"` opens it.
- **The cross goes last,** so the first field takes focus when the dialog opens.
- A panel from the edge is the same dialog with `class="in-dialog in-drawer"`. One question and two buttons is `role="alertdialog"` with `closedby="closerequest"` and no cross.

## A form

```html
<form action="/signup" method="post">
  <div class="in-field">
    <label class="in-label" for="email">Email</label>
    <input class="in-input" id="email" name="email" type="email" required aria-describedby="email-hint">
    <p class="in-hint" id="email-hint">We only use it to sign you in.</p>
    <p class="in-error">Enter a valid email address.</p>
  </div>

  <label class="in-choice">
    <input class="in-checkbox" type="checkbox" name="terms" required>
    I accept the terms
  </label>

  <button class="in-button" type="submit" data-variant="primary">Create account</button>
</form>
```

- **A plain `in-error` is the browser's message.** It is hidden until the browser turns the value down: after the field is left, or on a blocked submit. No script.
- **An error the server sends back is marked:** `data-source="server"` on the `<p class="in-error">`, which shows it at once, and `aria-invalid="true"` with `aria-describedby` on the control.

```html
<div class="in-field">
  <label class="in-label" for="username">Username</label>
  <input class="in-input" id="username" name="username" value="vlad" aria-invalid="true" aria-describedby="username-error">
  <p class="in-error" id="username-error" data-source="server">That name is already taken.</p>
</div>
```

- **A checkbox, a radio or a switch sits inside its `<label class="in-choice">`.** The label wraps it, so there is no id.
- **Radios go in a `<fieldset class="in-fieldset">` with a `<legend>`,** and share a `name`.
- **A switch is a checkbox:** `<input class="in-switch" type="checkbox" switch role="switch">`.
- **A select starts with its own button, and every option has a `value`:**

```html
<select class="in-select" id="plan" name="plan">
  <button><selectedcontent></selectedcontent></button>
  <option value="">Choose a plan</option>
  <option value="free">Free</option>
  <option value="pro">Pro <small>For teams</small></option>
</select>
```

Where the browser cannot style a select, it is the native one and shows the text alone. Write an option so its text still reads right.

## The server prints the state

There is no script to set anything, so the HTML arrives in the state it should show.

| To show | Print |
|---|---|
| A ticked checkbox, a picked radio, a switch that is on | `checked` |
| The chosen option | `selected` on the `<option>` |
| The tab that is open | `checked` on that tab's radio |
| An open Details, or the open item of an Accordion | `open` on the `<details>` |
| The page someone is on, in a Navbar, a Sidebar, a BottomNav or a Pagination | `aria-current="page"` on its link |
| The step someone is on | `aria-current="step"` on that `in-steps-item` |
| A message after an action | a `<dialog class="in-toast" open>` inside the page's `in-toaster` |

```html
<!-- Tabs: a tab, then its panel, then the next tab. The radios share a name. -->
<div class="in-tabs">
  <label class="in-tabs-tab"><input class="in-tabs-radio" type="radio" name="settings" value="account" checked>Account</label>
  <div class="in-tabs-panel"><p>Your name and the address we write to.</p></div>
  <label class="in-tabs-tab"><input class="in-tabs-radio" type="radio" name="settings" value="password">Password</label>
  <div class="in-tabs-panel"><p>Change it here.</p></div>
</div>

<!-- Once, in the layout. A toast is printed open, and its own button closes it. -->
<div class="in-toaster" role="region" aria-label="Notifications">
  <dialog class="in-toast" open data-variant="success" data-dismiss="auto">
    <strong class="in-toast-title">Campaign sent</strong>
    <form method="dialog"><button class="in-toast-close" type="submit" aria-label="Dismiss"></button></form>
  </dialog>
</div>
```

A toast is the one dialog that is written `open`: it is not modal, and that is what a toast should be.

## What needs the optional script

Nothing above does. HTML cannot yet copy to the clipboard, show a password, step a number or clear a field. Those are commands on a button, answered by one small module:

```html
<script type="module" src="https://unpkg.com/inert-ui/dist/commands/auto.js"></script>

<div class="in-input-group">
  <input class="in-input" id="invite" aria-label="Invite link" value="https://example.com/join/8f2a" readonly>
  <button class="in-button" type="button" commandfor="invite" command="--in-copy">Copy</button>
</div>
```

The commands are `--in-copy`, `--in-reveal`, `--in-step-up`, `--in-step-down`, `--in-clear` and `--in-show`. The buttons of an `in-number-field` are commands, and are not shown where scripting is off. With a bundler: `import { listen } from "inert-ui/commands"` and call `listen()` once.

## Things that will catch you

- **Every button has a `type`.** `type="button"` unless it submits a form. A button with no type submits the form it is in.
- **A link that looks like a button is `<a class="in-button" href="…">`.** A button that goes somewhere is a link.
- **A popover needs the `popover` attribute, not only the class.** A menu is `class="in-popover in-menu"` holding `in-menu-item` links and buttons. Do not add `role="menu"` or arrow-key script.
- **A menu item that changes something is a form:** `<form method="post" action="…"><button class="in-menu-item" type="submit">`. A link is for going somewhere.
- **A tooltip opens on a click everywhere.** Hover and focus open it where the browser has `interestfor`. So never put what a person must read only in a tooltip.
- **A table sits in its scroll box:** `<div class="in-table-scroll" tabindex="0" role="region" aria-label="…">` around `<table class="in-table">`. With a checkbox in the first cell of a row, a press anywhere on the row ticks it. For cards on a phone write `data-mobile="cards"` on the table and `data-label="Plan"` on each cell.
- **To make a whole card, item or row pressable, write `data-stretch` on the link or button inside it.** Do not wrap the card in a link.
- **An icon is `<span class="in-icon" data-name="search" aria-hidden="true"></span>`,** written straight inside the button or link it belongs to. A button that holds only an icon needs `aria-label`.
- **Lay the page out with `in-container`, `in-stack` and `in-grid`.** A grid has no breakpoints: `data-cols="3"` is the most columns there may be.
- **An input with no visible label needs `aria-label`.** A search box is the usual one.
- **Do not restyle a component in your own CSS.** Set the `--in-` variables: see the `inert-ui-theme` skill. One element can take one too: `style="--in-grid-min: 18rem"`.
- **With htmx,** read the `inert-ui-htmx` skill as well. **In a shadow root,** read `inert-ui-web-components`.

## Checking your work

With the debug stylesheet loaded, a mistake is outlined with a dashed line and its code is listed in a corner of the page. A correct page shows nothing.

| Code | What is wrong | Write |
|---|---|---|
| `IN001` | A button has no type. | `type="button"`, or `type="submit"` |
| `IN002` | A dialog has no accessible name. | `aria-labelledby` and the heading's `id` |
| `IN003` | A button has a variant that does not exist. | `primary`, `secondary`, `outline`, `danger`, `ghost` or `link` |
| `IN004` | A component has a size that does not exist. | `xs`, `sm`, `lg` or `xl`, where the component has it |
| `IN005` | An option has no value. | `value="…"` on every `<option>` |
| `IN006` | A radio is not inside a fieldset. | `<fieldset class="in-fieldset">` with a `<legend>` |
| `IN007` | An input may have no label. | an `id` for its label's `for`, or `aria-label` |
| `IN008` | `commandfor` is on something that is not a button. | a `<button>` |
| `IN009` | An `in-` class is on the wrong element. | `<dialog>`, `<select>` or `<details>` |
| `IN010` | A popover has the class but not the attribute. | `popover` |
| `IN011` | A button in a dialog's closing form has `type="button"`. | `type="submit"` |

It reads the markup and cannot see everything: an id that points at nothing is not outlined. Open the page and press each button once.
