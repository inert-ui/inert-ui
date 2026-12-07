# Rules for the markup

`html/<name>.html` is the contract. Changing it changes every framework's output.

## The fixture

- A fragment, not a page: `pnpm dev` wraps it in the page shell. No `<script>`.
- Realistic content. One `<section>` with an `<h2>` per group of cases, as the other fixtures have.
- Ids on what the tests need to find.
- Prettier leaves `html/` alone: its whitespace is part of what the generated components are compared against.

## What the markup must do

- **State lives in the DOM** and is read with pseudo-classes (`:checked`, `[open]`, `:popover-open`, `:user-invalid`). No class or attribute is ever added by script to show state.
- **Open and close with the platform:** `commandfor` and `command`, `popover`, `<form method="dialog">`, `<details>`. No handlers.
- Every `in-button` states its `type`. Every `<option>` has a `value`.
- A dialog has `aria-labelledby` or `aria-label`. Radios sit in a fieldset. An input has a label, an id or `aria-label`.
- Write option content so that the text alone reads correctly; Firefox shows only the text.
- **Do not claim an ARIA role the markup cannot fully honour without script.** The multi-select is a fieldset of checkboxes in a popover, not a `listbox`. A Menu has no `menu` role, because the arrow keys would need script.
- What script would normally show, show another way or leave out. The closed multi-select shows a count, because without script it cannot list what is ticked.
- A part of a component carries the component's name: `in-dialog-body`, `in-multiselect-options`. Never a general name such as `in-options`.

## Variants and sizes

A variant is a `data-` attribute on the element: `data-variant="danger"`, `data-size="sm"`, `data-side="start"`. Each value needs a rule in the CSS, and the description's `variants` list must match it.

## The snippet

`snippets/<name>.html` is what someone copies into a page with no framework.

- The shortest useful form of the component, with realistic text.
- It carries the component's class.
- Every id it points at (`commandfor`, `for`, `aria-labelledby`) is defined in the same file.
- Addresses are placeholders that do nothing harmful when the docs page shows the snippet working.
