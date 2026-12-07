# Accessibility

inert-ui styles native HTML elements and leaves their behaviour to the browser. A dialog is a `<dialog>`, a select is a `<select>`, a switch is a checkbox. Focus, the keyboard and what a screen reader hears come from the element, not from script the library ships.

## What every component has to meet

A component is not done until all of this holds. The list is in [`AGENTS.md`](AGENTS.md), under "What \"done\" means".

- It works with a keyboard and shows a focus ring.
- It works with JavaScript disabled.
- It respects `prefers-reduced-motion` and `forced-colors`.
- It looks right in light and dark.
- It claims no ARIA role that the markup cannot fully honour without script.

## What is checked

- Browser tests run in Chromium, WebKit and Firefox with scripting disabled. They open, close and operate the components, many of them with the keyboard, and check accessible names and descriptions where a component sets them.
- `inert-ui/debug.css` outlines markup mistakes while you develop, such as a dialog with no name, a radio outside a fieldset or an input with no label.
- Every component's page in the docs has a "Keyboard" and an "Accessibility" section.

What is not checked yet: a full pass with a screen reader by a person, and real Safari. CI uses Playwright's WebKit, which is not Safari. The library does not claim conformance to a standard such as WCAG.

## Known limits

These are trade-offs of building without script. Each is stated on the component's page.

- **Menu** is a list of links and buttons in a popover. It has no `menu` role, and Tab moves through its items, not the arrow keys.
- **Calendar** is a table with a radio for each day. Arrow keys move one day, not one week, and it is announced as a table of radios, not a grid.
- **Select with `inMultiple`** is a button, a popover and a checkbox for each option. It is announced as a group of checkboxes, not a listbox.
- **Tooltip** opens on hover and focus only where the browser has `interestfor`. Elsewhere it opens on click, tap and Enter.
- **Field** shows one message whichever rule failed. When a submit is blocked the browser also shows its own message, which cannot be styled.

The scout (`docs/scout.md`) looks every two weeks for anything in HTML and CSS that lifts one of these.

## Reporting a barrier

Open [an issue](https://github.com/inert-ui/inert-ui/issues/new/choose) with the bug form. Say which component, which browser, and which assistive technology if you use one. A barrier is treated as a bug, not as a feature request.

## Contributing

A change to a component keeps the list at the top true. Attach how you checked the keyboard path, and do not add an ARIA role to make a component sound like something its markup is not.
