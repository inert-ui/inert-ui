<!--
  Part of inert-ui. Written by hand, once per framework: with `inItems` it
  prints its list itself, and pages left out open from a menu, which one
  description cannot say. It is held to html/breadcrumb.html like the rest.
-->
<!--
  @component
  inert-ui: The path to the current page, as a list of links. The last item is the current page. Give it the trail in `inItems`, or write the `<li>`s inside it. Pages left out of a long trail open from a menu. Prints `<nav class="in-breadcrumb" aria-label="Breadcrumb">`.
-->
<script lang="ts" module>
  import type { Snippet } from "svelte";
  import type { SvelteHTMLElements } from "svelte/elements";

  /** A page in the trail. Any other key is an attribute of its `<a>`, such as `id`. */
  export interface BreadcrumbLink extends Omit<SvelteHTMLElements["a"], "content" | "children"> {
    /** The page's name: text, or a snippet. */
    content: string | Snippet;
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
</script>

<script lang="ts">
  import Button from "./Button.svelte";
  import "../../css/tokens.css";
  import "../../css/base.css";
  import "../../css/breadcrumb.css";
  import "../../css/button.css";
  import "../../css/popover.css";
  import "../../css/menu.css";

  type Props = Omit<SvelteHTMLElements["nav"], "children"> &
    (
      | {
          /** inert-ui: The trail of pages, from the top of the site to this page. The last item is the current page. */
          inItems: readonly BreadcrumbItem[];
          children?: never;
        }
      | {
          inItems?: undefined;
          /** The `<li>`s of the list, written by hand. */
          children?: Snippet;
        }
    );

  let { inItems, class: className, children, ...rest }: Props = $props();

  // An id is not state. It only ties the "…" button to its menu.
  const generatedId = $props.id();

  type Shown =
    | { kind: "text"; content: string | Snippet; attrs: SvelteHTMLElements["span"] }
    | { kind: "link"; content: string | Snippet; attrs: SvelteHTMLElements["a"] }
    | { kind: "menu"; menu: string; label: string; links: readonly BreadcrumbLink[] };

  /** Each item as it is printed: the last is the current page, and each menu gets an id. */
  const shown = $derived.by((): Shown[] => {
    const base = rest.id ?? generatedId;
    let menus = 0;
    return (inItems ?? []).map((entry, index, all): Shown => {
      const current = index === all.length - 1 ? ("page" as const) : undefined;
      if (typeof entry === "string") {
        return { kind: "text", content: entry, attrs: { "aria-current": current } };
      }
      if ("collapsed" in entry) {
        const menu = `${base}-more${menus++ ? `-${menus}` : ""}`;
        return {
          kind: "menu",
          menu,
          label: entry["aria-label"] ?? "More pages",
          links: entry.collapsed,
        };
      }
      const { content, ...link } = entry;
      const attrs: SvelteHTMLElements["a"] = { "aria-current": current, ...link };
      return link.href === undefined
        ? { kind: "text", content, attrs: attrs as SvelteHTMLElements["span"] }
        : { kind: "link", content, attrs };
    });
  });

  /** A link's own attributes, once what it shows is taken out. */
  const linkAttrs = (link: BreadcrumbLink) => {
    const { content, class: own, ...attrs } = link;
    void [content, own];
    return attrs;
  };
</script>

{#snippet show(value: string | Snippet)}{#if typeof value === "function"}{@render value()}{:else}{value}{/if}{/snippet}

<nav
  aria-label="Breadcrumb"
  {...rest}
  class={["in-breadcrumb", className]}
><ol>{#if inItems}{#each shown as item, index (index)}<li>{#if item.kind === "menu"}<Button inVariant="ghost" inSize="sm" aria-label={item.label} commandfor={item.menu} command="toggle-popover">…</Button><div class="in-popover in-menu" popover="" id={item.menu}>{#each item.links as link, at (at)}<a {...linkAttrs(link)} class={["in-menu-item", link.class]}>{@render show(link.content)}</a>{/each}</div>{:else if item.kind === "link"}<a {...item.attrs}>{@render show(item.content)}</a>{:else}<span {...item.attrs}>{@render show(item.content)}</span>{/if}</li>{/each}{:else}{@render children?.()}{/if}</ol></nav>
