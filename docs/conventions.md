# Naming conventions

One rule: **if it is not default HTML, it starts with `in`.** Everything else is a native name with its native meaning, and can be looked up on MDN. Nobody, person or agent, should have to work out which is which.

## The prefix, by place

| Where | Form | Example |
|---|---|---|
| CSS class | `in-<component>` | `in-button`, `in-dialog` |
| Part of a component | `in-<component>-<part>` | `in-field-error` |
| CSS variable, system token | `--in-<token>` | `--in-accent` |
| CSS variable, role token | `--in-<role>` | `--in-overlay`, `--in-info`. Read with a fallback, declared nowhere |
| CSS variable, component token | `--in-<component>-<property>` | `--in-button-radius`. Read with a fallback, declared nowhere |
| CSS variable, an answer the stylesheet works out | `--in-<answer>` | `--in-narrow`: `1px` on a phone, `0px` on anything wider. Registered with `@property`, set by the stylesheet on the root, read with a style query. Not a token and not one of the 40: a page reads it and never sets it. It sets `--in-mobile` |
| Command of the optional script | `--in-<name>` | `command="--in-copy"` |
| Variant in raw HTML | `data-<name>` | `data-variant="danger"`, `data-size="sm"` |
| Component prop | `in<Name>` | `inVariant`, `inSize` |
| Component callback | `onIn<Name>` | `onInValueChange` |
| Angular selector | `in<Component>` | `<button inButton>` |
| Custom element (optional JS) | `<in-<name>>` | `<in-combobox>` |
| Cascade layer | `inert.<layer>` | `inert.components` |

In raw HTML the marker is `data-`, because that is the standard's own way to mark a custom attribute. A component prop maps to it one-to-one: `inVariant="danger"` renders `data-variant="danger"`.

## Native names

- A native attribute always passes through to the element untouched and keeps its native meaning. `size`, `multiple`, `type`, `commandfor`, `command`, `closedby`, `name`, `value`, `required`.
- A library prop never reuses a native name. `size` stays the native attribute; ours is `inSize`.
- The generator fails the build if a library prop is missing the prefix.

## The custom vocabulary

Kept small on purpose. Adding a name is a decision to record in `decisions.md`.

**The prefix is a trade-off, and the short list is what pays for it.** `inVariant` reads a little odd. In return nobody has to work out whether a prop is HTML's or ours. That only holds while `in` props are few. Before adding one, look for a native attribute that already says it, and use that with its native type: `disabled`, `required`, `name`, `value`, `open`, `popover`, `closedby`. An `in` prop is for what HTML cannot say.

