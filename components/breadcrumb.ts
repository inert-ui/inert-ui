import { component } from "./describe.ts";
import * as standards from "./standards.ts";

export default component({
  name: "Breadcrumb",
  standards: standards.breadcrumb,
  kind: "native",
  summary:
    "The path to the current page, as a list of links. The last item is the current page. Give it the trail in `inItems`, or write the `<li>`s inside it. Pages left out of a long trail open from a menu.",
  element: "nav",
  class: "in-breadcrumb",
  css: "breadcrumb.css",
  attrs: { "aria-label": "Breadcrumb" },
  prints:
    '`<nav class="in-breadcrumb" aria-label="Breadcrumb">` holding an `<ol>`, the current page as `<span aria-current="page">`',
  // Written by hand: with `inItems` it prints its list itself.
  composed: {
    props: {
      inItems:
        'The trail of pages, from the top of the site to this page, in place of children. Each item is text, `{ content, href }` with any attribute of `<a>`, or `{ collapsed: [...] }` for pages listed in a menu behind a "…" button. The last item is the current page.',
    },
  },
});
