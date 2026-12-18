import { component } from "./describe.ts";
import * as standards from "./standards.ts";

export default component({
  name: "Badge",
  standards: standards.badge,
  kind: "native",
  summary:
    "A small label, such as a status or a count. A variant gives it a tone, and `inDot` draws a circle before the words.",
  element: "span",
  class: "in-badge",
  css: "badge.css",
  variants: {
    inVariant: {
      values: ["accent", "info", "success", "warning", "danger"],
      doc: "The tone of the badge: `accent`, `info`, `success`, `warning` or `danger`. It tints the badge and colours its text and its dot. Defaults to grey.",
    },
    inSize: {
      values: ["sm", "lg"],
      doc: "The size of the badge: `sm` or `lg`. Defaults to the height of a line of small text.",
    },
    inDot: {
      values: ["solid", "pulse"],
      doc: "A circle before the words, in the tone of the badge: `solid` draws it, and `pulse` sends a ring out from it, for something live. Defaults to no circle.",
    },
  },
});
