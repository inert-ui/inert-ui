# Spec: the generator (layer 2)

Turns one description per component into a typed component for each framework. Read `architecture.md` first for the reasoning; this doc is the contract.

## Principle

A generated component does three things and nothing else:

1. Prints the element from `html/`, with its class.
2. Maps prefixed props to attributes.
3. If a callback is passed, attaches one handler that reads a value and calls it.

4. Wires what it holds: an element handed over as a prop, the one control it wraps, or our components placed inside it. It writes the ids and attributes that tie them together, and only where the consumer wrote none.

No state, no effects, no context, no refs of its own. If a component seems to need any of those, stop and raise it. An id is not state: React's `useId` and Solid's `createUniqueId` are allowed, and only for wiring.

The one exception is `opens` in a description, which is `inOpen` on the dialogs: an effect in one file per framework, created only when the prop is passed. "No open state" in `architecture.md` has the whole of it.

## The description

The type lives in `components/describe.ts`; that file is the source of truth and this is a copy of its shape.

```ts
interface Description {
  /** PascalCase. The export's name in every framework. */
  name: string;
  kind: "native" | "enhanced" | "composed";
  /** One sentence for doc comments, the cheatsheet and the docs. */
  summary: string;
  /** The element to print, and its class. */
  element: keyof HTMLElementTagNameMap;
  class: `in-${string}`;
  /** The stylesheet the component imports, relative to css/. */
  css: `${string}.css`;
  /** Prefixed prop to allowed values. `inVariant` renders `data-variant`. */
  variants?: Record<`in${string}`, { values: readonly string[]; whole?: true; doc: string }>;
  /** Prefixed callbacks. Each is attached only when it is passed. */
  callbacks?: Record<`onIn${string}`, { event: string; read: "value" | "checked" | "open"; doc: string }>;
  /** Elements the component takes as a prop and points at itself. "$id" is the component's id. */
  wires?: Record<`in${string}`, { place: "before" | "after"; attrs: Record<string, string>; doc: string }>;
  /** A prop that opens and closes the component from code. Only a `<dialog>` has one: `inOpen`. */
  opens?: { prop: `in${string}`; doc: string };
  /** Fixed markup printed before the children, such as a select's button. */
  inner?: readonly { element: string; children?: readonly Inner[] }[];
  /** Default attributes. The consumer's own override them. Button: `type="button"`. */
  attrs?: Record<string, string>;
  /** The component wraps one control, its only child, and prints these parts around it. */
  parts?: Record<`in${string}`, {
    element: string; class: `in-${string}`; place: "before" | "after";
    attrs?: Record<string, string>;      // "$id" is the control's id
    describes?: string;                  // id `<control id>-<this>`, added to aria-describedby
    marks?: Record<string, string>;      // on the control while the part is present
    doc: string;
  }>;
  /** Defaults for our components placed inside this one, where the consumer set none. */
  adopts?: readonly {
    component: string;
    inside: { element: string; attrs: Record<string, string> };
    attrs: Record<string, string>;
    doc: string;
  }[];
  /** The first of these elements inside names the component: it gets an id, the component gets aria-labelledby. */
  namedBy?: { elements: readonly string[]; doc: string };
}
```

Mapping rule for variants: `inVariant` renders `data-variant`, `inSize` renders `data-size`. Strip the `in`, lower-case the first letter, kebab-case the rest.

`Button` is the one component with a default attribute, `type="button"`, so that it never submits a form by accident. Dialog's `adopts` rule turns it into `type="submit"` inside `<form method="dialog">`, which is what makes `<form method="dialog"><Button>Cancel</Button></form>` close the dialog.

A component reads its children in at most one way: `inner`, `parts`, or `adopts` with `namedBy`. Validation rejects a mix until a component needs one.

Not built yet, add when a component needs it: `extends` for shortcuts.

**No code is kept as a string.** A template prints a component from its description, and that is all it prints: props, attributes, and calls. The logic those calls run is in ordinary files in `generator/runtime/`, which the generator copies next to the components: `elements.ts` for React (`mapElements`, `adopt`, `name`, `tie`), `wire.ts` for Solid, and `markup.ts` for Solid on the server and for Astro. They are type-checked, linted and formatted where they are written, and the rule against state (rule 7) is linted there too. The fixed text of the cheatsheet is `generator/cheatsheet.md`, a Markdown file with one line where the table goes. Before this, each of them was a whole file inside a template string with every backtick escaped, and React's Dialog and Field had their logic printed into each component.

