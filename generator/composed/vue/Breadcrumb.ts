// Part of inert-ui. Written by hand, once per framework: with `inItems` it
// prints its list itself, and pages left out open from a menu, which one
// description cannot say. It is held to html/breadcrumb.html like the rest.
import { defineComponent, h, useId } from "vue";
import type { IntrinsicElementAttributes, SlotsType, VNode } from "vue";
import { Button } from "./Button.ts";
import { ours, rendered, type Rendered } from "./vnodes.ts";
import "../../css/tokens.css";
import "../../css/base.css";
import "../../css/breadcrumb.css";
import "../../css/button.css";
import "../../css/popover.css";
import "../../css/menu.css";

type Native = IntrinsicElementAttributes["nav"];
type NativeLink = IntrinsicElementAttributes["a"];

/** A page in the trail. Any other key is an attribute of its `<a>`, such as `id`. `key` is Vue's, not printed. */
export interface BreadcrumbLink extends NativeLink {
  /** The page's name: text, a vnode, or a function that makes either. */
  content: Rendered;
  key?: PropertyKey | undefined;
}

/** Pages left out of the trail, listed in a menu behind a "…" button. */
export interface BreadcrumbCollapsed {
  /** The pages in the menu, in order. Each one needs an `href`. */
  collapsed: readonly (BreadcrumbLink & { href: string })[];
  /** The name of the "…" button. Defaults to "More pages". */
  "aria-label"?: string | undefined;
  key?: PropertyKey | undefined;
}

/** One item of a Breadcrumb: text, a page, or pages left out. */
export type BreadcrumbItem = string | BreadcrumbLink | BreadcrumbCollapsed;

export interface BreadcrumbProps extends Native {
  /** inert-ui: The trail of pages, from the top of the site to this page. The last item is the current page. */
  inItems?: readonly BreadcrumbItem[] | undefined;
}

export interface BreadcrumbSlots {
  /** The `<li>`s of the list, written by hand. */
  default?: () => VNode[];
}

/** inert-ui: The path to the current page, as a list of links. The last item is the current page. Give it the trail in `inItems`, or write the `<li>`s inside it. Pages left out of a long trail open from a menu. Prints `<nav class="in-breadcrumb" aria-label="Breadcrumb">`. */
export const Breadcrumb = /* @__PURE__ */ ours(
  defineComponent(
    (props: BreadcrumbProps, { attrs, slots }) => {
      // An id is not state. It only ties the parts of this component together.
      const generatedId = useId();
      return () => {
        const base = typeof attrs.id === "string" ? attrs.id : generatedId;
        let menus = 0;
        const item = (
          entry: BreadcrumbItem,
          index: number,
          items: readonly BreadcrumbItem[],
        ): VNode => {
          const current = index === items.length - 1 ? "page" : undefined;
          if (typeof entry === "string") {
            return h("li", { key: index }, h("span", { "aria-current": current }, entry));
          }
          if ("collapsed" in entry) {
            const menu = `${base}-more${menus++ ? `-${menus}` : ""}`;
            return h("li", { key: entry.key ?? index }, [
              h(
                Button,
                {
                  inVariant: "ghost",
                  inSize: "sm",
                  "aria-label": entry["aria-label"] ?? "More pages",
                  commandfor: menu,
                  command: "toggle-popover",
                },
                () => "…",
              ),
              h(
                "div",
                { class: "in-popover in-menu", popover: "", id: menu },
                entry.collapsed.map((page, at) => {
                  const {
                    content,
                    key,
                    class: own,
                    ...link
                  } = page as BreadcrumbLink & {
                    class?: unknown;
                  };
                  return h(
                    "a",
                    { key: key ?? at, ...link, class: ["in-menu-item", own] },
                    rendered(content),
                  );
                }),
              ),
            ]);
          }
          const { content, key, ...link } = entry;
          return h(
            "li",
            { key: key ?? index },
            h(
              (link as { href?: unknown }).href === undefined ? "span" : "a",
              { "aria-current": current, ...link },
              rendered(content),
            ),
          );
        };
        return h(
          "nav",
          { "aria-label": "Breadcrumb", ...attrs, class: ["in-breadcrumb", attrs.class] },
          h("ol", null, props.inItems ? props.inItems.map(item) : slots.default?.()),
        );
      };
    },
    {
      name: "Breadcrumb",
      inheritAttrs: false,
      slots: Object as SlotsType<BreadcrumbSlots>,
      props: ["inItems"],
    },
  ),
);
