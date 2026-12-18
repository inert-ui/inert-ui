// Part of inert-ui. Written by hand, once per framework: with `inHead` or
// `inBody` it prints the head and the body itself, which one description cannot
// say. It is held to html/table.html like the rest.
import { createMemo, omit, Show } from "solid-js";
import type { ComponentProps, JSX } from "@solidjs/web";
import { isElement } from "./wire.ts";
import "../../css/tokens.css";
import "../../css/base.css";
import "../../css/table.css";

/** Settings in our words. The Table works out the attributes. */
interface Column {
  /**
   * The alignment of the content: `end` for numbers. On a heading it applies to
   * the whole column; `start` on a cell undoes that.
   */
  align?: "start" | "end" | undefined;
}

/** A heading with settings. Any other key is an attribute of the `<th>`. */
export interface TableHeading
  extends Column, Omit<ComponentProps<"th">, "align" | "content" | "children"> {
  /** The content of the heading: text, or anything Solid renders. */
  content: JSX.Element;
  /** The order the column is sorted in, if any: `ascending` or `descending`. Shows an arrow and sets `aria-sort`. */
  sort?: "ascending" | "descending" | undefined;
  /** The address the heading links to, such as the one that sorts by this column. */
  href?: string | undefined;
  /** Whether the heading is hidden and only names the column for screen readers, as for a column of checkboxes. `content` must be text. */
  hideLabel?: boolean | undefined;
  /** Whether the cells of this column name their rows, as the first column of names usually does. */
  rowHeader?: boolean | undefined;
  /**
   * Whether this is the column of what can be done with a row, such as its Edit
   * and Remove buttons. Its cells are as narrow as their buttons, never select
   * the row, and stay in view at the end while a wide table scrolls sideways.
   */
  actions?: boolean | undefined;
  /** With `actions`: `false` leaves the column in its place when the table scrolls sideways. */
  sticky?: boolean | undefined;
}

/** A body cell with settings. Any other key is an attribute of the cell. */
export interface TableCell
  extends Column, Omit<ComponentProps<"td">, "align" | "content" | "children"> {
  /** The content of the cell: text, or anything Solid renders. */
  content: JSX.Element;
}

/** A row with attributes: its cells, and anything a `<tr>` takes. */
export interface TableRow extends Omit<ComponentProps<"tr">, "children"> {
  cells: readonly (JSX.Element | TableCell)[];
}

/** A column that makes its own cells: a heading, and what to show for each row. */
export interface TableColumn<Row> extends TableHeading {
  /** The content of this column's cell for one row. Called with each item of `inBody`. */
  cell: (row: Row) => JSX.Element;
}