**Written by hand.** A description holds one element with one class. Some components do not fit that and have `composed` in their description: ConfirmDialog, which is a fixed layout of other components; Select with its Option, which print other markup altogether when the Select has `inMultiple`; Table and Accordion, which print their structure from data; Tooltip, whose trigger may be text; and MenuItem, which prints a form around itself when it has `action`. Their source is in `generator/composed/<framework>/`, one file per framework, and the generator copies it into `generated/`. The description stays: the cheatsheet, the validation and the skills' tests read it, and `prints` says what the cheatsheet shows for it. The contract tests hold a hand-written component to its fixture exactly as they hold a generated one.

Validation, in `components/validate.ts`, each a hard failure before anything is generated:
- A name that is not PascalCase, or used twice.
- A stylesheet that does not exist, or has no rule for the class.
- A variant, callback or wire key without the prefix.
- A variant value whose `[data-…="…"]` selector is not in the component's CSS or the recipes it imports.
- A wire that never uses `"$id"`.
- A part without the prefix, or whose class has no rule in the CSS.
- An adoption of something that is not a component.

## Templates

A template is a function from a resolved description to source text. One per framework, each small. What each must encode:

| Concern | React | Solid 2 | Astro |
|---|---|---|---|
| Props | Destructure; rest goes to the element | Never destructure; `omit(props, …keys)` | Destructure `Astro.props` |
| Attributes | In order on the element | In order on the element | Merged into one object first: Astro prints a written and a spread attribute side by side |
| Class | `className`, joined string | `class={[base, props.class]}` | `class:list={[base, className]}` |
| Children | In the rest props | In the rest props | `<slot />`, with nothing between it and its tag |
| Fixed markup | HTML inside its element, left to the browser | JSX elements | HTML through `set:html` |
| Callback | Wrap the native handler | Wrap the native handler | Not applicable: Astro components render on the server only |
| An element handed over | A prop; `cloneElement` | A prop; attributes written on what was rendered | A named slot; attributes written into its markup |
| Ids | `useId()` | `createUniqueId()` | Counted per request |
| Types | `ComponentProps<"el">` from `react` | `ComponentProps<"el">` from `@solidjs/web` | `HTMLAttributes<"el">` from `astro/types` |
| CSS | `tokens.css`, `base.css`, then its own | same | same, in the frontmatter |
| Shipped as | Compiled JavaScript | JSX with types removed, under the `solid` condition | `.astro` source |

Order of attributes on the element: defaults first, then the consumer's rest props, then the class, then the `data-*` attributes. The consumer can override a default such as `type`, and can never accidentally remove the class.

### Wiring

For `wires: { inTrigger: { place: "before", attrs: { commandfor: "$id", command: "show-modal" } } }`, React:

```tsx
export function Dialog({ inTrigger, id, className, ...rest }: DialogProps) {
  const autoId = useId();
  const target = id ?? autoId;
  return (
    <>
      {inTrigger ? cloneElement(inTrigger, { commandfor: target, command: "show-modal" }) : null}
      <dialog {...rest} id={target} className={className ? `in-dialog ${className}` : "in-dialog"} />
    </>
  );
}
```

With no `inTrigger` the component prints the element alone and only uses the id it was given. The forms for the other frameworks are in "Wiring" in `architecture.md`.

### Parts, adoption and naming

`parts` generates a component like Field: it takes one element as its child, clones it with an id and the aria attributes, and prints each part whose prop has content. `adopts` and `namedBy` generate a walk over the children with `mapElements`, a helper written once to `generated/react/elements.ts`. The walk keeps a single child single, so a Field inside a Dialog still receives one control. "Wiring" in `architecture.md` has the rule, the React mechanism and its limit.

### Callbacks

Attach a handler only when the callback is passed. Always call the consumer's own native handler first.

React, for `onInValueChange: { event: "change", read: "value" }`:

