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
      'The bar across the top of a page, floating with room around it. Write the title as a link, then the links, then a search and whatever goes at the end. For links that fold away behind a menu button on a narrow bar, write them in a NavbarMenu; a plain `<nav>` keeps them in the bar, where they scroll sideways. Mark the page you are on with `aria-current="page"`.',
    element: "header",
    class: "in-navbar",
    css: "navbar.css",
    variants: {
      inVariant: {
        values: ["docked"],
        doc: "The look of the bar: `docked` lays it against the top edge, from side to side, with a line under it. Defaults to a rounded bar that floats.",
      },
      inPosition: position(
        "Where the bar is while the page scrolls: `sticky` keeps it at the top, and the page shows through it a little. Defaults to scrolling away with the page.",
      ),
    },
  }),
  component({
    name: "NavbarMenu",
    standards: standards.navbarMenu,
    kind: "enhanced",
    summary:
      "The links of a Navbar that fold away. While the bar is wide they are in the bar. On a narrow bar they are a panel under it, opened by the button given as `inTrigger`, and closed by Esc or a click outside. It is a `<nav>` that is a popover, so the browser does the opening. Name it with `aria-label`.",
    element: "nav",
    class: "in-navbar-menu",
    css: "navbar.css",
    attrs: { popover: "" },
    wires: {
      inTrigger: {
        place: "before",
        attrs: { commandfor: "$id", command: "toggle-popover" },
        doc: "The button that opens and closes the links on a narrow bar: a `<NavbarToggle />`. It is not shown while the bar is wide.",
      },
    },
  }),
  component({
    name: "NavbarToggle",
    standards: standards.button,
    kind: "native",
    summary:
      'The menu button of a Navbar: three lines that fold into a cross while the menu is open. Hand it to a NavbarMenu as `inTrigger`. Screen readers hear "Menu"; change it with `aria-label`.',
    element: "button",
    class: "in-navbar-toggle",
    css: "navbar.css",
    attrs: { type: "button", "aria-label": "Menu" },
  }),
  component({
    name: "Sidebar",
    standards: standards.sidebar,
    kind: "native",
    summary:
      'The pages of an app, down its side: a `<nav>` of links. Group them with SidebarGroup, or with a `<details>` for a group that opens. A link may start with an icon, an `<svg>`, an `<img>` or an Icon, and end with a Badge. Mark the page you are on with `aria-current="page"`, and name the Sidebar with `aria-label`. On a phone, put it in a Drawer.',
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
      'The few places of an app, in a bar that floats over the bottom of the screen. A `<nav>` of two to five links, each an icon over a word: write an `<svg>`, an `<img>` or an Icon in the link, before the word. A `<button>` among them is for what is not a page. A Badge in a link is a count on its icon. Mark the place you are in with `aria-current="page"`. Put it last in the page: it sticks to the bottom and covers nothing.',
    element: "nav",
    class: "in-bottom-nav",
    css: "bottom-nav.css",
    variants: {
      inVariant: {
        values: ["docked"],
        doc: "The look of the bar: `docked` lays it against the bottom edge, from side to side, with a line over it. Defaults to a rounded bar that floats.",
      },
      inSize: {
        values: ["sm", "lg"],
        doc: "The height of the bar: `sm` is shorter and `lg` is tall, with larger icons and more room. Defaults to a compact bar. Under a finger a place is never shorter to press than `--in-hit`.",
      },
    },
  }),
];