| Prop | On | Meaning |
|---|---|---|
| `inVariant` | every component | Appearance. Renders `data-variant`. |
| `inSize` | every component | `sm` or `lg`; on Button, Input and Select also `xs` and `xl`. Renders `data-size`. |
| `inName` | Icon | The icon to draw, by the name Material Symbols gives it. Renders `data-name`. |
| `inDot` | Badge | A circle before the words: `solid`, or `pulse` for something live. Renders `data-dot`. |
| `inSide` | Drawer | The edge it comes from: `start` or `bottom`. Without it, the end edge. Renders `data-side`. |
| `inSide` | Toaster | The edge the toasts sit against: `top`. Without it, the bottom. |
| `inDismiss` | Toast | `auto`: the toast leaves by itself after `--in-toast-life`. Renders `data-dismiss`. |
| `inLabel` | Tab, Segment, Toggle | The text of the tab, the option or the toggle. With it the radio or the checkbox is printed in its `<label>`. |
| `inTitle` | Toast | The message, in bold, and with it the close button. |
| `inMultiple` | Select | The composed multi-select dropdown. Native `multiple` remains the browser's listbox. |
| `inLabel` | Select with `inMultiple` | The text on the closed control, which also shows a count of what is ticked. Required. |
| `inLabel`, `inHint` | Field | The label and the help text. Field ties both to the control. |
| `inInvalid` | Field | The message the browser's own validation shows, with no script. |
| `inError` | Field | An error to show now, such as one a server action returned. Marks the control invalid. |
| `inLabel` | Checkbox, Radio, Switch | The text beside the control. With it the control and the text are printed in `<label class="in-choice">`. |
| `inLabel` | Meter, Progress | The words over the bar. With it the bar is printed in a `<label>`, after the words. |
| `inSummary` | Details | What is always shown. With it the `<summary>` is printed and the children go in the content `<div>`. |
| `inTitle`, `inDescription` | Dialog | The header: an `<h2>` that names the dialog and a line that describes it, in a DialogHeader. |
| `inTitle`, `inSubtitle` | HoverCard | The card's header: a bold title and a muted line under it. |
| `inTriggerLabel` | Tooltip | The name of the button made from a text `inTrigger`, such as `?`. |
| `inHead`, `inBody` | Table | The headings and the rows as data. Best: columns with `cell`, and your own items as `inBody`, so a heading and its cells are written together. A cell is a value, or an object with `content` and settings in plain words (`align`, `sort`, `href`, `hideLabel`, `rowHeader`, `actions`, `sticky`); other keys are attributes. A row is a list of cells or `{ cells, …attributes }`. `inBody` and children are exclusive. |
| `inMobile` | Table | What it is on a phone: `cards`. Renders `data-mobile`, and with it each cell is printed with the name of its column, as `data-label`. |
| `inItems` | Breadcrumb | The trail as data: text, `{ content, href, …attributes }`, or `{ collapsed: [...] }` for pages listed in a menu behind a "…" button. The last item is the current page. `inItems` and children are exclusive. |
| `inMonth` | Calendar | The month shown, `"YYYY-MM"`. Without it, the month of `value`, or the current one. |
| `inMonthHref` | Calendar | A function from a month, `"YYYY-MM"`, to the address that shows it: the href of the previous and next arrows. Without it, no arrows. |
| `inWeekStart` | Calendar | The first day of the week: `"sunday"` (the default) or `"monday"`. |
| `inTrigger` | Dialog, Popover, Tooltip, HoverCard, Dropdown menu, NavbarMenu | The element that opens it. The component gives itself an id and points the trigger at it. On HoverCard it is the link the card is about, and opens it by interest. |
| `inOpen` | Dialog, Drawer, ConfirmDialog, Popover, Menu | Whether it is open: `true` opens it, `false` closes it. A dialog opens as a modal. The one prop that needs script. Native `open` remains the browser's, and on a dialog it means open and not modal. In Astro it is read once, when the page loads. |
| `inTitle`, `inDescription`, `inConfirmLabel`, `inCancelLabel` | ConfirmDialog | Its fixed text. Prefixed because `title` is a native attribute. `inTitle` and `inConfirmLabel` are required; the cancel button says "Cancel" unless told otherwise. On ConfirmDialog `inVariant` is the look of the button that goes ahead, and the native `action` and `method` are its form's. |
| `onInValueChange` | Select, Input, Textarea, Slider, DatePicker, Tabs, Segmented, Calendar, OtpField, Rating | The new value, a string. With `inMultiple`, an array of strings. On Tabs and Segmented, the value of the radio that was picked. |
| `onInCheckedChange` | Checkbox, Switch, Toggle | `true` or `false`. |
| `onInOpenChange` | Dialog, Drawer, ConfirmDialog, Popover, Menu, Details, Toast | `true` when it opens and `false` when it closes, however that happened. |
| `onInConfirm`, `onInCancel` | ConfirmDialog | The user pressed that button. |

Four attributes are written on the thing itself and have no prop. A plain attribute passes through every component, so each is the same in HTML and in every framework.

| Attribute | On | Meaning |
|---|---|---|
| `data-span="full"` | Anything in a Grid | It lies across every column. |
| `data-sticky` | A Table | Its head stays in view while its rows scroll. `data-sticky="off"` on a cell of actions leaves that column in its place. `off` means off on a table too: one word for what stays in view, one for what does not. |
| `data-stretch` | A link, a button, a checkbox, a radio or a switch in a Card, an Item or a row of a Table | It is pressed over all of what holds it. A checkbox or a radio in the first cell of a row is, without the attribute. |
| `data-stretch="off"` | Anything in one of those, or a Table | A press on it is its own, and its words can be selected. On a Table, no row is pressed as its checkbox. |

Rules for callbacks:
- A native event gives the event (`onChange`, `onClose`, `onToggle`). An `onIn…` callback gives the value.
- A callback exists only where the component renders the thing that changes or is clicked.
- A callback is attached only when it is passed, so server-only use ships no handler.
- Values are always strings, because an option's `value` is a string in the DOM. An id of 812 comes back as `"812"`. Types may narrow the string to a union of known values.

## Components

- Named after the element or the pattern, in PascalCase: `Button`, `Dialog`, `Select`, `Option`.
- **Hand over the element instead of wiring ids.** Where a component needs another element pointed at it, it takes that element as a prop and writes the attributes itself: `<Dialog inTrigger={<Button>Open</Button>}>`. No `id` on one and matching `commandfor` on the other. See "Wiring" in `architecture.md` for what each framework allows.
- A shortcut presets attributes on another component and never adds behaviour. There is none yet: `inTrigger` does what a `DialogTrigger` and a `PopoverTrigger` would, and there is no `DialogClose`, since a Button in a closing form already closes the dialog.
- A component built creatively from standard parts says so in its docs and carries `kind: "composed"` in its description.

## Files

- One CSS file per component: `button.css`.
- One description per component: `components/button.ts`.
- One canonical HTML fixture per component: `html/button.html`.
