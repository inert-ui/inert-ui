// Part of inert-ui. The generator copies this file next to the components
// that import it. Edit it here: it is checked and linted here too.
//
// Helpers for components that wire the elements they are given. Nothing here
// holds state or touches the DOM, so all of it runs in a Server Component.
import { Children, cloneElement, isValidElement } from "react";
import type { ReactElement, ReactNode } from "react";

export type Props = Record<string, unknown>;
export type AnyElement = ReactElement<Props>;

/** Whether a prop that takes content was given any. */
export const present = (node: ReactNode): boolean =>
  node !== undefined && node !== null && node !== false && node !== "";

/**
 * Walks every element in a tree of children, in document order. `visit`
 * returns props to add to an element, or nothing. `ancestors` are the
 * elements it sits inside, outermost first.
 *
 * It sees the elements you wrote, at any depth. It cannot see into a component
 * of yours that creates elements in its own render.
 */
export function mapElements(
  children: ReactNode,
  visit: (element: AnyElement, ancestors: readonly AnyElement[]) => Props | undefined,
  ancestors: readonly AnyElement[] = [],
): ReactNode {
  return Children.map(children, (child) => {
    if (!isValidElement<Props>(child)) return child;
    const added = visit(child, ancestors);
    const inner: unknown = child.props.children;
    if (inner === undefined || typeof inner === "function") {
      return added ? cloneElement(child, added) : child;
    }
    const mapped = mapElements(inner as ReactNode, visit, [...ancestors, child]);
    // A component that expects one child, such as Field, must still get one.
    const single = !Array.isArray(inner) && Array.isArray(mapped) && mapped.length === 1;
    return cloneElement(child, added ?? {}, single ? (mapped[0] as ReactNode) : mapped);
  });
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

/** Applies a component's rules to the elements it was given. */
export function adopt(children: ReactNode, rules: readonly Adoption[]): ReactNode {
  return mapElements(children, (element, ancestors) => {
    for (const rule of rules) {
      if (element.type !== rule.component) continue;
      if (Object.keys(rule.attrs).some((attr) => element.props[attr] !== undefined)) continue;
      const within = ancestors.some(
        (ancestor) =>
          ancestor.type === rule.inside.element &&
          Object.entries(rule.inside.attrs).every(
            ([attr, value]) => ancestor.props[attr] === value,
          ),
      );
      if (within) return rule.attrs;
    }
    return undefined;
  });
}

/**
 * Finds the element that names a component: the first one of the given kinds.
 * It keeps its id or gets one, and that id is returned.
 */
export function name(
  children: ReactNode,
  elements: readonly string[],
  fallbackId: string,
): { content: ReactNode; id: string | undefined } {
  let id: string | undefined;
  const content = mapElements(children, (element) => {
    if (id !== undefined) return undefined;
    if (typeof element.type !== "string" || !elements.includes(element.type)) return undefined;
    id = typeof element.props.id === "string" ? element.props.id : fallbackId;
    return { id };
  });
  return { content, id };
}

/**
 * Ties a control to the parts around it. It keeps its id or gets one, and the
 * parts that are present are added to what already describes it.
 */
export function tie(
  control: AnyElement,
  fallbackId: string,
  describes: Record<string, boolean>,
  marks: Record<string, string | undefined>,
): { content: AnyElement; id: string } {
  const id = typeof control.props.id === "string" ? control.props.id : fallbackId;
  const describedBy = [
    control.props["aria-describedby"],
    ...Object.entries(describes).map(([part, there]) => (there ? `${id}-${part}` : undefined)),
  ]
    .filter((token) => typeof token === "string" && token !== "")
    .join(" ");
  const set = Object.fromEntries(Object.entries(marks).filter(([, value]) => value !== undefined));
  return {
    content: cloneElement(control, { id, "aria-describedby": describedBy || undefined, ...set }),
    id,
  };
}
