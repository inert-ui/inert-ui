// Part of inert-ui. Written by hand, once per framework: with `inHead` or
// `inBody` it prints the head and the body itself, which one description cannot
// say. It is held to html/table.html like the rest.
import { Fragment, isValidElement } from "react";
import type { ComponentProps, Key, ReactElement, ReactNode } from "react";
import "../../css/tokens.css";
import "../../css/base.css";
import "../../css/table.css";

/** A `data-` attribute is an attribute too, as in `"data-stretch": "off"`. React's own types leave them out of an object. */
interface Data {
  [attribute: `data-${string}`]: string | number | boolean | undefined;
}

/** Settings in our words. The Table works out the attributes. */
interface Column extends Data {
  /**
   * The alignment of the content: `end` for numbers. On a heading it applies to
   * the whole column; `start` on a cell undoes that.
   */
  align?: "start" | "end" | undefined;
}

/** A heading with settings. Any other key is an attribute of the `<th>`, named as JSX names it. */
export interface TableHeading
  extends Column, Omit<ComponentProps<"th">, "align" | "content" | "children"> {
  /** The content of the heading: text, or anything React renders. */
  content: ReactNode;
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

/** A body cell with settings. Any other key is an attribute of the cell, named as JSX names it. */
export interface TableCell
  extends Column, Omit<ComponentProps<"td">, "align" | "content" | "children"> {
  /** The content of the cell: text, or anything React renders. */
  content: ReactNode;
}

/** A row with attributes: its cells, and anything a `<tr>` takes. `key` is React's, not printed. */
export interface TableRow extends Data, Omit<ComponentProps<"tr">, "children"> {
  cells: readonly (ReactNode | TableCell)[];
  key?: Key | undefined;
}

/** A column that makes its own cells: a heading, and what to show for each row. */
export interface TableColumn<Row> extends TableHeading {
  /** The content of this column's cell for one row. Called with each item of `inBody`. */
  cell: (row: Row) => ReactNode;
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
type Headings = ReactNode | readonly (ReactNode | TableHeading)[];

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
        inBody: readonly (readonly (ReactNode | TableCell)[] | TableRow)[];
        children?: never;
      }
    | {
        inHead?: Headings;
        inBody?: undefined;
        /** The rows of the table with `inHead`, or the whole table without it. */
        children?: ReactNode;
      }
  );

type PlainRow = readonly (ReactNode | TableCell)[] | TableRow;

/** An object with settings, as opposed to something React renders. */
const isObject = (value: unknown): value is object =>
  typeof value === "object" &&
  value !== null &&
  !isValidElement(value) &&
  !Array.isArray(value) &&
  !(Symbol.iterator in value);
const isHeading = (value: unknown): value is TableHeading => isObject(value);
const isCell = (value: unknown): value is TableCell => isObject(value);
const isRow = (row: PlainRow): row is TableRow => !Array.isArray(row);

/** A column that makes its cells, as opposed to a heading alone. */
const makes = (value: unknown): value is TableColumn<unknown> =>
  isHeading(value) && typeof (value as { cell?: unknown }).cell === "function";

/** The same object without our settings: what is left are attributes. */
function without<T extends object, K extends keyof T>(value: T, keys: readonly K[]): Omit<T, K> {
  const left: Partial<T> = { ...value };
  for (const key of keys) Reflect.deleteProperty(left, key);
  return left as Omit<T, K>;
}

/** Start is where a cell sits anyway, so only `end` is written. */
const end = (align: Column["align"]): "end" | undefined => (align === "end" ? align : undefined);

/** The class of a column of actions, before any the consumer gave, and what keeps it in its place. */
function actionsOf(column: TableHeading | undefined, className: string | undefined) {
  if (!column?.actions) return { className };
  return {
    className: className ? "in-table-actions " + className : "in-table-actions",
    "data-sticky": column.sticky === false ? "off" : undefined,
  };
}

/** The name a cell is printed with where a row is a card: its column's heading, when that is words. */
function labelOf(heading: ReactNode | TableHeading): string | undefined {
  if (isHeading(heading) && (heading.rowHeader || heading.hideLabel || heading.actions)) return;
  const content = isHeading(heading) ? heading.content : heading;
  return typeof content === "string" || typeof content === "number" ? String(content) : undefined;
}

