---
name: inert-ui-dx
description: Use when refactoring components to a framework, when designing a new component. This skill shows how to reduce unnecessary boilerplate code by precise use of props which abstract away verbose HTML/CSS prop-value pairs for framework use like React. Examples are in JSX, but can be generalized to anything. Main principle is less is more.
metadata:
  internal: true
---

# Developer experience: less is more

A framework component should spare its user every piece of HTML or CSS that can be worked out for them. If a verbose HTML or CSS pairing can be abstracted away in a prop easily, it should be.

If a prop can be hidden away, or be part of JSX or another framework's internal API, make it so. Example: a HoverCard can have `inTitle` and `inSubtitle` props.

## No unnecessary boilerplate or overhead

Example with `id` and `commandfor`:

```tsx
// Bad: verbose HTML, with an id written twice.
<Dialog id="edit">…</Dialog>
<Button commandfor="edit" command="show-modal">Add subscriber</Button>

// Good: the Button gets the id from the inTrigger prop.
<Dialog id="edit" inTrigger={<Button inVariant="primary">Add subscriber</Button>}>
  …
</Dialog>
```

## Prefer props as JS objects, not HTML

We want people and agents to work in JSX, not in repeated HTML structure. Where a component prints a repeated structure, such as a table's headings and rows, it takes the data and prints the markup.

```tsx
// Bad: repetitive HTML structure.
<Table>
  <thead>
    <tr>
      <th scope="col" aria-label="Select" />
      <th scope="col" aria-sort={descending ? "descending" : "ascending"}>
        <a href={`?dir=${descending ? "asc" : "desc"}`}>Name</a>
      </th>
      <th scope="col">Plan</th>
      <th scope="col" data-align="end">
        Messages
      </th>
    </tr>
  </thead>
  <tbody>
    {rows.map((row) => (
      <tr key={row.id}>
        <td><Checkbox name="ids" value={row.id} aria-label={`Select ${row.name}`} /></td>
        <th scope="row">{row.name}</th>
        <td>{row.plan}</td>
        <td data-align="end">{row.messages}</td>
      </tr>
    ))}
  </tbody>
</Table>

// Good: each column says its heading and what it shows for a row, in one place.
<Table
  inBody={rows}
  inHead={[
    { content: "Select", hideLabel: true, cell: (row) => <Checkbox name="ids" value={row.id} aria-label={`Select ${row.name}`} /> },
    { content: "Name", sort: descending ? "descending" : "ascending", href: `?dir=${descending ? "asc" : "desc"}`, rowHeader: true, cell: (row) => row.name },
    { content: "Plan", cell: (row) => row.plan },
    { content: "Messages", align: "end", cell: (row) => row.messages },
  ]}
/>
```

How the objects are shaped, and why:

- **Keep what belongs together in one place.** A heading and the cells under it are one column, so a column says both: its heading and a `cell` that shows it for one row. Do not make the reader pair a heading with a cell by counting positions in two lists. Positional rows (lists of cells) are fine only for small static tables where the pairing is obvious.
- **Data in, types through.** Let the consumer pass their own items (`inBody={rows}`) and type every callback from them. In React and Solid the component is generic, so `cell: (row) => row.nmae` is an error with no annotation. Prove it with a `@ts-expect-error` type test. In Vue the component is generic too. Where a framework cannot infer it, say what to write: in Svelte the snippet's parameter type (`{#snippet name(row: Row)}`), in Astro the callback's (`cell: (row: Row) => row.name`), typed so that leaving it out is an error rather than a silent `any`.
- **A plain value is the common case.** A cell that needs no settings is just its content: `"Plan"`, `row.name`, an element. No object, no key.
- **`content` holds what a cell shows, not `children` and not `label`.** `children` is React's way of passing content; Svelte uses snippets, Vue uses slots and an Astro prop holds text only, so a prop named after one framework's mechanism does not travel. `label` reads wrong for a cell that holds a checkbox or a badge. `content` fits every cell in every framework.
- **Settings are in our words, and the component works out the attributes.** Write `align: "end"`, `sort: "ascending"`, `href`, `hideLabel: true`, `rowHeader: true`, not `data-align` or `aria-sort`. These are camelCase like any prop of ours.
- **Native attributes keep their native names.** Any other key on a cell or a row is an attribute, spelled as the framework spells it on an element: `"aria-describedby"`, `id`, `colSpan` in React. Do not invent `ariaLabel` or `dataAlign`: React and Solid write `aria-*` and `data-*` hyphenated, and a camelCased copy would be the one place that differs.
- **Settings that belong to a column are given once.** `align` and `rowHeader` on a heading apply to every cell below it, so rows stay plain lists. A cell can still override: `{ content: "Ask", align: "start" }`.
- **A row with attributes is `{ cells, ...attributes }`**, such as `id`, or `key` in React.
- **One way to give the rows.** `inBody` and children are exclusive, and the types say so. Without `inHead` and `inBody`, the children are the whole table, for what the data form cannot say.
