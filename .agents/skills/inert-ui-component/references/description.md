# The description

`components/describe.ts` is the source of truth for the type. A description is data and holds no behaviour. Every framework version, the cheatsheet and the docs page's API tables come from it.

```ts
// components/badge.ts
import { component } from "./describe.ts";
import * as standards from "./standards.ts";

export default component({
  name: "Badge",
  standards: standards.badge,
  kind: "native",
  summary: "A small label, such as a status or a count.",
  element: "span",
  class: "in-badge",
  css: "badge.css",
});
```

Add the file to `components/index.ts`. The order there is the order of the exports. Several related descriptions may share a file and be exported as a list (`dialog.ts` holds Dialog, Drawer and the three Dialog parts).

## Fields

| Field | Meaning |
|---|---|
| `name` | PascalCase. The export's name in every framework. |
| `kind` | `native`, `enhanced` or `composed`. |
| `summary` | One sentence. Becomes the doc comment, the cheatsheet row and the docs. |
| `element`, `class` | The element printed and its `in-` class. |
| `css` | The stylesheet the component imports, relative to `css/`. |
| `builds` | Another component it is built on: it carries that class and loads that stylesheet too. Menu and HoverCard build on Popover, Drawer on Dialog, DatePicker on Input. |
| `attrs` | Default attributes, printed before the consumer's so theirs win. Button: `type="button"`. Checkbox: `type="checkbox"`. |
| `variants` | Prefixed prop to allowed values. `inVariant` renders `data-variant`; `inSide` renders `data-side`. Each value needs a `[data-…="…"]` rule in the CSS. With `whole: true` the prop is a count and takes any whole number: the CSS then has to read the attribute with `attr(data-… type(<integer>)`, in a custom property, and the values are the counts that keep a rule of their own for a browser that cannot. A Grid's `inCols` is the one today. |
| `callbacks` | Prefixed callback, the native event it wraps (`input` for what is typed, `change` for what is chosen), and what it hands back: `value`, `checked` or `open`. |
| `wires` | An element taken as a prop and pointed at the component. `"$id"` in its attrs is the component's id. `inTrigger` on Dialog, Drawer, Popover, Menu, HoverCard. |
| `opens` | A prop that opens and closes the component from code, through an effect. `inOpen` on Dialog and Drawer, and nowhere else: validation refuses it on anything but a `<dialog>`. |
| `parts` | The component wraps one control (its only child) and prints these around it. `describes` adds the part's id to `aria-describedby`; `marks` adds attributes to the control while the part is present. Field. |
| `adopts` | A default one of our components gets when placed inside this one. A Button in `<form method="dialog">` inside a Dialog gets `type="submit"`. |
| `namedBy` | The first of these elements inside gets an id and names the component with `aria-labelledby`, unless the consumer named it. |
| `inner` | Fixed markup printed before the children, such as a select's `<button><selectedcontent>`. |
| `label` | Text that labels a control by wrapping it: with the prop, the control and the text are printed inside `<label class>`. Checkbox, Radio, Switch. |
| `head` | Markup printed first from content props, so the consumer does not write it: `inTitle` and `inDescription` on Dialog, Drawer, HoverCard, Details, Alert, Card, Empty, Item. A part may name the component (`names`). It can also say where the children then go (`body`) and print a closing button last (`close`). |
| `composed` | The component is written by hand. Holds the one-sentence doc of each prop of its own. |
| `prints` | What the cheatsheet says it prints, for a hand-written component. |
| `standards` | The links on its docs page: the spec of what it prints first, then a pattern it follows or differs from. A part of another component (DialogBody) has none. |

Mapping rule for a variant: strip the `in`, lower-case the first letter, kebab-case the rest. `inLabelSide` would render `data-label-side`.

## Doc comments

Every prefixed prop has a `doc`. It becomes a doc comment that begins `inert-ui:`. Its first sentence says what the prop is, naming the thing. A boolean starts "Whether", a callback "Called with". At most one more sentence gives the default or what happens without it.

## Standards

`components/standards.ts` holds the links, written once with the helpers `spec`, `element`, `attribute`, `follows` and `differs`.

- The first standard is the spec of what the component prints.
- Allowed sites: the HTML spec (`html.spec.whatwg.org`), `www.w3.org`, MDN.
- A pattern the component does not follow on purpose is `differs`, with the reason in one sentence.
- `pnpm links` checks that every link answers and its anchor exists.

## What validation refuses

`components/validate.ts` runs before anything is generated and fails on:

- a name that is not PascalCase or is used twice;
- a stylesheet that does not exist, or has no rule for the class;
- a variant, callback, wire, part, label, head part or `opens` prop without the prefix;
- `opens` on an element that is not a `<dialog>`;
- a variant value with no rule in the CSS;
- a wire that never uses `"$id"`;
- a part, label or head body whose class has no rule;
- a label on an element that is not an empty one, or a head on one that is;
- a head part that names the component when `parts` do too;
- an adoption of something that is not a component;
- a standard on a site that is not allowed, one that differs without saying why, or a first standard that is not the spec;
- mixing `inner`, `parts` and adoption in one component. A component reads its children in at most one way.

If validation fails, fix the description or the CSS. Do not loosen `validate.ts` to let a component through.

## Describing a hand-written component

It still has a description, with `composed: { props: { … } }`: one sentence per prop of its own. Add `prints` where one element and one class do not say what it prints. The description stays the source for the cheatsheet, the validation, the docs page and the skills' tests.