interface Shared extends Omit<ComponentProps<"table">, "children"> {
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

/** The headings as values or TableHeadings. A `<th>` of your own is printed as it is. */
type Headings = JSX.Element | readonly (JSX.Element | TableHeading)[];

export type TableProps<Row = unknown> = Shared &
  (
    | {
        /** inert-ui: The columns, each with its heading and a `cell` that makes its content for one row. */
        inHead: readonly TableColumn<Row>[];
        /** inert-ui: The rows, as your own items, one per row. Each column's `cell` is called with each item. */
        inBody: readonly Row[];
        children?: never;
      }
    | {
        /** inert-ui: The column headings. Each is text, or a TableHeading with settings such as `align` and `sort`. */
        inHead?: Headings;
        /** inert-ui: The rows, in place of children. Each is a list of cells, or a TableRow with attributes. */
        inBody: readonly (readonly (JSX.Element | TableCell)[] | TableRow)[];
        children?: never;
      }
    | {
        inHead?: Headings;
        inBody?: undefined;
        /** The rows of the table with `inHead`, or the whole table without it. */
        children?: JSX.Element;
      }
  );

/** An object with settings, as opposed to something Solid renders: it always has `content`. */
const isObject = (value: unknown): value is object =>
  typeof value === "object" && value !== null && !Array.isArray(value) && "content" in value;
const isHeading = (value: unknown): value is TableHeading => isObject(value);
const isCell = (value: unknown): value is TableCell => isObject(value);

/** A column that makes its cells, as opposed to a heading alone. */
const makes = (value: unknown): value is TableColumn<unknown> =>
  isHeading(value) && typeof (value as { cell?: unknown }).cell === "function";

/** Start is where a cell sits anyway, so only `end` is written. */
const end = (align: Column["align"]): "end" | undefined => (align === "end" ? align : undefined);

/** The class of a column of actions, before any the consumer gave, and what keeps it in its place. */
function actionsOf(column: TableHeading | undefined, given: unknown) {
  if (!column?.actions) return {};
  return {
    class: ["in-table-actions", given as string | undefined],
    "data-sticky": column.sticky === false ? "off" : undefined,
  };
}

/** The name a cell is printed with where a row is a card: its column's heading, when that is words. */
function labelOf(heading: JSX.Element | TableHeading): string | undefined {
  if (isHeading(heading) && (heading.rowHeader || heading.hideLabel || heading.actions)) return;
  const content = isHeading(heading) ? heading.content : heading;
  return typeof content === "string" || typeof content === "number" ? String(content) : undefined;
}

/** A `<th>` of the consumer's is printed as it is. */
const own = (value: unknown): boolean => isElement(value, "th");

function heading(cell: JSX.Element | TableHeading): JSX.Element {
  if (own(cell)) return cell;
  if (!isHeading(cell)) return <th scope="col">{cell}</th>;
  const attrs = omit(
    cell as TableColumn<unknown>,
    "content",
    "align",
    "sort",
    "href",
    "hideLabel",
    "rowHeader",
    "actions",
    "sticky",
    "cell",
  );
  const named = cell.hideLabel && typeof cell.content === "string" ? cell.content : undefined;
  return (
    <th
      scope="col"
      data-align={end(cell.align)}
      aria-sort={cell.sort}
      aria-label={named}
      {...attrs}
      {...actionsOf(cell, attrs.class)}
    >
      {cell.hideLabel ? null : cell.href ? <a href={cell.href}>{cell.content}</a> : cell.content}
    </th>
  );
}

/** inert-ui: A data table. Give `inHead` the headings and `inBody` the rows, or the rows as children, or write the whole table inside it. Column settings on a heading, such as `align`, apply to the cells below it. A row is pressed as the checkbox in its first cell. Prints `<table class="in-table">`. */
export function Table<Row>(props: TableProps<Row>): JSX.Element {
  const rest = omit(
    props,
    "inVariant",
    "inSize",
    "inMobile",
    "inHead",
    "inBody",
    "class",
    "children",
  );
  // Read once, so what the props hold is made once however often it is used.
  const headings = createMemo(() => {
    const head = props.inHead;
    // Nothing in it, such as an empty list of columns, is no head at all.
    if (head == null || head === false) return [];
    return Array.isArray(head) ? (head as readonly (JSX.Element | TableHeading)[]) : [head];
  });
  const body = createMemo(() => {
    // What each column asks of the cells below its heading.
    const columns = headings().map((cell) => (isHeading(cell) && !own(cell) ? cell : undefined));
    // When the columns make their cells, each row is one of the consumer's items.
    const made = headings().some(makes);
    // Where a row is a card, a cell says which column it is of.
    const labels = props.inMobile === "cards" ? headings().map(labelOf) : [];
    const rows = props.inBody as readonly unknown[] | undefined;
    return rows?.map((row) => {
      const cells = made
        ? headings().map((column) => (makes(column) ? column.cell(row) : null))
        : Array.isArray(row)
          ? (row as readonly (JSX.Element | TableCell)[])
          : (row as TableRow).cells;
      const attrs = made || Array.isArray(row) ? {} : omit(row as TableRow, "cells");
      return (
        <tr {...attrs}>
          {cells.map((cell, c) => {
            const column = columns[c];
            const given = isCell(cell) ? cell : undefined;
            const content = given ? given.content : (cell as JSX.Element);
            const align = end(given?.align ?? column?.align);
            const attrs = given ? omit(given, "content", "align") : {};
            return column?.rowHeader ? (
              <th scope="row" data-align={align} {...(attrs as ComponentProps<"th">)}>
                {content}
              </th>
            ) : (
              <td
                data-align={align}
                data-label={labels[c]}
                {...attrs}
                {...actionsOf(column, (attrs as ComponentProps<"td">).class)}
              >
                {content}
              </td>
            );
          })}
        </tr>
      );
    });
  });
  return (
    <table
      {...rest}
      class={["in-table", props.class]}
      data-variant={props.inVariant}
      data-size={props.inSize}
      data-mobile={props.inMobile}
    >
      <Show when={headings().length > 0 || body()} fallback={props.children}>
        <Show when={headings().length > 0}>
          <thead>
            <tr>{headings().map(heading)}</tr>
          </thead>
        </Show>
        <tbody>{body() ?? props.children}</tbody>
      </Show>
    </table>
  );
}
