# Decisions

What has been decided about the library, and why. Do not reopen one of these in code: open an issue and argue it there. A new decision is added here with its date.

The principles come first: [principles.md](principles.md). Naming is in [conventions.md](conventions.md).

## The shape of the library

| Date | Decision | Why |
|---|---|---|
| 25 Nov 2026 | The name is **inert-ui**. | The HTML `inert` attribute, and "chemically inert": components that do not react. The first line of the README is what says it is interactive. |
| 25 Nov 2026 | Classes for identity, `data-*` attributes for variants. | The standard's own way to mark a custom attribute, and it works in plain HTML. |
| 25 Nov 2026 | Optional JS is part of the design, and comes last. | Some things the platform cannot do yet. They are enhancers on markup that already works. |
| 25 Nov 2026 | Developers who think in components get components. Ease for the developer comes before ease for the maintainer. | Most of the audience writes JSX. |
| 25 Nov 2026 | One import. `import { Button } from "inert-ui/react"` brings its own CSS. | Nothing to remember, nothing to forget. |
| 26 Nov 2026 | "Supported" means Baseline in current Chrome and Safari. Firefox is optional. No polyfills. | The limit keeps the library small and maintainable. |
| 26 Nov 2026 | Three levels for every component: native, enhanced, composed. | A reader should know at once what is the platform's and what is ours. |
| 26 Nov 2026 | Components are generated from one description each, by our own generator. | One source for four frameworks, the cheatsheet and the docs. A general compiler such as Mitosis could not print exactly the fixture. |
| 27 Nov 2026 | The library is TypeScript-first. Variants are typed, `data-variant` in raw markup included. | Type support is a principle. |
| 27 Nov 2026 | Vite builds the apps and runs the tests. It does not bundle the library. | Its library mode takes the stylesheet imports out of the JavaScript, and those imports are the single import. |
| 27 Nov 2026 | The repository is a pnpm workspace. The apps get the library as a packed tarball, never as a link. | It is tested the way a consumer has it. |
| 27 Nov 2026 | If a setup step can be solved in the package, solve it there. The React build imports its stylesheets through `#css/*`, which resolves to nothing for Node alone. | A server-rendered Vite app needs no `ssr.noExternal`. |
| 28 Nov 2026 | No code is kept as a string inside the generator. Helpers are ordinary files in `generator/runtime/`. | They are type-checked, linted and formatted where they are written. |
| 28 Nov 2026 | The HTML and CSS follow Chrome's modern-web-guidance where it fits the rules. Where a guide needs script, a polyfill or something below the support rule, the rules win. | |
| 30 Nov 2026 | Web components are a place to use the library, not a fifth set of components. `inert-ui/shadow` gives a shadow root the stylesheet. There is no `<in-button>`. | A custom tag is not the native element. |

## Naming

| Date | Decision | Why |
|---|---|---|
| 26 Nov 2026 | Everything that is not default HTML is prefixed with `in`: classes `in-`, variables `--in-`, props `in…`, callbacks `onIn…`. | Nobody, person or agent, has to work out what is native. |
| 26 Nov 2026 | A value callback hands back the value, next to the native events. Values are strings. | An option's `value` is a string in the DOM. |
| 28 Nov 2026 | The prefix stays, as a trade-off the README admits to. It is paid for by keeping the `in` list short: use a native attribute, with its native type, wherever one exists. | It reads a little odd, and it removes a question from every line. |
| 28 Nov 2026 | No shortcut component for one line of HTML. There is no `DialogClose`. | A Button in a closing form already closes the dialog. |
| 29 Nov 2026 | Prop comments begin `inert-ui:`. The first sentence says what the prop is; a boolean starts "Whether", a callback "Called with". | After Headless UI's API tables. |

## Wiring and props

