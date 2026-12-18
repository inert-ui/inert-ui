import { component } from "./describe.ts";
import * as standards from "./standards.ts";

export default component({
  name: "Select",
  standards: standards.select,
  kind: "enhanced",
  summary:
    "A select whose picker and options are styled where the browser allows, and native elsewhere. Its options are `Option`s and may hold markup. With `inMultiple` it takes several values: HTML has no dropdown for that, so it is composed from a button, a popover and a checkbox for each option.",
  element: "select",
  class: "in-select",
  css: "select.css",
  prints:
    '`<select class="in-select">`. With `inMultiple`: `<div class="in-multiselect">` holding a button, a `<fieldset popover>` and the count',
  variants: {
    inSize: {
      values: ["xs", "sm", "lg", "xl"],
      doc: "The height: `xs`, `sm`, `lg` or `xl`. Defaults to the height shared by Button, Input and Select.",
    },
  },
  callbacks: {
    onInValueChange: {
      event: "change",
      read: "value",
      doc: "Called with the value of the chosen option when the choice changes. With `inMultiple`, called with an array of every ticked value.",
    },
  },
  // Written by hand: with `inMultiple` it prints other markup altogether.
  composed: {
    props: {
      inMultiple:
        "Whether several options can be chosen. The form gets one value for each ticked option, under the same `name`.",
      inLabel:
        "The text on the closed multi-select, followed by a count of the ticked options. Required with `inMultiple`.",
      inOptions:
        "The options, in place of children. Each is a string, used as both value and text, or `{ value, content }`; any other key, such as `disabled`, is an attribute of the `<option>`.",
    },
  },
});
