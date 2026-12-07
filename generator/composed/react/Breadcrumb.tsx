// Part of inert-ui. Written by hand, once per framework: with `inItems` it
// prints its list itself, and pages left out open from a menu, which one
// description cannot say. It is held to html/breadcrumb.html like the rest.
import { useId } from "react";
import type { ComponentProps, Key, ReactElement, ReactNode } from "react";
import { Button } from "./Button.tsx";
import "../../css/tokens.css";
import "../../css/base.css";
import "../../css/breadcrumb.css";
import "../../css/button.css";
import "../../css/popover.css";
import "../../css/menu.css";

/** A page in the trail. Any other key is an attribute of its `<a>`, such as `id`. `key` is React's, not printed. */
export interface BreadcrumbLink extends Omit<ComponentProps<"a">, "content" | "children"> {
  /** The page's name: text, or anything React renders. */
  content: ReactNode;
  key?: Key | undefined;
}

/** Pages left out of the trail, listed in a menu behind a "…" button. */
export interface BreadcrumbCollapsed {
  /** The pages in the menu, in order. Each one needs an `href`. */
  collapsed: readonly (BreadcrumbLink & { href: string })[];
  /** The name of the "…" button. Defaults to "More pages". */
  "aria-label"?: string | undefined;
  key?: Key | undefined;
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
        children?: ReactNode;
      }
  );

/** inert-ui: The path to the current page, as a list of links. The last item is the current page. Give it the trail in `inItems`, or write the `<li>`s inside it. Pages left out of a long trail open from a menu. Prints `<nav class="in-breadcrumb" aria-label="Breadcrumb">`. */
export function Breadcrumb({
  inItems,
  className,
  children,
  ...rest
}: BreadcrumbProps): ReactElement {
  // An id is not state: this stays a Server Component.
  const generatedId = useId();
  const base = rest.id ?? generatedId;
  let menus = 0;
  const item = (entry: BreadcrumbItem, index: number, items: readonly BreadcrumbItem[]) => {
    const current = index === items.length - 1 ? "page" : undefined;
    if (typeof entry === "string") {
      return (
        <li key={index}>
          <span aria-current={current}>{entry}</span>
        </li>
      );
    }
    if ("collapsed" in entry) {
      const menu = `${base}-more${menus++ ? `-${menus}` : ""}`;
      return (
        <li key={entry.key ?? index}>
          <Button
            inVariant="ghost"
            inSize="sm"
            aria-label={entry["aria-label"] ?? "More pages"}
            commandfor={menu}
            command="toggle-popover"
          >
            …
          </Button>
          <div className="in-popover in-menu" popover="" id={menu}>
            {entry.collapsed.map(({ content, key, className: own, ...attrs }, at) => (
              <a
                key={key ?? at}
                {...attrs}
                className={own ? "in-menu-item " + own : "in-menu-item"}
              >
                {content}
              </a>
            ))}
          </div>
        </li>
      );
    }
    const { content, key, ...attrs } = entry;
    return (
      <li key={key ?? index}>
        {attrs.href === undefined ? (
          <span aria-current={current} {...attrs}>
            {content}
          </span>
        ) : (
          <a aria-current={current} {...attrs}>
            {content}
          </a>
        )}
      </li>
    );
  };
  return (
    <nav
      aria-label="Breadcrumb"
      {...rest}
      className={className ? "in-breadcrumb " + className : "in-breadcrumb"}
    >
      <ol>{inItems ? inItems.map(item) : children}</ol>
    </nav>
  );
}