| Date | Decision | Why |
|---|---|---|
| 27 Nov 2026 | Where a component needs another element pointed at it, it takes that element and does the wiring: `<Dialog inTrigger={<Button>…</Button>}>`. Field works the same way, and so does every component that can. | No `id` on one and a matching attribute on the other. |
| 27 Nov 2026 | `Button` prints `type="button"`. Inside a Dialog's closing form it becomes `submit`. | It never submits a form by accident. |
| 27 Nov 2026 | Field's props are `inLabel`, `inHint`, `inInvalid` (the browser's own validation, no script) and `inError` (an error to show now, such as one from the server). | Server and client validation are equal. |
| 27 Nov 2026 | A Dialog cannot see a Button created inside a consumer's own component. That is accepted: a callout in the docs, no debug rule. | A developer will understand it. |
| 27 Nov 2026 | Dialog names itself from its first heading, unless the consumer named it. | It closes the gap where a dialog had no accessible name. |
| 26 Nov 2026 | `Dialog` forces no layout and has no callback prop. `ConfirmDialog` has a fixed layout, `onInConfirm` and `onInCancel`. | A callback belongs on the component that renders the thing being clicked. |
| 28 Nov 2026 | A component whose markup depends on a prop or on data is written by hand, once per framework, and held to its fixture by the same contract tests. | A description holds one element. Teaching it layouts would be a small compiler. |
| 28 Nov 2026 | Components print their own structure where it saves writing it: `inLabel` on Checkbox, Radio and Switch; `inSummary` on Details; `inTitle` and `inDescription` on Dialog. Each is optional. | Less to write. |
| 29 Nov 2026 | Repeated structure is given as data: `inHead` and `inBody` on Table, `inOptions` on Select, `inItems` on Accordion and Breadcrumb, `action` on MenuItem. A cell's content is under `content`; settings are in plain words; any other key is a native attribute. A data prop and children are exclusive. | People and agents work in data, not in repeated markup. `children` is React's word and `label` is wrong for a checkbox. |
| 28 Nov 2026 | Context is used only to pass attributes down where a framework gives no other way: the multi-select's `Option` in Solid and Svelte, and Svelte's wiring. It holds no state. | A Svelte component cannot read or change what it holds. |
| 7 Dec 2026 | `inOpen` on Dialog, Drawer and ConfirmDialog opens and closes the dialog from code, as a modal. It is the one prop that needs script. Without script the dialog stays closed, and nothing is drawn to look like a modal. | HTML has no attribute that opens a modal: `open` gives a dialog that is not one. A server result, a fetch or a timer has no click to open it with. |
| 7 Dec 2026 | Native `open` keeps its HTML meaning on a Dialog. Ours is `inOpen`. | An unprefixed name means what MDN says. |
| 7 Dec 2026 | `inOpen` is a request, and the browser still owns the state. A person can close what it opened; `onInOpenChange` says so, and the prop is not applied again until it changes. | The component holds no copy of the state to disagree with the DOM. |
| 7 Dec 2026 | The effect behind `inOpen` is the one exception to "no effects". It is in one file per framework and exists only when the prop is passed. | The cost stays with the prop. |
| 7 Dec 2026 | In React, `inOpen` and `onInOpenChange` need a client component, as every callback does. The library still has no `"use client"`: the effect is reached through `#opener` in `package.json`, and a Server Component gets a file that throws with the reason. | Tried first: a client component inside the library, so that a Server Component could pass `inOpen`. Next.js 16 sends every client file a Server Component imports, rendered or not, so each page with a Dialog got 0.6 kB of the library. This way a page a server renders still gets none. |
| 7 Dec 2026 | In Astro `inOpen` is read once: the dialog is marked `data-open`, and a page that prints one gets a script that opens what is marked. | An Astro component has no state to follow. |
| 7 Dec 2026 | `onInOpenChange` on Dialog, Drawer and ConfirmDialog, from the `toggle` event. It is the one callback a Dialog has: it reports the browser's state, not a button. | The app's state has to hear when a person closes the dialog. |

## Frameworks

| Date | Decision | Why |
|---|---|---|
| 27 Nov 2026 | In Solid, `inTrigger` and Field's control are written as in React. The component writes the attributes onto what was rendered. | The same code in both. |
| 27 Nov 2026 | In Astro an element is handed over in a named slot (`slot="trigger"`), content props take text, and there are no callbacks. | A prop cannot hold markup there. |
| 27 Nov 2026 | In Astro, and in Solid on the server, a Button in a Dialog's closing form becomes `submit` whether its `type="button"` was the default or written by hand. | Markup cannot tell the two apart. |
| 27 Nov 2026 | Solid ships as JSX under the `solid` export condition. Astro and Svelte ship as source. | Each framework's own compiler has to see it. |
| 27 Nov 2026 | Peer dependency ranges are the versions tested: React 19, Solid 2, Astro 7, Svelte 5.20. | |
| 28 Nov 2026 | In Svelte an element is handed over in a snippet. The holder offers the wiring through context and our component inside takes it. Nothing keeps count of who took it. | Counting broke a trigger that was swapped for another. |
| 28 Nov 2026 | In Svelte a Dialog does not retype the Button in its closing form and is not named from its heading. The consumer writes both; debug rule `IN011` outlines the first mistake. | Neither can be done without seeing what is inside. |
| 28 Nov 2026 | Angular is not a target until it exists. It would be directives on native elements. | An Angular component always has an element of its own, which is against "native element first". |

