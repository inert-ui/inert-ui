import { component } from "./describe.ts";
import * as standards from "./standards.ts";

export default [
  component({
    name: "Table",
    standards: standards.table,
    kind: "native",
    summary:
      'A data table. Rows, cells and headings are plain `<tr>`, `<td>` and `<th>`. Add `data-sticky` to keep the header in view, and `data-align="end"` on a cell for numbers.',
    element: "table",
    class: "in-table",
    css: "table.css",
    variants: {
      inVariant: {
        values: ["zebra"],
        doc: "The look of the table: `zebra` shades every other row.",
      },
      inSize: { values: ["sm"], doc: "The height of the rows: `sm` for tighter rows." },
    },
    // Written by hand: with `inHead` or `inBody` it prints the head and the body itself.
    composed: {
      props: {
        inHead:
          "The column headings. Each is text, or `{ content }` with settings such as `align`, `sort`, `href`, `hideLabel` and `rowHeader`; give it a `cell` function to make that column's cells from the items in `inBody`.",
        inBody:
          "The rows, in place of children: your own items when the columns have `cell`, otherwise a list of cells per row. Without `inHead` or `inBody`, the children are the whole table.",
      },
    },
  }),
  component({
    name: "TableScroll",
    kind: "native",
    summary: "Wraps a Table so a wide one scrolls here and never widens the page.",
    element: "div",
    class: "in-table-scroll",
    css: "table.css",
  }),
];
