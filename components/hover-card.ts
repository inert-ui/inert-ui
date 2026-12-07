import { component } from "./describe.ts";
import * as standards from "./standards.ts";

export default component({
  name: "HoverCard",
  standards: standards.hoverCard,
  kind: "enhanced",
  summary:
    "A card about a link, shown while the pointer rests on the link or the link has focus. It is a Popover opened by interest instead of a click: where the browser has no interest invokers, the link is a plain link and the card stays hidden, so put nothing in it that is needed.",
  // A span, as a Tooltip is, so a card can follow its link inside a paragraph.
  element: "span",
  class: "in-hover-card",
  css: "hover-card.css",
  builds: { class: "in-popover", css: "popover.css" },
  attrs: { popover: "" },
  wires: {
    inTrigger: {
      place: "before",
      attrs: { interestfor: "$id" },
      doc: "The link the card is about, such as an `<a>`. Hovering or focusing the link opens the card.",
    },
  },
  head: {
    element: "span",
    class: "in-hover-card-header",
    parts: {
      inTitle: { element: "strong", doc: "The title at the top of the card." },
      inSubtitle: {
        element: "span",
        doc: "A line under the title, in muted text, such as a handle or a date.",
      },
    },
  },
});
