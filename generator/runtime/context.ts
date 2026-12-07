// Part of inert-ui. The generator copies this file next to the components
// that import it. Edit it here: it is checked and linted here too.
//
// How a Svelte component wires what it holds. Svelte gives a component no way
// to read or change what it was handed, on the server or in the browser. So
// the two sides meet through context: the holder says what it offers, and our
// components inside take it. A plain element is handed the same attributes as
// the snippet's argument.
//
// Nothing here is state. It passes attributes down, and no more. That is also
// why nothing keeps count of who took what: a Field with two controls in it
// gives both the same id, and the docs say a Field holds one.
import { getContext, setContext } from "svelte";

export type Attrs = Record<string, string | undefined>;

/** Works the attributes out when asked, so they follow the holder's props. */
export type Offered = (own?: Record<string, unknown>) => Attrs;

/** What a multi-select tells the options inside it. */
export interface Rows {
  /** Whether the Select takes several values, so that an option is a row. */
  multiple: () => boolean;
  /** The name every ticked value is submitted under. */
  name: () => string | undefined;
}

const KEYS = {
  // The element that opens a Dialog, a Popover or a Menu.
  trigger: Symbol("inert-ui trigger"),
  // The one control a Field wraps.
  control: Symbol("inert-ui control"),
};
const ROWS = Symbol("inert-ui rows");

/** Whether a prop that takes text was given any. */
export const present = (text: unknown): boolean =>
  text !== undefined && text !== null && text !== false && text !== "";

/** Says what this component offers to our components placed inside it. */
export function offer(kind: keyof typeof KEYS, attrs: Offered): void {
  setContext(KEYS[kind], attrs);
}

/** What the nearest holder offers, if this component is inside one. */
export const take = (kind: keyof typeof KEYS): Offered | undefined =>
  getContext<Offered | undefined>(KEYS[kind]);

/**
 * What ties a control to the parts around it: the id the label points at, and
 * the parts that are present, added to what already describes the control.
 */
export function tie(
  id: string,
  own: Record<string, unknown> | undefined,
  describes: Record<string, boolean>,
  marks: Attrs,
): Attrs {
  const before = own?.["aria-describedby"];
  const describedBy = [
    typeof before === "string" ? before : "",
    ...Object.entries(describes).map(([part, there]) => (there ? `${id}-${part}` : "")),
  ]
    .filter(Boolean)
    .join(" ");
  return { id, "aria-describedby": describedBy || undefined, ...marks };
}

/** Set by a Select. */
export function offerRows(rows: Rows): void {
  setContext(ROWS, rows);
}

/** Read by an Option, to know whether it is a row of a multi-select. */
export const rows = (): Rows | undefined => getContext<Rows | undefined>(ROWS);
