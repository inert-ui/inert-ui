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
| 12 Dec 2026 | 0.1.1 is the base 1.0 is built on. The library is four small things that compose: HTML holds the state, CSS and the tokens hold the look, the browser's own API does the behaviour, and script is the last and optional layer. Each can be used without the next. | Asked for by the maintainer: a foundation that lasts, as small tools do, for server pages and client apps alike. |
| 12 Dec 2026 | The optional script is commands, not custom elements. `inert-ui/commands` answers a few commands of the page's own (`command="--in-copy"`) for what HTML cannot do yet. A command of your own is one function, or the platform's `command` event with no module at all. | HTML already has the extension point: a button, `commandfor`, and a command that starts with `--`. The markup stays HTML, nothing wraps it, and it reads the same in every framework. This replaces the earlier proposal of a custom element around working markup. |
| 13 Dec 2026 | Layout is part of the library: Grid, Stack, Container and AspectRatio. They place what is inside them and draw nothing. | Other libraries count them and people look for them. They were left out of 0.1.1-alpha.0 as "not components", and the maintainer asked for them. |

## Naming

| Date | Decision | Why |
|---|---|---|
| 26 Nov 2026 | Everything that is not default HTML is prefixed with `in`: classes `in-`, variables `--in-`, props `in…`, callbacks `onIn…`. | Nobody, person or agent, has to work out what is native. |
| 26 Nov 2026 | A value callback hands back the value, next to the native events. Values are strings. | An option's `value` is a string in the DOM. |
| 28 Nov 2026 | The prefix stays, as a trade-off the README admits to. It is paid for by keeping the `in` list short: use a native attribute, with its native type, wherever one exists. | It reads a little odd, and it removes a question from every line. |
| 28 Nov 2026 | No shortcut component for one line of HTML. There is no `DialogClose`. | A Button in a closing form already closes the dialog. |
| 29 Nov 2026 | Prop comments begin `inert-ui:`. The first sentence says what the prop is; a boolean starts "Whether", a callback "Called with". | After Headless UI's API tables. |
| 13 Dec 2026 | `data-span="full"` goes on the thing itself, inside a Grid, and has no prop and no wrapper component. | A wrapper would be a second box around every Card that spans. A plain attribute passes through every component. |
| 13 Dec 2026 | A count is written as text, as HTML writes an attribute: `inCols="3"`, `inShow="2"`. | A variant prop is one of a list of values and renders `data-cols="3"`. One rule for every variant. |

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
| 12 Dec 2026 | One way to ask and one way to hear, for each of three kinds of state. Open: `inOpen` and `onInOpenChange`. Checked: the native `checked` and `onInCheckedChange`. Value: the native `value` and `onInValueChange`. The same on every component and in every framework. | A client app has to be able to use the library as easily as a server page does. A reader learns it once. |
| 12 Dec 2026 | `inOpen` and `onInOpenChange` on Popover and Menu, through `showPopover()` and `hidePopover()`. It is the same effect file as the dialogs', and still the only one. `onInOpenChange` on Details and Toast, which take the native `open`. | The second prop like `inOpen` was the maintainer's to decide (rule 7), and it was asked for as part of the state contract. HTML has no attribute that opens a popover either. |
| 12 Dec 2026 | A component that is a group of controls hears them as their event bubbles: `onInValueChange` on Tabs and Segmented reads the control that changed. | One callback on the group, not one on every radio. |
| 13 Dec 2026 | NumberField is a component: it takes one `Input` as its child and prints a button to either side, each a command pointed at the input. This replaces "a number field is an InputGroup and two commands" of 12 Dec. | The maintainer asked for it. The component writes the id and the two `commandfor`s, names the buttons for a screen reader, and hides them where scripting is off. |
| 13 Dec 2026 | Timeline, Steps, Chat and Sidebar repeat a part component (`TimelineItem`, `Step`, `ChatBubble`, `SidebarGroup`) that takes its text as props. DescriptionList and Tree take native children. None has an `inItems` form yet. | As Tabs and Segmented do. An `inItems` form is written by hand once per framework, and can be added later without breaking this one. |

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
| 13 Dec 2026 | The library's variables are typed in React's `style`: `types/react.d.ts` adds `--in-${string}` to `CSSProperties`. | Setting a token on one element is how a component is fitted to its place. It should not need a cast. Solid's types already allowed it. |
| 13 Dec 2026 | A description's default attributes may be numbers. `NUMERIC` names them (`maxlength`, `tabindex`), and each template writes them as its framework types them. | React and Svelte type them as numbers, and a description writes every value as text. |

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
| 12 Dec 2026 | Tabs are radios: a Tab, then its TabPanel, then the next Tab, and a flex row puts the tabs first. Segmented is a radio group. Toggle is a checkbox drawn as a button. None claims a role it cannot keep. | Arrow keys, form submission and the state come from the browser. A tab list or a toggle button would need script for each. |
| 12 Dec 2026 | The line under the picked tab and the thumb of a Segmented are one element each, anchored to the picked option with CSS anchor positioning, so they glide when another is picked. Without anchoring the option draws its own. | Anchor positioning with `anchor-scope` is Baseline since January 2026. |
| 15 Dec 2026 | In Firefox, and without anchoring, every tab has its own line and every segment its own thumb, clipped to it. One slides out as the next slides in. Firefox is told apart by `-moz-appearance`. | Firefox does not transition an `anchor()`, and no feature query asks for that. The check goes when Mozilla's bug 1924226 is fixed. |
| 12 Dec 2026 | A Toast is a `<dialog open>` that is not modal, printed by the server, in a fixed Toaster. Its close button is a `<form method="dialog">`. `inDismiss="auto"` fades it out on a CSS clock that stops while it is hovered or holds focus. | A dialog is the one element that is open at load with an attribute and closes with no script. A popover cannot be open when the page loads. |
| 12 Dec 2026 | Meter, ButtonGroup, InputGroup and ScrollArea are added. A ScrollArea's edges fade by a scroll-driven animation of a mask, with no fallback but sharp edges. A number field is an InputGroup and two commands. | Parity with Base UI and shadcn for what the platform can do. |
| 12 Dec 2026 | An Alert's tone is a small drawn mark, a faint tint and a border a shade toward the colour. The title stays in the text colour. `info` joins `danger`, `success` and `warning`. A Toast draws its tone the same way. | A block of colour reads as an error whatever it says. |
| 12 Dec 2026 | A Dialog's footer runs edge to edge under a line, on a tinted ground, and its title is larger and heavier. Both read tokens of their own. A closing form written straight into a Dialog is drawn as its footer. | Asked for by the maintainer. |
| 13 Dec 2026 | A Grid has no breakpoints. Its columns come from the narrowest a column may be (`--in-grid-min`, `inMin`) and the most there may be (`inCols`). Without `inCols` the columns stretch to fill the row; with it a short last row keeps its columns' width. | It fits the room it is in, not the screen, so it is right in a sidebar and in a dialog with nothing more to write. |
| 13 Dec 2026 | No span of two or three columns in a Grid. Only `data-span="full"`. | A grid that drops columns by itself cannot promise that two are there, and a span wider than the grid makes a column of its own. CSS cannot yet tell how many columns there are. |
| 13 Dec 2026 | A Rating is a range input drawn as stars, not a group of radios. | One native element. It can go back to none, takes half stars, and is the rating slider of the ARIA practices guide. The trade-off is in docs/components.md. |
| 13 Dec 2026 | An OtpField is one input drawn as cells, not an input for each digit. | Pasting, the code a phone offers, and a screen reader work as in any field. Moving from one input to the next would need script. |
| 13 Dec 2026 | A Tree is a list of `<details>` and does not take the `tree` role. A Carousel is a box that scrolls and has no buttons or dots. A Navbar is always one row, and its links scroll. | Each role or control would need script to keep its promise. |
| 13 Dec 2026 | A Steps marks only the current step, with `aria-current="step"`. The stylesheet draws the steps before it as done. | One attribute, which is also what a screen reader reads. Nothing to keep in step by hand. |
| 13 Dec 2026 | A Carousel is a region that takes focus by default (`role="region"`, `tabindex="0"`). | Without focus the keyboard cannot scroll it in every browser. A ScrollArea still leaves this to the consumer. |
| 13 Dec 2026 | BottomNav is added, and Toggletip is not. | A Tooltip already opens on a click, which is what a toggletip is. A bar along the bottom is what a phone needs with a Sidebar. |
| 14 Dec 2026 | Ambient and Halo are added: light, drawn by CSS, as decoration. An Ambient is a surface lit from one corner by a picture that is blurred until only its colours are left, or by one colour. A Halo is a ring around what it wraps, read from that thing's pixels with `backdrop-filter`. Both are composed, and neither is drawn in forced colours. | Asked for by the maintainer, after the header of a YouTube channel page. CSS cannot read a colour out of a picture, so an Ambient is handed the picture a second time and a blur does the rest. |
| 14 Dec 2026 | An Ambient takes its picture and its colour as variables in `style`, `--in-ambient-image` and `--in-ambient-color`, not as props. | It is how every other free value reaches a component, and the variables are typed in React and Solid. A prop that prints a variable would be a new thing for the generator to do in four frameworks. It can be added later without breaking this. |
| 14 Dec 2026 | An Ambient has four shapes (`inShape`: `cone`, `spot`, `beam`, `wash`) and goes to any corner (`inTo`). The corners are named by their block and inline side, such as `bottom-end`, and change sides where the page reads from right to left. | Asked for by the maintainer. Every other side in the library is logical. |
| 14 Dec 2026 | An Ambient drifts unless `inMotion="still"` or reduced motion holds it. Only `scale` and `opacity` are animated, from the corner the light leaves and never below its size. | The maintainer asked for a light that is less intrusive and more hypnotizing, and approved the prototype with the drift on. Scaled from that corner the edges of the surface stay covered; turning it would uncover them. |
| 14 Dec 2026 | An Ambient's masks are measured on its surface and painted over all of its blurred box, nine times the surface's size. The light always leaves a corner: a variable that moved its centre, `--in-ambient-at`, was written and taken out before release. | Playwright's WebKit cuts what a blur reads to where a mask on the same element is painted, which left the light weak at its corner. Painted over the whole box, the three engines agree. A position given against the surface cannot be worked out on the larger scale, and a second element inside every Ambient, which would also have solved it, costs the developer a line of markup. |
| 14 Dec 2026 | A Halo is the root of what its ring reads, by a filter that changes nothing (`filter: opacity(1)`). The ring blurs what the Halo holds and is laid over the page as light. | Without it the ring blurred the page around the Halo, the text beside it included. |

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
| 12 Dec 2026 | Still 40 system tokens. `--in-ease-spring` takes the place of `--in-backdrop-blur`, which is now read with a fallback. | The count is what the README and the site say, and it is a budget. The blur was read in one place and can be worked out from `--in-space`. |
| 12 Dec 2026 | Optional tokens: a stylesheet may read a token that is declared nowhere, with its fallback written where it is read. Role tokens are read across components (`--in-overlay`, `--in-info`, `--in-heading-font`, `--in-duration-slow`, `--in-motion`, `--in-press`). Component tokens belong to one (`--in-dialog-footer-bg`). | Finer control without a longer list to learn. Nothing is worked out ahead on `:root`, so an element that sets a token restyles what is inside it. The fallback reads as documentation in the browser's inspector. |
| 12 Dec 2026 | `docs/tokens.md` is written from the CSS by `pnpm tokens`. A test fails when it is out of date, or when one token has two fallbacks. | A list kept by hand goes stale. |
| 12 Dec 2026 | Motion is one curve and two speeds. `--in-ease` is `cubic-bezier(0.2, 0.8, 0.2, 1)`. A state arrives in `--in-duration` and leaves in `--in-duration-slow`, 2.5 times as long: the short time is on the state's rule and the long one on the resting rule. A surface leaves faster than it came. What lands uses `--in-ease-spring`. Only named properties are transitioned. | From the thread the maintainer gave: the curve matters more than the keyframes, 150ms in and 400ms out, and `transition: all` is the giveaway of a default. |
| 12 Dec 2026 | Reduced motion turns movement off and keeps the fades. `--in-motion` is the one dial every distance and every moving duration is multiplied by, and `base.css` sets it to `0` on each component. It replaces setting `--in-duration` to near zero. | It answers the roadmap's open question: a fade is not motion, and losing it made an open dialog pop. A theme still cannot bring movement back. |
| 13 Dec 2026 | `--in-gap` is a role token: the gap of every Grid and Stack. `inGap` is a share of it. | One variable changes the rhythm of a whole page. |
| 13 Dec 2026 | A variant never sets a token that is read with a fallback. It sets the property itself, or a working value registered with `@property` as not inherited. | A custom property is inherited. A Stack with `inGap="xl"` handed its gap to every Stack inside it, and a Grid with `inMin="none"` to every Grid inside it. |
| 13 Dec 2026 | A Grid and an AspectRatio are as wide as their place (`inline-size: 100%`). | Left to itself in a flex row, or in a column that does not stretch, a block is as wide as what it holds. A Grid whose columns come from its width was one column there, and an AspectRatio had no width at all. |
| 13 Dec 2026 | The rules of Prose for plain elements are in the base layer, and skip any element with a class. | A component placed in the text keeps its own look whatever the load order. |
| 13 Dec 2026 | The star of a Rating is an SVG in a data URL, used as a mask, and `--in-rating-shape` replaces it. | A mask has a shape and no colour, so no raw colour enters the stylesheet. CSS cannot draw a row of stars another way. |
| 13 Dec 2026 | A Stat's icon is a part, StatIcon, with `inVariant` for its tile and `inPosition` for its place. It is not an `inIcon` prop. | Asked for by the maintainer. A prop that holds an `<svg>` cannot be passed in Astro or Svelte, where a content prop is text. A part is written the same in every framework and in plain HTML. |
| 13 Dec 2026 | A select is pressed like a button: it gives by `--in-press`. | A multi-select's control is a button and already did, so the two selects of one form differed. |
| 13 Dec 2026 | `--in-interest-delay` sets how long a Tooltip and a HoverCard wait before they open on hover. Until it is set the wait is the browser's. | The wait is right as a default: a pointer crossing the page opens nothing. One variable changes it for a whole app, in place of `interest-delay-start` on every button. |
| 13 Dec 2026 | A Steps is as wide as its place, and a step is never narrower than its words. | From nothing, a step's line was drawn through its words where the list was narrow, as in a row of other things. |
| 17 Dec 2026 | `inCols` will take any whole number, not only `1` to `6`, once a Grid reads `data-cols` with typed `attr()`. Until then it stays `1` to `6`. | Asked by the scout report of 17 Dec 2026 (#46) and agreed by Vlad. It waits for a linter that can parse `type(<integer>)`: see "What Safari 27.3 brought" in `platform.md`. |
| 17 Dec 2026 | A Dialog and a Drawer print `closedby="any"`: a click outside closes them. A ConfirmDialog prints `closedby="closerequest"`. The attribute is native, so writing another value wins. | Safari 27.3 has `closedby`, so it meets the support rule, and an older browser ignores it. A click outside is what people expect of a modal. A ConfirmDialog wants an answer. Decided by Vlad on the scout report of 17 Dec 2026 (#46). |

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
| 12 Dec 2026 | Registering the colour tokens with `@property` | A registered colour resolves `light-dark()` where it is declared, so a dark section inside a light page would stay light. |
| 12 Dec 2026 | A whole palette worked out from one seed colour on `:root` | A value worked out on `:root` does not follow a token set further down, so a part of a page could not have its own accent. |
| 12 Dec 2026 | An ARIA tab list, and a toggle button with `aria-pressed` | Each needs script to keep its promise. Radios and a checkbox keep theirs. |
| 13 Dec 2026 | A Navbar's or a Sidebar's `inItems`, and a responsive `inCols={{ sm: 1, lg: 3 }}` | The first would be written by hand in four frameworks before anyone asked. The second is breakpoints, which the Grid is built not to need. |
| 13 Dec 2026 | Buttons and dots on a Carousel through `::scroll-button()` and `::scroll-marker` | Limited availability, and they have to be placed with anchor positioning. It stays on the roadmap as an enhancement. |
