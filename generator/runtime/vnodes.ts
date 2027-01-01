// Part of inert-ui. The generator copies this file next to the components
// that import it. Edit it here: it is checked and linted here too.
//
// Helpers for the Vue components that wire what they are given. Nothing here
// holds state or touches the DOM, so all of it runs on a server as it does in
// a browser.
import { cloneVNode, Comment, Fragment, isVNode } from "vue";
import type { VNode, VNodeArrayChildren, VNodeChild } from "vue";

export type Attrs = Record<string, unknown>;

/** What an element holds, as `h` takes it: a vnode, text, nothing, or a list of those. */
export type Children = VNode | string | number | boolean | undefined | VNodeArrayChildren;

/** One thing among them, before it is known which. A walk reads it and hands it back. */
type Child = unknown;

const shown = (child: Child): boolean =>
  isVNode(child) ? child.type !== Comment : child !== undefined && child !== null;

/** Whether a prop or a slot that takes content was given any. */
export const present = (content: unknown): boolean =>
  Array.isArray(content)
    ? content.some(shown)
    : content !== undefined && content !== null && content !== false && content !== "";

/**
 * What a content prop holds. A slot of the same name wins, for content that is
 * more than text: `<template #inTitle>`.
 */
export function content(slots: object, props: object, name: string): Children {
  const slot = (slots as Attrs)[name];
  return typeof slot === "function"
    ? (slot as () => VNode[])()
    : ((props as Attrs)[name] as Children);
}

const given = (child: Child): boolean => child !== undefined && child !== null && child !== false;

/** The children of an element, without the ones that are not there. Vue prints a comment for each of those. */
export const list = (...children: Child[]): VNodeArrayChildren =>
  children.filter(given) as VNodeArrayChildren;

/** What a component returns when it prints more than its own element: one thing alone, or a list. */
export function together(...parts: Child[]): Children {
  const there = list(...parts);
  return there.length === 1 ? (there[0] as Children) : there;
}

/**
 * A boolean prop as Vue hands it over when its type is not declared: written
 * with no value, `<Dialog inOpen>`, it arrives as an empty string.
 */
export const flag = (value: unknown): boolean | undefined =>
  value === undefined || value === null ? undefined : value === "" || value === true;

type Handler = (...args: never[]) => unknown;

/**
 * The consumer's own native handler, then ours. Vue calls a list of handlers
 * in order.
 */
export const after = (theirs: unknown, mine: Handler): unknown =>
  theirs === undefined || theirs === null ? mine : [theirs, mine].flat();

// ---- Our own components
//
// A component of ours is entered by a walk, because what it holds is printed
// where it stands. Anything else is the consumer's, and is left as it is.
const OURS = new WeakSet<object>();

/** Marks a component as one of ours, and hands it back. */
export function ours<T extends object>(component: T): T {
  OURS.add(component);
  return component;
}

const isOurs = (type: unknown): boolean =>
  typeof type === "object" && type !== null && OURS.has(type);

// A radio of ours: what `v-model` on a group ticks.
const RADIOS = new WeakSet<object>();

/** Marks a component as one that prints a radio, and hands it back. */
export function radio<T extends object>(component: T): T {
  RADIOS.add(component);
  return component;
}

const isElement = (vnode: VNode): vnode is VNode & { type: string } =>
  typeof vnode.type === "string";

/** Something that prints an element: an element, or a component. Not text, not a comment, not a fragment. */
const prints = (vnode: VNode): boolean =>
  isElement(vnode) || typeof vnode.type === "object" || typeof vnode.type === "function";

const prop = (vnode: VNode, name: string): unknown => vnode.props?.[name] as unknown;

/** A copy of the vnode with other children. The shape of what it holds stays the same. */
function withChildren(vnode: VNode, children: Child, added?: Attrs): VNode {
  const copy = cloneVNode(vnode, added);
  copy.children = children as VNode["children"];
  return copy;
}

/**
 * Walks every element and component in a tree of vnodes, in document order.
 * `visit` returns attributes to add, or nothing. `ancestors` are what it sits
 * inside, outermost first.
 *
 * It sees what is written in the template between a component's tags, at any
 * depth, and through the components of ours that are written there. It
 * cannot see into a component of the consumer's: what is written inside one
 * belongs to that component until it renders.
 */
export function mapVNodes(
  children: Child,
  visit: (vnode: VNode, ancestors: readonly VNode[]) => Attrs | undefined,
  ancestors: readonly VNode[] = [],
): Child {
  if (Array.isArray(children)) {
    const mapped = children.map((child: Child) => mapVNodes(child, visit, ancestors));
    return mapped.some((next, at) => next !== children[at]) ? mapped : children;
  }
  if (!isVNode(children)) return children;
  const vnode = children;

  if (vnode.type === Fragment) {
    const inner = mapVNodes(vnode.children, visit, ancestors);
    return inner === vnode.children ? vnode : withChildren(vnode, inner);
  }
  if (!prints(vnode)) return vnode;

  const added = visit(vnode, ancestors);
  const inside = [...ancestors, vnode];
  let within: Child = vnode.children;
  if (Array.isArray(within)) {
    if (isElement(vnode) || isOurs(vnode.type)) within = mapVNodes(within, visit, inside);
  } else if (isOurs(vnode.type) && within !== null && typeof within === "object") {
    // Slots, as a template passes them. What is written in the default one is
    // read now, and handed on as it was mapped.
    const slots = within as Attrs;
    if (typeof slots.default === "function") {
      const mapped = mapVNodes((slots.default as () => Child)(), visit, inside);
      const rest = Object.fromEntries(
        Object.entries(slots).filter(
          ([key]) => key !== "default" && key !== "_" && key !== "$stable",
        ),
      );
      within = { ...rest, default: () => mapped };
    }
  }
  if (within === vnode.children) return added ? cloneVNode(vnode, added) : vnode;
  return withChildren(vnode, within, added);
}