## Components

| Date | Decision | Why |
|---|---|---|
| 28 Nov 2026 | The multi-select is `<Select inMultiple inLabel="…">` with `<Option>`: a button, a `<fieldset popover>` of checkboxes and a count. | Without script the closed control cannot list what is ticked. A fieldset is a group without claiming a role. |
| 28 Nov 2026 | Drawer is a Dialog with one more class. Sides: the end edge by default, `inSide="start"` and `inSide="bottom"`. | As Menu is to Popover. |
| 28 Nov 2026 | A Tooltip opens on click, tap and Enter everywhere, and on hover and focus where the browser has `interestfor`. It is `popover` (auto), not `popover="hint"`. | Safari has no `hint`, and a manual popover can only be closed by script. |
| 28 Nov 2026 | A Switch carries the native `switch` attribute as well as `role="switch"`. | Safari draws and announces it natively. |
| 29 Nov 2026 | DatePicker is a styled `<input type="date">`, not a Popover holding a Calendar. | The native control works with a keyboard, a screen reader and on a phone. |
| 29 Nov 2026 | Calendar is a table with a radio for each day; its arrows and its month and year menus are links. | The date is submitted with a form, and without script a choice of month has to be a link. |
| 29 Nov 2026 | HoverCard is a popover opened by `interestfor` on its link. Without interest invokers the link is a plain link. | |
| 29 Nov 2026 | Component pages link to the spec of what the component prints, MDN, and the ARIA practice it follows or differs from, with the reason. | A bare link to a pattern would claim the component follows it. |
| 30 Nov 2026 | Every component has plain HTML to copy, in `snippets/`. | Plain HTML is a first-class way to use the library. |
| 30 Nov 2026 | Dialog and Drawer print a close button in the corner whenever they print their header. It is the last element, so the first field still takes focus. `inBackdrop="blur"` swaps the dark veil for a blurred one. | |
| 30 Nov 2026 | Ten components that only show something were added after shadcn's: Alert, Card, Empty, Item, Avatar, Kbd, Progress, Skeleton, Spinner, Pagination. What of shadcn's needs script (Tabs, Toast, Combobox, Command) was left out. | |

## Styling

| Date | Decision | Why |
|---|---|---|
| 26 Nov 2026 | 40 system tokens hold the whole look, and a test forbids raw values in component CSS. | Matching a design system is a matter of setting variables. |
| 26 Nov 2026 | The default style is generic, in the way shadcn's is. The package ships its own `DESIGN.md` and a theme skill. | It has to be easy to make yours, by hand or by an agent. |
| 27 Nov 2026 | Two cascade layers, `inert.recipes` and `inert.context`, beside tokens, base, components and debug. Component files do not import each other. | The stylesheets give the same result in any load order. |
| 27 Nov 2026 | Marks such as the chevron and the check are drawn in CSS. | They follow `--in-fg` and look the same in every engine. |
| 27 Nov 2026 | Reduced motion is enforced on each component, not only on `:root`. | A theme that set its own duration brought motion back. |
| 27 Nov 2026 | The support rule is enforced by lint. Every enhancement is named in `eslint.config.ts` with what happens without it. | |
| 27 Nov 2026 | Every token in a theme file has a comment saying what it controls. Ledger is the worked example. | A theme can be read and copied without the docs open. |
| 30 Nov 2026 | The default theme has colour: an indigo accent, neutrals with a trace of it. Button has `secondary`, `outline` and `link`, each worked out from `--in-accent`. | Still 40 tokens. |

## Rejected

| Date | What | Why |
|---|---|---|
| 25 Nov 2026 | Custom elements for the core components | A custom tag is not the native element: no focus, keyboard, form submit or `commandfor` without JS. |
| 25 Nov 2026 | HTML only, with framework components later | Developers used to components must be able to use them. |
| 26 Nov 2026 | Capitalised props as the marker (`Variant`) | Unusual; the prefix was preferred. |
| 26 Nov 2026 | Unmarked familiar names (`variant`, `onValueChange`) | Leaves the reader to work out what is native. `size` also collides with a native attribute. |
| 26 Nov 2026 | `onReturn` on Dialog | The name and its value were not self-explanatory. |
| 28 Nov 2026 | A `DialogClose` shortcut | One line of HTML already does it. |
| 28 Nov 2026 | Fieldset's `inLegend` | Not taken. A `<legend>` is written by hand. |
