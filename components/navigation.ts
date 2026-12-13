import { component, type Variant } from "./describe.ts";
import * as standards from "./standards.ts";

/** Staying in place while the page scrolls, for a Navbar and a Sidebar. */
const position = (doc: string): Variant => ({ values: ["sticky"], doc });

// Components that are links from place to place.
export default [
  component({
    name: "SkipLink",
    standards: standards.skipLink,
    kind: "native",
    summary:
      "The first link on a page, for someone using a keyboard: it jumps past the navigation to the content. It is off the top of the screen until it has focus. Point its `href` at the `id` of the main content.",
    element: "a",
    class: "in-skip-link",
    css: "skip-link.css",
  }),
  component({
    name: "Navbar",
    standards: standards.navbar,
    kind: "native",
    summary:
      'The bar across the top of a page. Write the name of the site as a link, then the links in a `<nav>`, then whatever goes at the end. Mark the page you are on with `aria-current="page"`. It is always one row: links that do not fit scroll sideways.',
    element: "header",
    class: "in-navbar",
    css: "navbar.css",
    variants: {
      inPosition: position(
        "Where the bar is while the page scrolls: `sticky` keeps it at the top, and the page shows through it a little. Defaults to scrolling away with the page.",
      ),
    },
  }),
  component({
    name: "Sidebar",
    standards: standards.sidebar,
    kind: "native",
    summary:
      'The pages of an app, down its side: a `<nav>` of links. Group them with SidebarGroup, or with a `<details>` for a group that opens. Mark the page you are on with `aria-current="page"`, and name the Sidebar with `aria-label`. On a phone, put it in a Drawer.',
    element: "nav",
    class: "in-sidebar",
    css: "sidebar.css",
    variants: {
      inPosition: position(
        "Where the sidebar is while the page scrolls: `sticky` keeps it in view, as tall as the window, and what is too long for it scrolls inside. Defaults to scrolling away with the page.",
      ),
    },
  }),
  component({
    name: "SidebarGroup",
    kind: "native",
    summary: "Links of a Sidebar that belong together, under a label.",
    element: "div",
    class: "in-sidebar-group",
    css: "sidebar.css",
    head: {
      element: "strong",
      class: "in-sidebar-label",
      parts: { inLabel: { doc: 'The label over the group, such as "Audience".' } },
    },
  }),
  component({
    name: "Tree",
    standards: standards.tree,
    kind: "composed",
    summary:
      "Things inside things, such as folders and files: a list of lists. Write a `<li>` for each; a branch is a `<details>` with its `<summary>` and a `<ul>` inside, and a leaf is a link, a button or a `<span>`. A branch opens with a click or Enter. It is announced as a list, not as a tree, because that role promises arrow keys.",
    element: "ul",
    class: "in-tree",
    css: "tree.css",
  }),
  component({
    name: "BottomNav",
    standards: standards.bottomNav,
    kind: "native",
    summary:
      'The few places of an app, along the bottom of a phone\'s screen. A `<nav>` of two to five links, each an icon over a word. Mark the one you are in with `aria-current="page"`. Put it last in the page: it sticks to the bottom and covers nothing.',
    element: "nav",
    class: "in-bottom-nav",
    css: "bottom-nav.css",
  }),
];