/** A `<th>` of the consumer's, or a fragment of them, is printed as it is. */
const own = (value: unknown): value is ReactElement =>
  isValidElement(value) && (value.type === "th" || value.type === Fragment);

function heading(cell: ReactNode | TableHeading, index: number): ReactNode {
  if (own(cell)) return cell;
  if (!isHeading(cell)) {
    return (
      <th key={index} scope="col">
        {cell}
      </th>
    );
  }
  // `rowHeader` is a column setting: the body reads it, the heading does not print it.
  const attrs = without(cell as TableColumn<unknown>, [
    "content",
    "align",
    "sort",
    "href",
    "hideLabel",
    "rowHeader",
    "actions",
    "sticky",
    "cell",
  ]);
  const named = cell.hideLabel && typeof cell.content === "string" ? cell.content : undefined;
  return (
    <th
      key={index}
      scope="col"
      data-align={end(cell.align)}
      aria-sort={cell.sort}
      aria-label={named}
      {...attrs}
      {...actionsOf(cell, attrs.className)}
    >
      {cell.hideLabel ? null : cell.href ? <a href={cell.href}>{cell.content}</a> : cell.content}
    </th>
  );
}

/** One body cell. Its column decides what it does not say itself. */
function bodyCell(
  cell: ReactNode | TableCell,
  column: TableHeading | undefined,
  index: number,
  label: string | undefined,
) {
  const align = end(isCell(cell) ? (cell.align ?? column?.align) : column?.align);
  const attrs: Omit<TableCell, "content" | "align"> = isCell(cell)
    ? without(cell, ["content", "align"])
    : {};
  const content = isCell(cell) ? cell.content : cell;
  return column?.rowHeader ? (
    <th key={index} scope="row" data-align={align} {...attrs}>
      {content}
    </th>
  ) : (
    <td
      key={index}
      data-align={align}
      data-label={label}
      {...attrs}
      {...actionsOf(column, attrs.className)}
    >
      {content}
    </td>
  );
}

/** inert-ui: A data table. Give `inHead` the headings and `inBody` the rows, or the rows as children, or write the whole table inside it. Column settings on a heading, such as `align`, apply to the cells below it. A row is pressed as the checkbox in its first cell. Prints `<table class="in-table">`. */
export function Table<Row>({
  inVariant,
  inSize,
  inMobile,
  inHead,
  inBody,
  className,
  children,
  ...rest
}: TableProps<Row>): ReactElement {
  // Nothing in it, such as an empty list of columns, is no head at all.
  const headings: readonly (ReactNode | TableHeading)[] =
    inHead == null || inHead === false ? [] : Array.isArray(inHead) ? inHead : [inHead];
  // What each column asks of the cells below its heading.
  const columns = headings.map((cell) => (isHeading(cell) && !own(cell) ? cell : undefined));
  // When the columns make their cells, each row is one of the consumer's items.
  const made = headings.some(makes);
  // Where a row is a card, a cell says which column it is of.
  const labels = inMobile === "cards" ? headings.map(labelOf) : [];
  const body = made
    ? (inBody as readonly unknown[] | undefined)?.map((item, r) => (
        <tr key={r}>
          {headings.map((column, c) =>
            bodyCell(makes(column) ? column.cell(item) : null, columns[c], c, labels[c]),
          )}
        </tr>
      ))
    : (inBody as readonly PlainRow[] | undefined)?.map((row, r) => {
        const cells = isRow(row) ? row.cells : row;
        const attrs = isRow(row) ? without(row, ["cells", "key"]) : {};
        return (
          <tr key={isRow(row) ? (row.key ?? r) : r} {...attrs}>
            {cells.map((cell, c) => bodyCell(cell, columns[c], c, labels[c]))}
          </tr>
        );
      });
  const headed = headings.length > 0;
  return (
    <table
      {...rest}
      className={className ? "in-table " + className : "in-table"}
      data-variant={inVariant}
      data-size={inSize}
      data-mobile={inMobile}
    >
      {headed || body ? (
        <>
          {headed ? (
            <thead>
              <tr>{headings.map(heading)}</tr>
            </thead>
          ) : null}
          <tbody>{body ?? children}</tbody>
        </>
      ) : (
        children
      )}
    </table>
  );
}