/** The first thing in a slot that prints an element, replaced by what `change` makes of it. */
function first(children: Child, change: (vnode: VNode) => VNode): Child {
  // An object, so that the walk can see what an earlier step of it wrote.
  const state = { found: false };
  const walk = (child: Child): Child => {
    if (state.found) return child;
    if (Array.isArray(child)) return child.map(walk);
    if (!isVNode(child)) return child;
    if (child.type === Fragment) return withChildren(child, walk(child.children));
    if (!prints(child)) return child;
    state.found = true;
    return change(child);
  };
  return walk(children);
}

/** Attributes for an element, left out where the consumer wrote one already. */
const unset = (vnode: VNode, attrs: Attrs): Attrs =>
  Object.fromEntries(Object.entries(attrs).filter(([name]) => prop(vnode, name) === undefined));

/**
 * Points the element in a slot at the component: the first thing written
 * there gets the attributes. An attribute the consumer wrote is kept.
 */
export function wire(children: Child, attrs: Attrs): Children {
  return first(children, (vnode) => cloneVNode(vnode, unset(vnode, attrs))) as Children;
}

/** A rule a component applies to our components placed inside it. */
export interface Adoption {
  /** The component the rule is about. */
  component: unknown;
  /** The element it has to be inside, with these attributes. */
  inside: { element: string; attrs: Record<string, string> };
  /** What it is given, unless the consumer already wrote one of them. */
  attrs: Record<string, string>;
}

/** Applies a component's rules to what is written inside it. */
export function adopt(children: Child, rules: readonly Adoption[]): Children {
  return mapVNodes(children, (vnode, ancestors) => {
    for (const rule of rules) {
      if (vnode.type !== rule.component) continue;
      if (Object.keys(rule.attrs).some((attr) => prop(vnode, attr) !== undefined)) continue;
      const within = ancestors.some(
        (ancestor) =>
          ancestor.type === rule.inside.element &&
          Object.entries(rule.inside.attrs).every(
            ([attr, value]) => prop(ancestor, attr) === value,
          ),
      );
      if (within) return rule.attrs;
    }
    return undefined;
  }) as Children;
}

/**
 * Finds the element that names a component: the first one of the given kinds.
 * It keeps its id or gets one, and that id is returned.
 */
export function name(
  children: Child,
  elements: readonly string[],
  fallbackId: string,
): { content: Children; id: string | undefined } {
  let id: string | undefined;
  const mapped = mapVNodes(children, (vnode) => {
    if (id !== undefined) return undefined;
    if (!isElement(vnode) || !elements.includes(vnode.type)) return undefined;
    const own = prop(vnode, "id");
    id = typeof own === "string" ? own : fallbackId;
    return { id };
  });
  return { content: mapped as Children, id };
}

/**
 * Ties a control to the parts around it. The control is the first thing
 * written in the slot. It keeps its id or gets one, and the parts that are
 * present are added to what already describes it.
 */
export function tie(
  children: Child,
  fallbackId: string,
  describes: Record<string, boolean>,
  marks: Record<string, string | undefined>,
): { content: Children; id: string } {
  let id = fallbackId;
  const tied = first(children, (control) => {
    const own = prop(control, "id");
    if (typeof own === "string") id = own;
    const describedBy = [
      prop(control, "aria-describedby"),
      ...Object.entries(describes).map(([part, there]) => (there ? `${id}-${part}` : undefined)),
    ]
      .filter((token) => typeof token === "string" && token !== "")
      .join(" ");
    const set = Object.fromEntries(
      Object.entries(marks).filter(([, value]) => value !== undefined),
    );
    return cloneVNode(control, { id, "aria-describedby": describedBy || undefined, ...set });
  });
  return { content: tied as Children, id };
}

/**
 * Ticks the radio whose value is the one picked, among what a group holds.
 * This is what `v-model` on a group does: Tabs, Segmented.
 */
export function pick(children: Child, picked: unknown): Children {
  return mapVNodes(children, (vnode) => {
    const mine = typeof vnode.type === "object" && RADIOS.has(vnode.type);
    if (!mine && !(vnode.type === "input" && prop(vnode, "type") === "radio")) return undefined;
    return { checked: String(prop(vnode, "value")) === String(picked) };
  }) as Children;
}

/** Content given as data: text, a vnode, or a function that makes either. */
export type Rendered = VNodeChild | (() => VNodeChild);

/** What content given as data prints. */
export const rendered = (given: Rendered): Children =>
  (typeof given === "function" ? given() : given) ?? undefined;

/** What a vnode holds: an element's children, or what is written in a component's default slot. */
export function held(vnode: VNode): Children {
  const children = vnode.children;
  if (children === null) return undefined;
  if (typeof children !== "object" || Array.isArray(children)) return children;
  const slot = (children as Attrs).default;
  return typeof slot === "function" ? (slot as () => Children)() : undefined;
}

/** A copy of an element or a fragment with other children. */
export function holding(vnode: VNode, children: unknown): VNode {
  return withChildren(vnode, children);
}