```tsx
export function Select({ inSize, onInValueChange, onChange, className, children, ...rest }: SelectProps) {
  return (
    <select
      {...rest}
      className={className ? `in-select ${className}` : "in-select"}
      data-size={inSize}
      onChange={onInValueChange ? (e) => { onChange?.(e); onInValueChange(e.currentTarget.value); } : onChange}
    >
      <button><selectedcontent></selectedcontent></button>
      {children}
    </select>
  );
}
```

A component that receives a function prop must be rendered from a client component in React; that is React's rule, not ours. With no callback passed it remains valid as a Server Component, so the file carries no `"use client"`. `inOpen` follows the same rule, by our choice: a Server Component that passes it gets an error that says so.

Astro components accept no callbacks. An Astro user who wants one uses a framework island or a script of their own.

### Typing

- Every prefixed prop gets a doc comment beginning `inert-ui:`, taken from `docs` in the description. After the prefix, the first sentence says what the prop is, naming the thing, not "it"; a boolean starts "Whether", a callback "Called with"; at most one more sentence gives the default or what happens without it. The composed components' hand-written comments follow the same rule.
- Variant values are a union of string literals. A variant with `whole` is a count and takes any whole number as text, typed `` `${bigint}` ``: a Grid's `inCols`.
- `onInValueChange` is typed `(value: string) => void`, or `(values: string[]) => void` on a component whose reader is `values`.
- A wrong variant value must be a type error. Add a type-level test for it.

## Output

```
generated/
  react/   Button.tsx … elements.ts index.ts
  solid/   Button.tsx … wire.ts markup.ts index.ts tsconfig.json
  astro/   Button.astro … markup.ts index.ts
```

`generated/` is build output and is not committed. `pnpm generate` writes it; `pnpm typecheck` and `pnpm test` run it first. Each file is formatted with Prettier, so the source reads like something a person wrote. `index.ts` re-exports every component and its props type.

## Tests

1. **Contract test.** For every component and every framework: render on the server with representative props, normalise whitespace, attribute order and entities, and check that the result appears in the fixture in `html/`. In place for React: `tests/unit/react.test.tsx`.
2. **Description test.** Every description passes validation, and validation catches a wrong one. In place: `tests/unit/descriptions.test.ts`.
3. **Type test.** A known-bad variant fails to compile; a known-good one compiles. In place for React: `tests/unit/react.types.tsx`, checked by `pnpm typecheck` through `@ts-expect-error`.
4. **No-warning test.** The framework renders our markup, new attributes included, without a warning. In place for React.
5. **Callback test.** The callback gets the value after the consumer's native handler, and nothing is attached unless a callback is passed. In place for React at the unit level, and in the app tests in a browser.
6. **Single-import test.** An app per toolchain installs the packed tarball and imports one line; a browser checks that the page has the components' styles in a production build and under server rendering. In place for Next.js, Astro, Solid 2 in start mode and Vite with React: `tests/apps/served.spec.ts`. Dev mode is not in the run yet.
7. **Hydration test.** The same apps, with scripting on: the page is taken over without an error or a warning, the callbacks hand back values, and the wiring is still there. `tests/apps/hydrated.spec.ts`.

The contract, type, no-warning and callback tests exist per framework: `tests/unit/react.test.tsx`, `tests/solid/`, `tests/astro/`.

## Found for React (27 Nov 2026, React 19.2 and 19.3, `@types/react` 19.3)

- `commandfor`, `command` and `interestfor` are not in React's typings. `types/react.d.ts` declares them, in lower case: React passes an unknown lower-case attribute to the DOM as written, and warns on the camel-case `commandFor`.
- `closedby` is already typed. `selectedcontent` is not an element React's typings know; it is declared in the same file.
- `useId` and `cloneElement` both work when rendering on the server, which is all `inTrigger` needs.
- Rich markup inside `<select>` (`<button>`, `<selectedcontent>`, `<small>` in an option) renders on the server without a warning. Hydration on the client has not been tried.

## Found for Astro (27 Nov 2026, Astro 7.4)

