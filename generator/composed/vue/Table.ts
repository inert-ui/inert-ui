// Part of inert-ui. Written by hand, once per framework: with `inHead` or
// `inBody` it prints the head and the body itself, which one description cannot
// say. It is held to html/table.html like the rest.
import { Comment, defineComponent, Fragment, h, isVNode } from "vue";
import type {
  AllowedComponentProps,
  ComponentCustomProps,
  DefineSetupFnComponent,
  IntrinsicElementAttributes,
  SetupContext,
  SlotsType,
  VNode,
  VNodeChild,
  VNodeProps,
} from "vue";
import { type Children, ours, rendered, type Rendered } from "./vnodes.ts";
import "../../css/tokens.css";
import "../../css/base.css";
import "../../css/table.css";

type Native = IntrinsicElementAttributes["table"];
type NativeHeading = IntrinsicElementAttributes["th"];
type NativeCell = IntrinsicElementAttributes["td"];
type NativeRow = IntrinsicElementAttributes["tr"];

/** A `data-` attribute is an attribute too, as in `"data-stretch": "off"`. */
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

/** A heading with settings. Any other key is an attribute of the `<th>`. */
export interface TableHeading extends Column, Omit<NativeHeading, "align"> {
  /** The content of the heading: text, a vnode, or a function that makes either. */
  content: Rendered;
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
export interface TableCell extends Column, Omit<NativeCell, "align"> {
  /** The content of the cell: text, a vnode, or a function that makes either. */
  content: Rendered;
}

/** A row with attributes: its cells, and anything a `<tr>` takes. `key` is Vue's, not printed. */
export interface TableRow extends Data, NativeRow {
  cells: readonly (VNodeChild | TableCell)[];
  key?: PropertyKey | undefined;
}

/** A column that makes its own cells: a heading, and what to show for each row. */
export interface TableColumn<Row> extends TableHeading {
  /**
   * The content of this column's cell for one row: a function called with each
   * item of `inBody`, or the name of a slot of the Table, which is given the
   * item: `cell: "status"` with `<template #status="row">`.
   */
  cell: ((row: Row) => VNodeChild) | string;
}

type PlainRow = readonly (VNodeChild | TableCell)[] | TableRow;

interface Shared extends Native {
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

/** The headings as values or TableHeadings. */
type Headings = readonly (VNodeChild | TableHeading)[];

export type TableProps<Row = unknown> = Shared &
  (
    | {
        /** inert-ui: The columns, each with its heading and a `cell` that makes its content for one row. */
        inHead: readonly TableColumn<Row>[];
        /** inert-ui: The rows, as your own items, one per row. Each column's `cell` is called with each item. */
        inBody: readonly Row[];
      }
    | {
        /** inert-ui: The column headings. Each is text, or a TableHeading with settings such as `align` and `sort`. For `<th>`s of your own, write them in the slot of the same name. */
        inHead?: Headings | undefined;
        /** inert-ui: The rows, in place of what is written inside. Each is a list of cells, or a TableRow with attributes. */
        inBody?: readonly PlainRow[] | undefined;
      }
  );

export interface TableSlots<Row = never> {
  /** The rows of the table with `inHead`, or the whole table without it. */
  default?: () => VNode[];
  /** inert-ui: The column headings as `<th>`s of your own, in place of the prop. They are printed as they are. */
  inHead?: () => VNode[];
  /** A slot a column names in `cell`. It is given the row's item. */
  [cell: string]: ((row: Row) => VNode[]) | undefined;
}

/**
 * The Table as a type checker sees it: a slot that a column names is given a
 * row of the type `inBody` holds. Vue cannot work that out by itself, because
 * a component's slots are named in its options, outside the function that
 * knows `Row`. So the type is written here and the component is given it.
 */
type TableComponent = new <Row>(
  props: TableProps<Row> & VNodeProps & AllowedComponentProps & ComponentCustomProps,
) => InstanceType<DefineSetupFnComponent<TableProps<Row>, [], SlotsType<TableSlots<Row>>>>;

/** An object with settings, as opposed to something Vue renders. */
const isObject = (value: unknown): value is object =>
  typeof value === "object" && value !== null && !isVNode(value) && !Array.isArray(value);
const isHeading = (value: unknown): value is TableHeading => isObject(value);
const isCell = (value: unknown): value is TableCell => isObject(value);
const isRow = (row: PlainRow): row is TableRow => !Array.isArray(row);

/** A column that makes its cells, as opposed to a heading alone. */
const makes = (value: unknown): value is TableColumn<unknown> => {
  if (!isHeading(value)) return false;
  const cell = (value as { cell?: unknown }).cell;
  return typeof cell === "function" || typeof cell === "string";
};

/** The same object without our settings: what is left are attributes. */
function without(value: object, keys: readonly string[]): Record<string, unknown> {
  const left: Record<string, unknown> = { ...value };
  for (const key of keys) Reflect.deleteProperty(left, key);
  return left;
}

/** Start is where a cell sits anyway, so only `end` is written. */
const end = (align: Column["align"]): "end" | undefined => (align === "end" ? align : undefined);

/** The class of a column of actions, before any the consumer gave, and what keeps it in its place. */
function actionsOf(column: TableHeading | undefined, own: unknown): Record<string, unknown> {
  if (!column?.actions) return own === undefined ? {} : { class: own };
  return {
    class: ["in-table-actions", own],
    "data-sticky": column.sticky === false ? "off" : undefined,
  };
}

/** The name a cell is printed with where a row is a card: its column's heading, when that is words. */
function labelOf(heading: unknown): string | undefined {
  if (isHeading(heading) && (heading.rowHeader || heading.hideLabel || heading.actions)) return;
  const content: unknown = isHeading(heading) ? heading.content : heading;
  return typeof content === "string" || typeof content === "number" ? String(content) : undefined;
}

/** A `<th>` of the consumer's, or a fragment of them, is printed as it is. */
const own = (value: unknown): value is VNode =>
  isVNode(value) && (value.type === "th" || value.type === Fragment || value.type === Comment);

function heading(cell: unknown, index: number): VNodeChild {
  if (own(cell)) return cell;
  if (!isHeading(cell)) return h("th", { key: index, scope: "col" }, cell as Children);
  // `rowHeader` is a column setting: the body reads it, the heading does not print it.
  const attrs = without(cell, [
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
  const content = rendered(cell.content);
  return h(
    "th",
    {
      key: index,
      scope: "col",
      "data-align": end(cell.align),
      "aria-sort": cell.sort,
      "aria-label": named,
      ...attrs,
      ...actionsOf(cell, attrs.class),
    },
    cell.hideLabel ? undefined : cell.href ? h("a", { href: cell.href }, content) : content,
  );
}

/** One body cell. Its column decides what it does not say itself. */
function bodyCell(
  cell: unknown,
  column: TableHeading | undefined,
  index: number,
  label: string | undefined,
): VNode {
  const align = end(isCell(cell) ? (cell.align ?? column?.align) : column?.align);
  const attrs = isCell(cell) ? without(cell, ["content", "align"]) : {};
  const content = isCell(cell) ? rendered(cell.content) : ((cell ?? undefined) as Children);
  return column?.rowHeader
    ? h("th", { key: index, scope: "row", "data-align": align, ...attrs }, content)
    : h(
        "td",
        {
          key: index,
          "data-align": align,
          "data-label": label,
          ...attrs,
          ...actionsOf(column, attrs.class),
        },
        content,
      );
}

/** inert-ui: A data table. Give `inHead` the headings and `inBody` the rows, or the rows inside it, or write the whole table inside it. Column settings on a heading, such as `align`, apply to the cells below it. A row is pressed as the checkbox in its first cell. Prints `<table class="in-table">`. */
export const Table = /* @__PURE__ */ ours(
  defineComponent(
    <Row>(props: TableProps<Row>, { attrs, slots }: SetupContext<[], SlotsType<TableSlots>>) =>
      () => {
        // Headings written in the slot are `<th>`s of the consumer's own.
        const inHead: unknown = slots.inHead ? slots.inHead() : props.inHead;
        // Nothing in it, such as an empty list of columns, is no head at all.
        const headings: readonly unknown[] =
          inHead === undefined || inHead === null || inHead === false
            ? []
            : Array.isArray(inHead)
              ? (inHead as readonly unknown[])
              : [inHead];
        // What each column asks of the cells below its heading.
        const columns = headings.map((cell) => (isHeading(cell) && !own(cell) ? cell : undefined));
        // When the columns make their cells, each row is one of the consumer's items.
        const made = headings.some(makes);
        // Where a row is a card, a cell says which column it is of.
        const labels = props.inMobile === "cards" ? headings.map(labelOf) : [];
        /** What a column shows for one item: its function's answer, or the slot it names. */
        const shown = (column: unknown, item: unknown): unknown => {
          if (!makes(column)) return undefined;
          if (typeof column.cell === "function") return column.cell(item);
          const slot = (slots as Record<string, ((row: unknown) => VNode[]) | undefined>)[
            column.cell
          ];
          return slot?.(item);
        };
        const body = made
          ? (props.inBody as readonly unknown[] | undefined)?.map((item, r) =>
              h(
                "tr",
                { key: r },
                headings.map((column, c) =>
                  bodyCell(shown(column, item), columns[c], c, labels[c]),
                ),
              ),
            )
          : (props.inBody as readonly PlainRow[] | undefined)?.map((row, r) => {
              const cells = isRow(row) ? row.cells : row;
              const rowAttrs = isRow(row) ? without(row, ["cells", "key"]) : {};
              return h(
                "tr",
                { key: isRow(row) ? (row.key ?? r) : r, ...rowAttrs },
                cells.map((cell, c) => bodyCell(cell, columns[c], c, labels[c])),
              );
            });
        const headed = headings.length > 0;
        return h(
          "table",
          {
            ...attrs,
            class: ["in-table", attrs.class],
            "data-variant": props.inVariant,
            "data-size": props.inSize,
            "data-mobile": props.inMobile,
          },
          headed || body
            ? [
                headed ? h("thead", null, h("tr", null, headings.map(heading))) : undefined,
                h("tbody", null, body ?? slots.default?.()),
              ].filter((part) => part !== undefined)
            : slots.default?.(),
        );
      },
    {
      name: "Table",
      inheritAttrs: false,
      slots: Object as SlotsType<TableSlots>,
      props: ["inVariant", "inSize", "inMobile", "inHead", "inBody"],
    },
  ),
) as unknown as TableComponent;
