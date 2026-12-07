// Part of inert-ui. The generator copies this file next to the components
// that import it. Edit it here: it is checked and linted here too.
//
// A created element cannot be handed new props in Solid. So a component that
// wires what it holds reads what was rendered and writes the attributes there:
// into the markup on the server, where an element is text, and onto the nodes
// in the browser. Nothing here creates a signal or an effect.
//
// On the server this reads the text of what Solid's compiler rendered, the
// `t` of a node. Content that arrives later, inside a <Loading>, is not seen.
import { isServer } from "@solidjs/web";
import type { JSX } from "@solidjs/web";
import * as markup from "./markup.ts";
import type { Adoption } from "./markup.ts";

export type { Adoption };

/** An element as Solid's server renderer holds it: its markup, as text. */
interface Rendered {
  t: string;
}

const rendered = (node: unknown): node is Rendered =>
  typeof node === "object" && node !== null && typeof (node as { t?: unknown }).t === "string";

const each = (resolved: unknown): unknown[] => (Array.isArray(resolved) ? resolved : [resolved]);
const back = (resolved: unknown, nodes: unknown[]): JSX.Element =>
  (Array.isArray(resolved) ? nodes : nodes[0]) as JSX.Element;

/** Whether a prop that takes content was given any. */
export const present = (content: unknown): boolean =>
  content !== undefined &&
  content !== null &&
  content !== false &&
  content !== "" &&
  !(Array.isArray(content) && content.length === 0);

/** Whether this is one element with this tag, as rendered on the server or in the browser. */
export const isElement = (node: unknown, tag: string): boolean =>
  isServer
    ? rendered(node) && new RegExp(`^\\s*<${tag}[\\s>]`, "i").test(node.t)
    : node instanceof Element && node.localName === tag;

/** Writes attributes onto the first element, such as a trigger. */
export function wire(resolved: unknown, attrs: Record<string, string>): JSX.Element {
  let done = false;
  const nodes = each(resolved).map((node) => {
    if (done) return node;
    if (isServer) {
      const html = rendered(node) ? markup.wire(node.t, attrs) : undefined;
      if (html === undefined) return node;
      done = true;
      return { ...(node as Rendered), t: html };
    }
    if (node instanceof Element) {
      done = true;
      for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
    }
    return node;
  });
  return back(resolved, nodes);
}

/** Gives our components the attributes they should have inside a certain element. */
export function adopt(resolved: unknown, rules: readonly Adoption[]): JSX.Element {
  const nodes = each(resolved).map((node) => {
    if (isServer) return rendered(node) ? { ...node, t: markup.adopt(node.t, rules) } : node;
    if (!(node instanceof Element)) return node;
    for (const rule of rules) {
      const inside = [rule.inside.element, ...Object.entries(rule.inside.attrs)]
        .map((part) => (typeof part === "string" ? part : `[${part[0]}="${part[1]}" i]`))
        .join("");
      const from = Object.entries(rule.from)
        .map(([name, value]) => (value === undefined ? `:not([${name}])` : `[${name}="${value}"]`))
        .join("");
      const ours = `.${rule.class}${from}`;
      const places = [...(node.matches(inside) ? [node] : []), ...node.querySelectorAll(inside)];
      for (const place of places) {
        for (const element of place.querySelectorAll(ours)) {
          for (const [name, value] of Object.entries(rule.attrs)) element.setAttribute(name, value);
        }
      }
    }
    return node;
  });
  return back(resolved, nodes);
}

/** Finds the first of these elements and makes sure it has an id. */
export function name(
  resolved: unknown,
  elements: readonly string[],
  fallback: string,
): { content: JSX.Element; id: string | undefined } {
  let id: string | undefined;
  const nodes = each(resolved).map((node) => {
    if (id !== undefined) return node;
    if (isServer) {
      const found = rendered(node) ? markup.name(node.t, elements, fallback) : undefined;
      if (!found) return node;
      id = found.id;
      return { ...(node as Rendered), t: found.html };
    }
    if (!(node instanceof Element)) return node;
    const selector = elements.join(",");
    const element = node.matches(selector) ? node : node.querySelector(selector);
    if (element) id = element.id ||= fallback;
    return node;
  });
  return { content: back(resolved, nodes), id };
}

// What this module wrote on a control in the browser, so that it can take it
// back when a hint or an error goes away. Not state: it mirrors the DOM.
const written = new WeakMap<Element, Set<string>>();

/**
 * Ties a control to the parts around it. The control is the first element. It
 * keeps its id or gets one, and the parts that are present are added to what
 * already describes it.
 */
export function control(
  resolved: unknown,
  fallbackId: string,
  describes: Record<string, boolean>,
  marks: Record<string, string | undefined>,
): { content: JSX.Element; id: string } {
  let id: string | undefined;
  const nodes = each(resolved).map((node) => {
    if (id !== undefined) return node;
    if (isServer) {
      const set = Object.fromEntries(
        Object.entries(marks).filter((mark): mark is [string, string] => mark[1] !== undefined),
      );
      const found = rendered(node)
        ? markup.control(node.t, () => fallbackId, describes, set)
        : undefined;
      if (!found) return node;
      id = found.id;
      return { ...(node as Rendered), t: found.html };
    }
    if (!(node instanceof Element)) return node;
    // One of our composed controls is a wrapper: the control is the button in it.
    const target = (node.matches(".in-multiselect") && node.querySelector("button")) || node;
    const controlId = (target.id ||= fallbackId);
    id = controlId;
    const ours = Object.keys(describes).map((part) => `${controlId}-${part}`);
    const describedBy = [
      ...(target.getAttribute("aria-describedby") ?? "")
        .split(/\s+/)
        .filter((token) => token && !ours.includes(token)),
      ...ours.filter((_, index) => Object.values(describes)[index]),
    ].join(" ");
    if (describedBy) target.setAttribute("aria-describedby", describedBy);
    else target.removeAttribute("aria-describedby");
    const mine = written.get(target) ?? new Set<string>();
    for (const [name, value] of Object.entries(marks)) {
      if (value !== undefined) {
        target.setAttribute(name, value);
        mine.add(name);
      } else if (mine.delete(name)) {
        target.removeAttribute(name);
      }
    }
    written.set(target, mine);
    return node;
  });
  return { content: back(resolved, nodes), id: id ?? fallbackId };
}

/** Calls a native handler the consumer passed, in either form Solid allows. */
export function call(handler: unknown, event: Event): void {
  if (typeof handler === "function") (handler as (event: Event) => void)(event);
  else if (Array.isArray(handler)) {
    (handler[0] as (data: unknown, event: Event) => void)(handler[1], event);
  }
}
