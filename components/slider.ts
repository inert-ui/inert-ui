import { component } from "./describe.ts";
import * as standards from "./standards.ts";

export default component({
  name: "Slider",
  standards: standards.slider,
  kind: "native",
  summary:
    "A number picked from a range by dragging the thumb or with the arrow keys. A range input: `min`, `max`, `step` and `value` are its own, and the track before the thumb is filled.",
  element: "input",
  class: "in-slider",
  css: "slider.css",
  attrs: { type: "range" },
  callbacks: {
    onInValueChange: {
      event: "input",
      read: "value",
      doc: "Called with the value, as a string, while the thumb moves.",
    },
  },
});
