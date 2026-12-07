import { component } from "./describe.ts";
import * as standards from "./standards.ts";

export default component({
  name: "Tooltip",
  standards: standards.tooltip,
  kind: "enhanced",
  summary:
    "A short note anchored above the button that opens it. A click, a tap or Enter opens it in every browser, and hovering or focusing the button does too where the browser has interest invokers. Esc and a click outside close it. The button has no other job.",
  element: "span",
  class: "in-tooltip",
  css: "tooltip.css",
  attrs: { popover: "", role: "tooltip" },
  // Written by hand: a trigger given as text becomes a Button of ours.
  composed: {
    props: {
      inTrigger:
        "The button that opens the tooltip: an element such as a `<Button>`, or text, shown in a small ghost Button. Without it, only the tooltip is printed, for a button elsewhere that points at its `id`.",
      inTriggerLabel:
        "The accessible name of a text trigger. Give one when the text, such as `?`, does not say what the button is for.",
    },
  },
});
