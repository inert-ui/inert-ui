<!--
  Part of inert-ui. Written by hand, once per framework: with `inHead` or
  `inBody` it prints the head and the body itself, which one description cannot
  say. It is held to html/table.html like the rest.
-->
<!--
  @component
  inert-ui: A data table. Give `inHead` the headings and `inBody` the rows, or the rows as children, or write the whole table inside it. Column settings on a heading, such as `align`, apply to the cells below it. A row is pressed as the checkbox in its first cell. Prints `<table class="in-table">`.
-->
<script lang="ts" module>
  import type { Snippet } from "svelte";
  import type { SvelteHTMLElements } from "svelte/elements";

  /** The content of a cell: text, or a snippet. */
  export type TableContent = string | number | Snippet;

  /** Settings in our words. The Table works out the attributes. */
  interface Column {
    /**
     * The alignment of the content: `end` for numbers. On a heading it applies
     * to the whole column; `start` on a cell undoes that.
     */
    align?: "start" | "end" | undefined;
  }

  /** A heading with settings. Any other key is an attribute of the `<th>`. */
  export interface TableHeading
    extends Column,
      Omit<SvelteHTMLElements["th"], "align" | "content" | "children"> {
    content: TableContent;
    /** The order the column is sorted in, if any: `ascending` or `descending`. Shows an arrow and sets `aria-sort`. */
    sort?: "ascending" | "descending" | undefined;
    /** The address the heading links to, such as the one that sorts by this column. */
    href?: string | undefined;
    /** Whether the heading is hidden and only names the column for screen readers, as for a column of checkboxes. `content` must be text. */
    hideLabel?: boolean | undefined;
    /** Whether the cells of this column name their rows, as the first column of names usually does. */
    rowHeader?: boolean | undefined;
    /**
     * Whether this is the column of what can be done with a row, such as its
     * Edit and Remove buttons. Its cells are as narrow as their buttons, never
     * select the row, and stay in view at the end while a wide table scrolls sideways.
     */
    actions?: boolean | undefined;
    /** With `actions`: `false` leaves the column in its place when the table scrolls sideways. */
    sticky?: boolean | undefined;
  }

  /** A body cell with settings. Any other key is an attribute of the cell. */
  export interface TableCell
    extends Column,
      Omit<SvelteHTMLElements["td"], "align" | "content" | "children"> {
    content: TableContent;
  }

  /** A row with attributes: its cells, and anything a `<tr>` takes. */
  export interface TableRow extends Omit<SvelteHTMLElements["tr"], "children"> {
    cells: readonly (TableContent | TableCell)[];
  }

  /** A column that makes its own cells: a heading, and a snippet that shows it for one row. */
  export interface TableColumn<Row> extends TableHeading {
    /** The content of this column's cell for one row: a snippet that takes the row. */
    cell: Snippet<[Row]>;
  }

  type PlainRow = readonly (TableContent | TableCell)[] | TableRow;
</script>

