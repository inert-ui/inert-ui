// Part of inert-ui. Written by hand, once per framework: with `inItems` it
// prints its list itself, and pages left out open from a menu, which one
// description cannot say. It is held to html/breadcrumb.html like the rest.
import { createUniqueId, omit } from "solid-js";
import type { ComponentProps, JSX } from "@solidjs/web";
import { Button } from "./Button.tsx";
import "../../css/tokens.css";
import "../../css/base.css";
import "../../css/breadcrumb.css";
import "../../css/button.css";
import "../../css/popover.css";
import "../../css/menu.css";

/** A page in the trail. Any other key is an attribute of its `<a>`, such as `id`. */
export interface BreadcrumbLink extends Omit<ComponentProps<"a">, "content" | "children"> {
  /** The page's name: text, or anything Solid renders. */
  content: JSX.Element;
}

/** Pages left out of the trail, listed in a menu behind a "…" button. */
export interface BreadcrumbCollapsed {
  /** The pages in the menu, in order. Each one needs an `href`. */
  collapsed: readonly (BreadcrumbLink & { href: string })[];
  /** The name of the "…" button. Defaults to "More pages". */
  "aria-label"?: string | undefined;
}

/** One item of a Breadcrumb: text, a page, or pages left out. */
export type BreadcrumbItem = string | BreadcrumbLink | BreadcrumbCollapsed;

export type BreadcrumbProps = Omit<ComponentProps<"nav">, "children"> &
  (
    | {
        /** inert-ui: The trail of pages, from the top of the site to this page. The last item is the current page. */
        inItems: readonly BreadcrumbItem[];
        children?: never;
      }
    | {
        inItems?: undefined;
        /** The `<li>`s of the list, written by hand. */
        children?: JSX.Element;
      }
  );

/** inert-ui: The path to the current page, as a list of links. The last item is the current page. Give it the trail in `inItems`, or write the `<li>`s inside it. Pages left out of a long trail open from a menu. Prints `<nav class="in-breadcrumb" aria-label="Breadcrumb">`. */
export function Breadcrumb(props: BreadcrumbProps): JSX.Element {
  const rest = omit(props, "inItems", "class", "children");
  // An id is not state. It only ties the "…" button to its menu.
  const generatedId = `in-${createUniqueId()}`;
  const items = () => {
    const given = props.inItems;
    if (!given) return props.children;
    const base = props.id || generatedId;
    let menus = 0;
    return given.map((entry, index) => {
      const current = index === given.length - 1 ? "page" : undefined;
      if (typeof entry === "string") {
        return (
          <li>
            <span aria-current={current}>{entry}</span>
          </li>
        );
      }
      if ("collapsed" in entry) {
        const menu = `${base}-more${menus++ ? `-${menus}` : ""}`;
        return (
          <li>
            <Button
              inVariant="ghost"
              inSize="sm"
              aria-label={entry["aria-label"] ?? "More pages"}
              commandfor={menu}
              command="toggle-popover"
            >
              …
            </Button>
            <div class="in-popover in-menu" popover="" id={menu}>
              {entry.collapsed.map((link) => (
                <a {...omit(link, "content", "class")} class={["in-menu-item", link.class]}>
                  {link.content}
                </a>
              ))}
            </div>
          </li>
        );
      }
      const attrs = omit(entry, "content");
      return (
        <li>
          {entry.href === undefined ? (
            <span aria-current={current} {...(attrs as ComponentProps<"span">)}>
              {entry.content}
            </span>
          ) : (
            <a aria-current={current} {...attrs}>
              {entry.content}
            </a>
          )}
        </li>
      );
    });
  };
  return (
    <nav aria-label="Breadcrumb" {...rest} class={["in-breadcrumb", props.class]}>
      <ol>{items()}</ol>
    </nav>
  );
}
