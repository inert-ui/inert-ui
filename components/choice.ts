import { component } from "./describe.ts";
import * as standards from "./standards.ts";

const checked = {
  onInCheckedChange: {
    event: "change",
    read: "checked",
    doc: "Called with `true` or `false` when the control is checked or unchecked.",
  },
} as const;

const label = {
  prop: "inLabel",
  class: "in-choice",
  css: "choice.css",
  doc: "The text beside the control. Clicking the text toggles the control too. Without it, only the control is printed, to place in a Choice yourself.",
} as const;

export default [
  component({
    name: "Checkbox",
    standards: standards.checkbox,
    kind: "native",
    summary: "A checkbox. Give it `inLabel` for its words, or put it in a Choice with them.",
    element: "input",
    class: "in-checkbox",
    label,
    css: "checkbox.css",
    attrs: { type: "checkbox" },
    callbacks: checked,
  }),
  component({
    name: "Radio",
    standards: standards.radio,
    kind: "native",
    summary:
      "One option of several. Radios that share a `name` form a group; put them in a Fieldset.",
    element: "input",
    class: "in-radio",
    label,
    css: "radio.css",
    attrs: { type: "radio" },
  }),
  component({
    name: "Switch",
    standards: standards.switches,
    kind: "native",
    summary:
      "A checkbox drawn as a switch, and announced as one. For a setting that applies at once.",
    element: "input",
    class: "in-switch",
    label,
    css: "switch.css",
    attrs: { type: "checkbox", switch: "", role: "switch" },
    callbacks: checked,
  }),
  component({
    name: "Choice",
    standards: standards.choice,
    kind: "native",
    summary:
      "The label around a Checkbox, Radio or Switch and its text. Clicking the text ticks the control, and there is no id to write.",
    element: "label",
    class: "in-choice",
    css: "choice.css",
  }),
  component({
    name: "Fieldset",
    standards: standards.fieldset,
    kind: "native",
    summary: "A group of choices under one question. Its `<legend>` is the question.",
    element: "fieldset",
    class: "in-fieldset",
    css: "fieldset.css",
  }),
];