<script lang="ts" generics="Row">
  import "../../css/tokens.css";
  import "../../css/base.css";
  import "../../css/table.css";

  interface Shared extends Omit<SvelteHTMLElements["table"], "children"> {
    /** inert-ui: The look of the table: `zebra` shades every other row. Sets `data-variant`. */
    inVariant?: "zebra" | undefined;
    /** inert-ui: The height of the rows: `sm` for tighter rows. Sets `data-size`. */
    inSize?: "sm" | undefined;
    /**
     * inert-ui: What the table is on a phone: with `cards` every row is a card,
     * and each cell is printed with the name of its column. Sets `data-mobile`.
     */
    inMobile?: "cards" | undefined;
  }

  /** The headings: text or snippets, TableHeadings with settings, or one snippet of `<th>`s. */
  type Headings = readonly (TableContent | TableHeading)[] | Snippet | undefined;

  type Props = Shared &
    (
      | {
          /** inert-ui: The columns, each with its heading and a `cell` snippet that makes its content for one row. */
          inHead: readonly TableColumn<Row>[];
          /** inert-ui: The rows, as your own items, one per row. Each column's `cell` is rendered with each item. */
          inBody: readonly Row[];
          children?: never;
        }
      | {
          inHead?: Headings;
          /** inert-ui: The rows, in place of children. Each is a list of cells, or a TableRow with attributes. */
          inBody: readonly PlainRow[];
          children?: never;
        }
      | {
          inHead?: Headings;
          inBody?: undefined;
          /** The rows of the table with `inHead`, or the whole table without it. */
          children?: Snippet;
        }
    );

  let { inVariant, inSize, inMobile, inHead, inBody, class: className, children, ...rest }: Props = $props();

  /** An object with settings, as opposed to text or a snippet: it always has `content`. */
  const settings = (value: unknown): value is TableHeading & TableCell =>
    typeof value === "object" && value !== null && "content" in value;

  /** Start is where a cell sits anyway, so only `end` is written. */
  const end = (align: Column["align"]): "end" | undefined => (align === "end" ? align : undefined);

  /** What a heading's own attributes are, once our settings are taken out. */
  const headAttrs = (cell: TableHeading) => {
    const { content, align, sort, href, hideLabel, rowHeader, actions, sticky, cell: made, ...attrs } = cell as TableColumn<Row>;
    void [content, align, sort, href, hideLabel, rowHeader, actions, sticky, made];
    return attrs;
  };
  const cellAttrs = (cell: TableCell) => {
    const { content, align, ...attrs } = cell;
    void [content, align];
    return attrs;
  };
  const rowAttrs = (row: PlainRow) => {
    if (Array.isArray(row)) return {};
    const { cells, ...attrs } = row as TableRow;
    void cells;
    return attrs;
  };
  const cellsOf = (row: PlainRow) => (Array.isArray(row) ? row : (row as TableRow).cells);
  /** The class of a column of actions, before any the consumer gave, and what keeps it in its place. */
  const actionsOf = (column: TableHeading | undefined, given?: unknown) =>
    column?.actions
      ? { class: ["in-table-actions", given], "data-sticky": column.sticky === false ? "off" : undefined }
      : {};
  /** The name a cell is printed with where a row is a card: its column's heading, when that is words. */
  const labelOf = (heading: TableContent | TableHeading): string | undefined => {
    if (settings(heading) && (heading.rowHeader || heading.hideLabel || heading.actions)) return undefined;
    const content = settings(heading) ? heading.content : heading;
    return typeof content === "string" || typeof content === "number" ? String(content) : undefined;
  };
  /** A column that makes its cells, as opposed to a heading alone. */
  const makes = (value: unknown): value is TableColumn<Row> =>
    settings(value) && typeof (value as { cell?: unknown }).cell === "function";

  const headings = $derived((Array.isArray(inHead) ? inHead : []) as readonly (TableContent | TableHeading)[]);
  // When the columns make their cells, each row is one of the consumer's items.
  const made = $derived(headings.some(makes));
  const items = $derived((made ? inBody : []) as readonly Row[]);
  const plainRows = $derived((made ? [] : (inBody ?? [])) as readonly PlainRow[]);
  // What each column asks of the cells below its heading.
  const columns = $derived(headings.map((cell) => (settings(cell) ? cell : undefined)));
  const headed = $derived(typeof inHead === "function" || headings.length > 0);
  // Where a row is a card, a cell says which column it is of.
  const label = (column: number): string | undefined => {
    const heading = inMobile === "cards" ? headings[column] : undefined;
    return heading === undefined ? undefined : labelOf(heading);
  };
</script>

{#snippet show(value: TableContent)}{#if typeof value === "function"}{@render value()}{:else}{value}{/if}{/snippet}

<table
  {...rest}
  class={["in-table", className]}
  data-variant={inVariant}
  data-size={inSize}
  data-mobile={inMobile}
>{#if headed || inBody}{#if typeof inHead === "function"}<thead><tr>{@render inHead()}</tr></thead>{:else if headed}<thead><tr>{#each headings as cell, index (index)}{#if settings(cell)}<th scope="col" data-align={end(cell.align)} aria-sort={cell.sort} aria-label={cell.hideLabel && typeof cell.content === "string" ? cell.content : undefined} {...headAttrs(cell)} {...actionsOf(cell, cell.class)}>{#if !cell.hideLabel}{#if cell.href}<a href={cell.href}>{@render show(cell.content)}</a>{:else}{@render show(cell.content)}{/if}{/if}</th>{:else}<th scope="col">{@render show(cell as TableContent)}</th>{/if}{/each}</tr></thead>{/if}<tbody>{#if made}{#each items as item, r (r)}<tr>{#each headings as column, c (c)}{#if columns[c]?.rowHeader}<th scope="row" data-align={end(columns[c]?.align)}>{#if makes(column)}{@render column.cell(item)}{/if}</th>{:else}<td data-align={end(columns[c]?.align)} data-label={label(c)} {...actionsOf(columns[c])}>{#if makes(column)}{@render column.cell(item)}{/if}</td>{/if}{/each}</tr>{/each}{:else if inBody}{#each plainRows as row, r (r)}<tr {...rowAttrs(row)}>{#each cellsOf(row) as cell, c (c)}{#if columns[c]?.rowHeader}<th scope="row" data-align={end(settings(cell) ? (cell.align ?? columns[c]?.align) : columns[c]?.align)} {...settings(cell) ? cellAttrs(cell) : {}}>{@render show(settings(cell) ? cell.content : cell)}</th>{:else}<td data-align={end(settings(cell) ? (cell.align ?? columns[c]?.align) : columns[c]?.align)} data-label={label(c)} {...settings(cell) ? cellAttrs(cell) : {}} {...actionsOf(columns[c], settings(cell) ? cell.class : undefined)}>{@render show(settings(cell) ? cell.content : cell)}</td>{/if}{/each}</tr>{/each}{:else}{@render children?.()}{/if}</tbody>{:else}{@render children?.()}{/if}</table>
