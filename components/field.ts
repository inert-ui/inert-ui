import { component } from "./describe.ts";
import * as standards from "./standards.ts";

export default component({
  name: "Field",
  standards: standards.field,
  kind: "native",
  summary:
    "A label, a hint and error messages around one control. Give it the control as its child; it writes the ids that tie them together.",
  element: "div",
  class: "in-field",
  css: "field.css",
  parts: {
    inLabel: {
      element: "label",
      class: "in-label",
      place: "before",
      attrs: { for: "$id" },
      doc: "The label above the control. Clicking the label focuses the control.",
    },
    inHint: {
      element: "p",
      class: "in-hint",
      place: "after",
      describes: "hint",
      doc: "Help text under the control. Screen readers read it with the control.",
    },
    inInvalid: {
      element: "p",
      class: "in-error",
      place: "after",
      doc: "The message shown when the browser rejects the value, once the user has left the control. Needs no script.",
    },
    inError: {
      element: "p",
      class: "in-error",
      place: "after",
      attrs: { "data-source": "server" },
      describes: "error",
      marks: { "aria-invalid": "true" },
      doc: "An error shown straight away, such as one returned by a server action. Marks the control as invalid.",
    },
  },
});
