# Components

Every component has a level. It is shown on its docs page and stored as `kind` in its description. The scout uses the same three levels for candidates.

| Level | Meaning |
|---|---|
| **Native** | A standard element, styled. Supported in Chrome and Safari. |
| **Enhanced** | Native, plus a newer feature where the browser has it. The native control is the fallback. |
| **Composed** | Built creatively from standard parts (principle 10). Always marked. |

## Native

| Group | Built | Candidates |
|---|---|---|
| Basics | Button, ButtonGroup, Badge, Avatar, Card, Separator, Kbd, Skeleton, Spinner, Alert, Empty, Item, Stat, Chat | |
| Layout | Grid (columns from a minimum width, no breakpoints), Stack, Container, AspectRatio | Numbered spans in a Grid, once CSS can tell how many columns there are |
| Text | Prose (the plain elements of long text), DescriptionList (`<dl>`), Timeline and Steps (`<ol>`) | |
| Form | Field (label, hint, error), Input, InputGroup, Textarea (grows with its text), Checkbox, Radio in a Fieldset, Switch, Slider (`<input type="range">`), DatePicker (`<input type="date">` with the browser's own calendar), Progress, Meter (`<meter>`, with its good, fair and poor colours), FileInput (`<input type="file">`, and as a dropzone) | |
| Overlay | Dialog, Drawer, Popover, Menu (a list of actions) | |
| Disclosure | Details, Accordion | |
| Navigation | Breadcrumb (a list of links in a `<nav>`, collapsed pages in a Menu), Pagination, SkipLink, Navbar (one row at any width: its links scroll, or fold behind a menu button that opens a `<nav popover>`), Sidebar, BottomNav | |
| Data | Table (sticky header, density, zebra, a row pressed as its checkbox, row selection via `:has(:checked)`, actions that stay in view, cards on a phone, server-driven sort, filter and paging through links and GET forms), Carousel (a box that scrolls and snaps) | |

## Enhanced

| Component | Enhancement | Fallback | Built |
|---|---|---|---|
| Select (rich, styled picker) | `base-select`: Chrome, Safari 27 | Native select | Yes |
| Dialog and Drawer light dismiss, by default | `closedby="any"`: Chrome, Safari 27.3, Firefox. Supported, and newer than the floor | Esc and the close button, below Safari 27.3 | Yes |
| Dialog and Popover exit motion | `overlay`: Chrome | Closes instantly | Yes |
| Tooltip | Hover and focus through `interestfor`: Chrome | Click, tap and Enter through `command="show-popover"`, everywhere | Yes |
| HoverCard | `interestfor`: Chrome | Plain link; the card stays hidden | Yes |
| Accordion height animation | `interpolate-size`: Chrome | Instant or fade | Yes |
| Listbox, single and multi | `base-select` listbox: Chrome | Native listbox | No |
| Arrow keys in dropdowns, toolbars, tab-like groups | `focusgroup`: Chrome | Tab key | No |
| Carousel arrows and dots | `::scroll-button`, `::scroll-marker`: Chrome | Swipe and scroll | No |
| NumberField | A button to either side of the input that steps it: commands, answered by `inert-ui/commands` | The native number input with the browser's own arrows. Where scripting is off the buttons are not shown (`@media (scripting: none)`) | Yes |
| ScrollArea | Edges that fade while there is more to scroll, by a scroll-driven animation: Baseline since October 2026 | Sharp edges | Yes |
| The gliding line of Tabs and thumb of Segmented | CSS anchor positioning with `anchor-scope`: Baseline since January 2026 | The picked option draws its own, and nothing glides | Yes |

## Composed

| Component | How | Trade-off to state in the docs | Built |
|---|---|---|---|
| Multi-select dropdown (`inMultiple`) | Button + popover + checkbox group | Without JS the closed control cannot list what is ticked; it shows a count. Announced as a button and a group of checkboxes, not a listbox. No "at least one" check in the browser | Yes |
| ConfirmDialog | Dialog with a fixed title, message and two buttons | Fixed layout; compose a Dialog for anything else | Yes |
| Calendar | A month as a table, a radio for each day; the arrows and the month and year menus are links | Arrow keys move one day, not one week; announced as a table of radios, not a grid. Changing month loads a page, so what else is in the form is lost unless the server keeps it | Yes |
| Tabs | Radios, each followed by its panel (arrow keys come free from native radios) | Announced as radio buttons, not a tab list. A panel that is not open is not rendered, so find in page does not search it | Yes |
| Segmented | Radio group with a thumb that glides | None of note | Yes |
| Toggle | A checkbox drawn as a button that stays pressed; several join in a ButtonGroup | Announced as a checkbox, not a pressed button | Yes |
| Toast | A `<dialog open>` that is not modal, printed by the server in a fixed Toaster; closes through `<form method="dialog">` | Announced as a dialog. On a page the server just sent it is read in page order, not at once. Showing one from a click needs the `--in-show` command | Yes |
| Rating | A range input drawn as stars: a star mask on the track, and the thumb paints the filled colour to its left and the empty one to its right | Announced as a slider. Nothing previews on hover. In forced colours it is the browser's slider | Yes |
| Icon | A `<span>` painted in the text's colour through an SVG in the stylesheet, used as a mask. 60 Material Symbols are shipped, in a stylesheet of their own | A background is not printed, so a shipped icon is not. The set is fixed: any other icon is an `<svg>` of your own | Yes |
| OtpField | One input. Its letters are spaced a cell apart over a background of cells | No one cell is marked at the caret. Focus is a line under the cells, not a ring. In forced colours it is a plain field | Yes |
| Ambient | A pseudo-element paints a picture, or a colour, over the whole surface, blurs it until only colours are left and masks it to a shape | The picture's address is written twice: CSS cannot take it from the `<img>`. It is light only, so whether text on it keeps its contrast is for the consumer to check. Not drawn in forced colours | Yes |
| Halo | A box larger than the content with `backdrop-filter: blur()`, and a mask with a hole the shape of the content | It reaches about twice its blur and no further. It is laid over what is around it. Browsers draw a backdrop blur a little differently. Not drawn in forced colours | Yes |
| Combobox, no JS | `<input list>` + `<datalist>` | Popup is unstylable | No |
| Tree | A list of lists, where a branch is a `<details>` | Announced as a list, not a tree: Tab and Enter, no arrow keys | Yes |
| Theme switch | `:root:has(:checked)` + `color-scheme` | No persistence without a server | No |
| Stepper | One step per page, or a radio switcher | No client validation between steps | No |
| Expandable rows, column toggles | Checkbox + `:has()` | Extra markup per row | No |

## Wiring

A component does the wiring for whatever it holds. In HTML these are ids and attributes written by hand; in a framework component they are not written at all.

| Component | You give it | It writes |
|---|---|---|
| Dialog | `inTrigger` | An id on the dialog; `commandfor` and `command="show-modal"` on the trigger |
| Dialog | A heading inside | An id on the heading and `aria-labelledby` on the dialog |
| Dialog | A Button in `<form method="dialog">` | `type="submit"` on it, so it closes the dialog |
| Field | One control as its child, and `inLabel`, `inHint`, `inInvalid`, `inError` | `id`, `for`, `aria-describedby`, `aria-invalid` |
| NumberField | One `Input` as its child, and `inDecrease`, `inIncrease` | An id on the input, and a button before and after it with `command` and `commandfor` pointed at that id |
| Popover, Dropdown menu | `inTrigger` | An id on the popover; `commandfor` and `command="toggle-popover"` on the trigger |
| NavbarMenu | `inTrigger`, a NavbarToggle | An id on the `<nav popover>`; `commandfor` and `command="toggle-popover"` on the button |
| Meter, Progress | `inLabel` | The `<label>` around the words and the bar, the words first |
| Tooltip | `inTrigger`, an element or text | An id on the tooltip; `commandfor`, `command="show-popover"` and `interestfor` on the trigger. Text becomes a small ghost Button. |
| Dialog | `inTitle`, `inDescription` | The header, ids on the heading and the line, and `aria-labelledby` and `aria-describedby` on the dialog |
| Checkbox, Radio, Switch | `inLabel` | The `<label class="in-choice">` around the control and the text |
| Details | `inSummary` | The `<summary>`, and the content `<div>` around the children |
| HoverCard | `inTrigger`, a link; `inTitle`, `inSubtitle` | An id on the card and `interestfor` on the link; the header |
| Breadcrumb | `inItems` | The `<ol>` and its `<li>`s, `aria-current="page"` on the last item, and for `{ collapsed }` a ghost Button pointed at a Menu of links with `commandfor` and `command="toggle-popover"` |

`Button` prints `type="button"` unless told otherwise.

## State

Every stateful component has one way to be asked and one way to be heard, by the kind of state it holds. See "State" in `architecture.md`.

| State | Ask | Hear | On |
|---|---|---|---|
| Open | `inOpen` | `onInOpenChange` | Dialog, Drawer, ConfirmDialog, Popover, Menu. Details and Toast take the native `open` and have the callback |
| Checked | native `checked` | `onInCheckedChange` | Checkbox, Switch, Toggle |
| Value | native `value` | `onInValueChange` | Input, Textarea, Select, Slider, DatePicker, Calendar, Tabs, Segmented |

## The optional script

`inert-ui/commands`: a button with `commandfor` and a command that starts with `--in-` runs a few lines on the element it points at. Built: `--in-show` (a dialog that is not modal, such as a Toast), `--in-copy`, `--in-reveal`, `--in-step-up`, `--in-step-down`, `--in-clear`. A command of your own is one function added to `commands`.

Still candidates: a filtering combobox (with server search for large lists) and a validation enhancer. See `ROADMAP.md`.