- **A written attribute and a spread one are printed side by side.** `<button type="button" {...rest}>` with `type="submit"` in `rest` printed both. The template merges everything into one object in the script and spreads that.
- **A line break between a tag and its slot is a text node.** Formatted the usual way, a Button printed a line break before and after its text, which shows as a space inside a badge. The template is printed exactly and only the script above it goes through Prettier. A test compares the output character for character.
- **The compiler drops the closing tag of `<selectedcontent>`.** It treats the element as void. Chrome parses `<button><selectedcontent></button>` to the same tree, so a consumer's own markup still works, but our Select prints its fixed markup through `set:html` to match the contract exactly.
- **Rich options survive the compiler:** `<small>`, a Badge and `<legend>` inside `<optgroup>` all come through.
- **A component placed in a named slot receives `slot` as a prop** and prints it. The wiring takes it off.
- **There is no id helper.** Ids are counted per request, keyed on `Astro.locals` in a `WeakMap`, so nothing is written onto the consumer's object.
- **Types need Astro's own checker.** `tsc` cannot read an `.astro` file. `astro check --root tests/astro` checks the generated components and a type test.
- **`astro preview` starts a background process and returns.** The app tests serve the static build with `scripts/static.ts` instead.


## Svelte 5: what the template had to learn

Built on 28 Nov 2026. `generator/svelte.ts` prints one `.svelte` file per component, shipped as source like Astro's.

- **A component cannot see what it holds.** A snippet is opaque on the server and in the browser, so nothing can be walked or rewritten. Wiring goes through context: `offer` and `take` in `generator/runtime/context.ts`. The rule is by element: a component that prints a `<button>` takes a trigger's attributes, and one that prints an `<input>`, a `<select>` or a `<textarea>` takes a Field's.
- **`adopts` and `namedBy` are not generated.** A Dialog cannot find its closing Button or its heading. The template ignores both rules, and the docs tell the consumer to write them.
- **An interface cannot extend `SvelteHTMLElements["button"]`,** only a named type. Each file names it `Native` first.
- **Nothing is printed inside a `<textarea>`.** Svelte does not allow a snippet there; its text is `value`.
- **Ids come from `$props.id()`,** which is the same on the server and in the browser. It needs Svelte 5.20.
- **The template is printed exactly,** as Astro's is: a line break between a tag and its content would be content. Attributes are on lines of their own inside the tag, where a break means nothing.
- **SvelteKit 3 has no `svelte.config.js`.** Its options go to `sveltekit()` in `vite.config.ts`, and `tsconfig.json` extends `$app/tsconfig`. The test app is prerendered and served as static files, then hydrated.
- **The rich select hydrates clean.** The browser fills `<selectedcontent>` before Svelte arrives, and Svelte does not object.

## Vue 3: what the template had to learn

Built on 1 Jan 2027. `generator/vue.ts` prints one file of TypeScript per component: a render function, compiled to plain JavaScript like React's.

- **Only the `in` props are declared.** Every native attribute arrives in `attrs` and is spread on the element, with `inheritAttrs: false`. The props are declared by name, in a list, so a boolean written with no value, `<Dialog inOpen>`, arrives as an empty string: `flag` reads it.
- **A declared prop may be written with a dash.** `in-variant` and `inVariant` are the same prop. An undeclared one would not be, which is one more reason to declare them.
- **An absent child is left out, not printed.** Vue prints a comment for `undefined` among an element's children. `list` and `together` drop them.
- **A slot's content is wrapped in comments,** `<!--[-->` and `<!--]-->`, as Vue's own `<slot>` does. The contract tests read past them.
- **A component given children that are not a function warns.** Inside the library a child component's content is passed as `() => content`.
- **`h()` does not take `null` as children,** and `exactOptionalPropertyTypes` refuses `key: undefined`.
- **The slots are named in the options:** `slots: Object as SlotsType<DialogSlots>`. From the setup function's own parameter they are not inferred.
- **A generic component keeps its type parameter.** A Table's rows reach each column's `cell` because its setup function is written `<Row,>(props: TableProps<Row>, …)`.
- **A slot cannot name that type parameter.** A component's slots are named in its options, outside the function that knows `Row`, and from the function's own parameter they are not inferred. So the Table is given a written type, `TableComponent`, whose slots are `TableSlots<Row>`: a slot a column names is given the row, with no type written in the template.
- **Vue's checker reads a listener apart from the props beside it.** Against a union of two forms of props, a listener in a template has no type for its parameter, though the same line in JSX has. So the Select is one generic interface, `SelectPropsOf<Many>`, with `Many` read from `inMultiple`, and is given a written type too. A conditional type around the whole props did not work: JSX infers from the instance's `$props`, which Vue maps, and the answer was lost.
- **The type tests are written twice.** `tests/vue/vue.types.tsx` is JSX, and `tests/apps/vue/src/Types.vue` is a template, read by `vue-tsc` with `strictTemplates`. The second found what the first could not see: the two points above.
- **`v-model` on a `<select>` is not a value.** A server prints no chosen option from `value`, and Vue does not set it when it takes the page over. The chosen Option is marked `selected`.
- **The rich select hydrates clean.** Its button is printed with `innerHTML`, which Vue leaves alone when it takes the page over.
- **Vue 3.5 does not know `<search>` and `<selectedcontent>`.** In a template each needs `isCustomElement`. In a render function a tag is a string and needs nothing.
- **Vue's compiler warns about `<legend>` in `<optgroup>`.** It is valid in a select the browser styles.
- **The development build says nothing.** The test app was built and hydrated with it by hand. The app tests run the production build.
- **Nuxt 4 builds and runs it** with nothing in `nuxt.config`, checked by hand: see `no-css.js` in "Node and the stylesheets" in `tooling.md`.
- **Where it ran.** The test app's 33 tests, `inOpen` and `v-model` among them, pass in Chromium, Playwright's WebKit and Firefox in CI, on Vue 3.5.49 (1 Jan 2027). Vapor mode was not tried.

## Found for Solid 2 (27 Nov 2026, Solid 2.0.4)

- `omit`, `children`, `createMemo` and `createUniqueId` are all a component needs. `ComponentProps` and `JSX` come from `@solidjs/web`.
- **`commandfor`, `command`, `closedby` and `<selectedcontent>` are typed.** `interestfor` is not; `types/solid.d.ts` declares it.
- **`onChange` is the native event in Solid,** which fires when a text field loses focus. A text control's value callback is described by its real event, `input`; the React template maps that to React's `onChange`.
- **A consumer's handler can be a function or a pair,** `[handler, data]`. The generated handler calls either form first, then the callback.
- **Whether a handler is attached is decided by `"onInValueChange" in props`,** which reads nothing reactive.
- **A prop that holds an element creates it each time it is read.** A component reads such a prop once, through `children()`.
- **The Vite plugin compiles a dependency only if the app's own `package.json` lists it** and it has a `solid` export condition. Unpacking a package into `node_modules` by hand is not enough.
- **Solid 2 has no SolidStart to install.** The Vite plugin's start mode is in its place; that is what `tests/apps/solid` uses.
- **The server compiler is chosen by the test environment.** A Vitest project with `environment: "node"` gets server output with no hydration keys, which is what the contract tests compare.

## Found in the apps (27 Nov 2026)

- **React cannot hydrate a select that holds `<selectedcontent>`.** The browser fills it with a copy of the chosen option while parsing, before React runs. React finds children it did not render, reports error 418 and renders the whole root again. The React template now prints the fixed markup inside a select as HTML, with `dangerouslySetInnerHTML` and `suppressHydrationWarning` on the button, so React leaves it to the browser. The chosen option still shows after hydration and after a change.
- **Solid hydrates the same select without a complaint.**
- **Next.js 16 takes a dependency that imports CSS,** in a Server Component, with no configuration. Its client bundles contain none of the library.
- **Node cannot import a stylesheet,** and a server-rendered Vite app has Node load its dependencies. Solved in the package: the React build imports `#css/*`, which resolves to nothing for Node alone. See `spec/tooling.md`.
- **Vite's library mode would break the single import.** It writes imported CSS to one separate file and removes the imports from the JavaScript. Checked on Vite 8.4.

## Known unknowns

- Real Safari. Everything in "Found in the apps" passes in Chromium, Playwright's WebKit and Firefox in CI; only Chromium was run locally.
- Solid: whether content that streams in later is wired once the browser has hydrated it. The server does not wire it.
- A precompiled Solid build for tools that do not know the `solid` condition.
- Angular.
